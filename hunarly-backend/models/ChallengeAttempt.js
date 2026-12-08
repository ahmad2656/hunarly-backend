const mongoose = require("mongoose");

const challengeAttemptSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    seeker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    answers: {
      type: [Number],
      default: [],
    },
    score: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

challengeAttemptSchema.index({ job: 1, seeker: 1 }, { unique: true });

module.exports = mongoose.model("ChallengeAttempt", challengeAttemptSchema);