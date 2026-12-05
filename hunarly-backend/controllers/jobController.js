const SeekerProfile = require("../models/SeekerProfile");
const { calculateMatch } = require("../services/matchScore");
const Job = require("../models/Job");
const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const escapeRegex = require("../utils/escapeRegex");
const normalizeList = require("../utils/normalizeList");

const EDITABLE_FIELDS = [
  "title",
  "description",
  "skills",
  "minExperience",
  "education",
  "location",
  "isRemote",
  "jobType",
  "salaryMin",
  "salaryMax",
  "deadline",
  "status",
];

const COMPANY_FIELDS =
  "name logo location industry size isVerified responseStats";

const pickFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  return data;
};

exports.createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    throw ApiError(
      400,
      "Please create your company profile before posting a job",
    );
  }

  const job = await Job.create({
    ...pickFields(req.body),
    employer: req.user._id,
    company: company._id,
  });

  res.status(201).json(ApiResponse(201, { job }, "Job posted successfully"));
});

exports.getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json(ApiResponse(200, { jobs }, "Jobs fetched successfully"));
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, employer: req.user._id });
  if (!job) throw ApiError(404, "Job not found");

  job.set(pickFields(req.body));
  await job.save();

  res.status(200).json(ApiResponse(200, { job }, "Job updated successfully"));
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({
    _id: req.params.id,
    employer: req.user._id,
  });
  if (!job) throw ApiError(404, "Job not found");

  res.status(200).json(ApiResponse(200, null, "Job deleted successfully"));
});

exports.getJobs = asyncHandler(async (req, res) => {
  const { search, location, jobType, skills, remote, minSalary } = req.query;

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const filter = {
    status: "open",
    $or: [
      { deadline: { $exists: false } },
      { deadline: null },
      { deadline: { $gt: new Date() } },
    ],
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$and = [{ $or: [{ title: regex }, { skills: regex }] }];
  }
  if (location) filter.location = location.trim().toLowerCase();
  if (jobType) filter.jobType = jobType;
  if (remote === "true") filter.isRemote = true;
  if (minSalary) filter.salaryMax = { $gte: Number(minSalary) };
  if (skills) filter.skills = { $in: normalizeList(skills.split(",")) };

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .select("-employer")
      .populate("company", COMPANY_FIELDS)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.status(200).json(
    ApiResponse(
      200,
      {
        jobs,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      "Jobs fetched successfully",
    ),
  );
});

exports.getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .select("-employer")
    .populate("company", COMPANY_FIELDS);
  if (!job) throw ApiError(404, "Job not found");

  res.status(200).json(ApiResponse(200, { job }, "Job fetched successfully"));
});
exports.getJobMatch = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError(404, "Job not found");

  const profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw ApiError(400, "Please complete your profile to see your match");
  }

  const match = calculateMatch(profile, job);

  const gaps = {
    experience:
      profile.experienceYears < job.minExperience
        ? { required: job.minExperience, yours: profile.experienceYears }
        : null,
    salary:
      profile.expectedSalary && profile.expectedSalary > job.salaryMax
        ? { expected: profile.expectedSalary, offered: job.salaryMax }
        : null,
  };

  res.status(200).json(ApiResponse(200, { match, gaps }, "Match calculated"));
});
const RECOMMEND_MIN_SCORE = 40;
const RECOMMEND_LIMIT = 10;
const CANDIDATE_POOL = 200;

exports.getRecommendedJobs = asyncHandler(async (req, res) => {
  const profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile || profile.skills.length === 0) {
    throw ApiError(
      400,
      "Add your skills to your profile to get recommendations",
    );
  }

  const candidates = await Job.find({
    status: "open",
    skills: { $in: profile.skills },
    $or: [
      { deadline: { $exists: false } },
      { deadline: null },
      { deadline: { $gt: new Date() } },
    ],
  })
    .select("-employer")
    .populate("company", COMPANY_FIELDS)
    .sort({ createdAt: -1 })
    .limit(CANDIDATE_POOL);

  const recommended = candidates
    .map((job) => {
      const match = calculateMatch(profile, job);
      return {
        job,
        matchScore: match.score,
        missingSkills: match.missingSkills,
      };
    })
    .filter((item) => item.matchScore >= RECOMMEND_MIN_SCORE)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, RECOMMEND_LIMIT);

  res
    .status(200)
    .json(ApiResponse(200, { jobs: recommended }, "Recommended jobs fetched"));
});

const SIMILAR_LIMIT = 5;
const SIMILAR_POOL = 50;

exports.getSimilarJobs = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError(404, "Job not found");

  const titleWords = job.title
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const candidates = await Job.find({
    _id: { $ne: job._id },
    status: "open",
    skills: { $in: job.skills },
    $or: [
      { deadline: { $exists: false } },
      { deadline: null },
      { deadline: { $gt: new Date() } },
    ],
  })
    .select("-employer")
    .populate("company", COMPANY_FIELDS)
    .sort({ createdAt: -1 })
    .limit(SIMILAR_POOL);

  const jobSkills = new Set(job.skills);

  const similar = candidates
    .map((candidate) => {
      const shared = candidate.skills.filter((s) => jobSkills.has(s)).length;
      const union = new Set([...job.skills, ...candidate.skills]).size;
      const skillScore = (shared / union) * 80;

      const candidateTitle = candidate.title.toLowerCase();
      const titleScore = titleWords.some((w) => candidateTitle.includes(w))
        ? 20
        : 0;

      return {
        job: candidate,
        similarity: Math.round(skillScore + titleScore),
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, SIMILAR_LIMIT);

  res
    .status(200)
    .json(ApiResponse(200, { jobs: similar }, "Similar jobs fetched"));
});
