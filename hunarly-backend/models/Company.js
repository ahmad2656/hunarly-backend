const mongoose = require("mongoose");
const { COMPANY_SIZES } = require("../utils/constants");

const companySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    website: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, "Website must start with http:// or https://"],
    },
    industry: {
      type: String,
      trim: true,
    },
    size: {
      type: String,
      enum: COMPANY_SIZES,
    },
    location: {
      type: String,
      trim: true,
      lowercase: true,
    },
    logo: {
      url: String,
      publicId: String,
    },
    responseStats: {
      totalApplications: { type: Number, default: 0 },
      respondedApplications: { type: Number, default: 0 },
      avgResponseHours: { type: Number, default: 0 },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

companySchema.virtual("responseRate").get(function () {
  const { totalApplications, respondedApplications } = this.responseStats;
  if (totalApplications === 0) return null;
  return Math.round((respondedApplications / totalApplications) * 100);
});

companySchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Company", companySchema);
