const Job = require("../models/Job");
const Application = require("../models/Application");
const ChallengeAttempt = require("../models/ChallengeAttempt");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const DURATION_SECONDS = 300;
const GRACE_SECONDS = 10;

const toPublicQuestions = (challenge) =>
  challenge.map((q) => ({ question: q.question, options: q.options }));

const loadChallengeJob = async (jobId) => {
  const job = await Job.findById(jobId).select("+challenge");
  if (!job) throw ApiError(404, "Job not found");
  if (job.status !== "open") {
    throw ApiError(400, "This job is no longer accepting applications");
  }
  if (job.challenge.length === 0) {
    throw ApiError(400, "This job has no skill challenge");
  }
  return job;
};

exports.startChallenge = asyncHandler(async (req, res) => {
  const job = await loadChallengeJob(req.params.jobId);

  const applied = await Application.exists({
    job: job._id,
    seeker: req.user._id,
  });
  if (applied) throw ApiError(409, "You have already applied to this job");

  let attempt = await ChallengeAttempt.findOne({
    job: job._id,
    seeker: req.user._id,
  });
  if (attempt && attempt.submittedAt) {
    throw ApiError(409, "You have already taken this challenge");
  }
  // Reuse an unfinished attempt so a page refresh never resets the timer.
  if (!attempt) {
    attempt = await ChallengeAttempt.create({
      job: job._id,
      seeker: req.user._id,
    });
  }

  const expiresAt = new Date(
    attempt.startedAt.getTime() + DURATION_SECONDS * 1000,
  );
  const remainingSeconds = Math.max(
    Math.floor((expiresAt - Date.now()) / 1000),
    0,
  );

  res.status(200).json(
    ApiResponse(
      200,
      {
        questions: toPublicQuestions(job.challenge),
        durationSeconds: DURATION_SECONDS,
        remainingSeconds,
        expiresAt,
      },
      "Challenge started",
    ),
  );
});

exports.submitChallenge = asyncHandler(async (req, res) => {
  const job = await loadChallengeJob(req.params.jobId);

  const attempt = await ChallengeAttempt.findOne({
    job: job._id,
    seeker: req.user._id,
  });
  if (!attempt) throw ApiError(400, "Start the challenge first");
  if (attempt.submittedAt) {
    throw ApiError(409, "You have already submitted this challenge");
  }

  const now = new Date();
  const elapsedSeconds = (now - attempt.startedAt) / 1000;
  const onTime = elapsedSeconds <= DURATION_SECONDS + GRACE_SECONDS;

  const answers = req.body.answers;

  // Only right or wrong per question goes back; the correct options stay on the server.
  const review = job.challenge.map(
    (q, i) => onTime && answers[i] === q.correctIndex,
  );
  const correct = review.filter(Boolean).length;

  attempt.answers = answers;
  attempt.submittedAt = now;
  attempt.score = Math.round((correct / job.challenge.length) * 100);
  await attempt.save();

  if (!onTime) {
    throw ApiError(
      400,
      "Time is up. The challenge was submitted with a score of 0",
    );
  }

  res.status(200).json(
    ApiResponse(
      200,
      { score: attempt.score, correct, total: job.challenge.length, review },
      "Challenge submitted",
    ),
  );
});