const Application = require("../models/Application");
const Job = require("../models/Job");
const Company = require("../models/Company");
const SeekerProfile = require("../models/SeekerProfile");
const ChallengeAttempt = require("../models/ChallengeAttempt");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { calculateMatch } = require("../services/matchScore");
const { notify } = require("../services/notificationService");

const MATCH_WEIGHT = 0.7;
const TEST_WEIGHT = 0.3;

exports.applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId).select("+challenge");
  if (!job) throw ApiError(404, "Job not found");

  const expired = job.deadline && job.deadline < new Date();
  if (job.status !== "open" || expired) {
    throw ApiError(400, "This job is no longer accepting applications");
  }

  const profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw ApiError(400, "Please complete your profile before applying");
  }

  const existing = await Application.findOne({
    job: job._id,
    seeker: req.user._id,
  });
  if (existing) throw ApiError(409, "You have already applied to this job");

  // Jobs with a challenge require a submitted attempt before applying.
  let testScore = null;
  if (job.challenge.length > 0) {
    const attempt = await ChallengeAttempt.findOne({
      job: job._id,
      seeker: req.user._id,
    });
    if (!attempt || !attempt.submittedAt) {
      throw ApiError(400, "Complete the skill challenge before applying");
    }
    testScore = attempt.score;
  }

  const match = calculateMatch(profile, job);
  const finalScore =
    testScore === null
      ? match.score
      : Math.round(match.score * MATCH_WEIGHT + testScore * TEST_WEIGHT);

  const application = await Application.create({
    job: job._id,
    seeker: req.user._id,
    company: job.company,
    coverNote: req.body.coverNote,
    matchScore: match.score,
    missingSkills: match.missingSkills,
    testScore,
    finalScore,
  });

  // $inc is atomic, so concurrent applications never corrupt the counter.
  await Company.updateOne(
    { _id: job.company },
    { $inc: { "responseStats.totalApplications": 1 } },
  );

  const company = await Company.findById(job.company);
  await notify(
    company.owner,
    "newApplication",
    `New application for ${job.title} (${finalScore}% score)`,
    `/jobs/${job._id}/applications`,
  );

  res
    .status(201)
    .json(ApiResponse(201, { application }, "Applied successfully"));
});

exports.getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ seeker: req.user._id })
    .populate("job", "title location jobType status")
    .populate("company", "name logo")
    .sort({ createdAt: -1 });

  res
    .status(200)
    .json(ApiResponse(200, { applications }, "Applications fetched"));
});

exports.getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findOne({
    _id: req.params.jobId,
    employer: req.user._id,
  });
  if (!job) throw ApiError(404, "Job not found");

  const filter = { job: job._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.minScore) {
    filter.matchScore = { $gte: Number(req.query.minScore) };
  }

  const applications = await Application.find(filter)
    .populate("seeker", "name email")
    .sort({ finalScore: -1, matchScore: -1, createdAt: -1 });

  res
    .status(200)
    .json(ApiResponse(200, { applications }, "Applications fetched"));
});

exports.updateApplicationStatus = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate(
    "job",
    "employer title",
  );
  if (
    !application ||
    String(application.job.employer) !== String(req.user._id)
  ) {
    throw ApiError(404, "Application not found");
  }

  application.status = req.body.status;

  // Response stats only count the first employer action on an application.
  if (!application.respondedAt) {
    application.respondedAt = new Date();
    const hours =
      (application.respondedAt - application.createdAt) / (1000 * 60 * 60);

    const company = await Company.findById(application.company);
    if (company) {
      const stats = company.responseStats;
      const total =
        stats.avgResponseHours * stats.respondedApplications + hours;
      stats.avgResponseHours =
        Math.round((total / (stats.respondedApplications + 1)) * 10) / 10;
      stats.respondedApplications += 1;
      await company.save();
    }
  }

  await application.save();

  await notify(
    application.seeker,
    "applicationStatus",
    `Your application for ${application.job.title} was marked ${application.status}`,
    "/applications",
  );

  res
    .status(200)
    .json(ApiResponse(200, { application }, "Application status updated"));
});
