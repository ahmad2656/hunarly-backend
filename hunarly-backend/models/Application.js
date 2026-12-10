const mongoose = require("mongoose");
const { APPLICATION_STATUS } = require("../utils/constants");

const applicationSchema = new mongoose.Schema(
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
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [1000, "Cover note cannot exceed 1000 characters"],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUS,
      default: "applied",
    },
    matchScore: {
      type: Number,
      default: 0,
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    testScore: {
      type: Number,
      default: null,
    },
    finalScore: {
      type: Number,
      default: null,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

applicationSchema.index({ job: 1, seeker: 1 }, { unique: true });
applicationSchema.index({ job: 1, matchScore: -1 });
applicationSchema.index({ job: 1, finalScore: -1 });
applicationSchema.index({ seeker: 1, createdAt: -1 });
applicationSchema.index({ status: 1, respondedAt: 1, createdAt: 1 });

module.exports = mongoose.model("Application", applicationSchema);
