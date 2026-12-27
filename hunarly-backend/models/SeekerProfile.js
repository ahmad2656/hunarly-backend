const mongoose = require("mongoose");
const { JOB_TYPES, EDUCATION_LEVELS } = require("../utils/constants");

const normalizeList = (list) =>
  [...new Set((list || []).map((item) => item.trim().toLowerCase()).filter(Boolean))];

const seekerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [100, "Headline cannot exceed 100 characters"],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
    },
    skills: {
      type: [String],
      set: normalizeList,
      default: [],
    },
    experienceYears: {
      type: Number,
      min: [0, "Experience cannot be negative"],
      default: 0,
    },
    education: {
      type: String,
      enum: EDUCATION_LEVELS,
    },
    location: {
      type: String,
      trim: true,
      lowercase: true,
    },
    preferredJobTypes: {
      type: [String],
      enum: JOB_TYPES,
      default: [],
    },
    preferredLocations: {
      type: [String],
      set: normalizeList,
      default: [],
    },
    expectedSalary: {
      type: Number,
      min: [0, "Salary cannot be negative"],
    },
    resume: {
      url: String,
      publicId: String,
    },
    avatar: {
      url: String,
      publicId: String,
    },
  },
  { timestamps: true }
);

seekerProfileSchema.index({ skills: 1 });
seekerProfileSchema.index({ location: 1 });

module.exports = mongoose.model("SeekerProfile", seekerProfileSchema);