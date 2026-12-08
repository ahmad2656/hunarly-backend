const mongoose = require("mongoose");
const normalizeList = require("../utils/normalizeList");
const {
  JOB_TYPES,
  EDUCATION_LEVELS,
  JOB_STATUS,
} = require("../utils/constants");

const jobSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    skills: {
      type: [String],
      set: normalizeList,
      validate: [(list) => list.length > 0, "At least one skill is required"],
    },
    minExperience: {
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
      required: [
        function () {
          return !this.isRemote;
        },
        "Location is required for non-remote jobs",
      ],
    },
    isRemote: {
      type: Boolean,
      default: false,
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      required: [true, "Job type is required"],
    },
    salaryMin: {
      type: Number,
      required: [true, "Minimum salary is required"],
      min: [0, "Salary cannot be negative"],
    },
    salaryMax: {
      type: Number,
      required: [true, "Maximum salary is required"],
      validate: {
        validator: function (value) {
          return value >= this.salaryMin;
        },
        message: "Maximum salary cannot be less than minimum salary",
      },
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: JOB_STATUS,
      default: "open",
    },
    challenge: {
      type: [
        {
          question: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300,
          },
          options: {
            type: [String],
            validate: [
              (opts) => opts.length === 4,
              "Each question needs exactly 4 options",
            ],
          },
          correctIndex: { type: Number, required: true, min: 0, max: 3 },
          _id: false,
        },
      ],
      default: [],
      select: false,
      validate: [
        (list) => list.length === 0 || list.length === 5,
        "A challenge must have exactly 5 questions",
      ],
    },
  },
  { timestamps: true },
);

jobSchema.index({ skills: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Job", jobSchema);
