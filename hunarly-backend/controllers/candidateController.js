const Job = require("../models/Job");
const SeekerProfile = require("../models/SeekerProfile");
const Application = require("../models/Application");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { calculateMatch } = require("../services/matchScore");

const MIN_SCORE = 40;
const MAX_RESULTS = 20;

exports.getRecommendedCandidates = asyncHandler(async (req, res) => {
  const job = await Job.findOne({
    _id: req.params.id,
    employer: req.user._id,
  });
  if (!job) throw ApiError(404, "Job not found");

  const profiles = await SeekerProfile.find({ skills: { $in: job.skills } })
    .populate("user", "name email")
    .limit(500);

  const applications = await Application.find({ job: job._id }).select(
    "seeker",
  );
  const appliedIds = new Set(applications.map((a) => String(a.seeker)));

  const candidates = profiles
    .filter((profile) => profile.user)
    .map((profile) => {
      const match = calculateMatch(profile, job);
      return {
        seeker: {
          _id: profile.user._id,
          name: profile.user.name,
          email: profile.user.email,
        },
        headline: profile.headline,
        skills: profile.skills,
        experienceYears: profile.experienceYears,
        location: profile.location,
        resume: profile.resume,
        matchScore: match.score,
        missingSkills: match.missingSkills,
        hasApplied: appliedIds.has(String(profile.user._id)),
      };
    })
    .filter((candidate) => candidate.matchScore >= MIN_SCORE)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, MAX_RESULTS);

  res
    .status(200)
    .json(ApiResponse(200, { candidates }, "Recommended candidates fetched"));
});
