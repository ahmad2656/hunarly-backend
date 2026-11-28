const ROLES = {
  SEEKER: "seeker",
  EMPLOYER: "employer",
  ADMIN: "admin",
};

const JOB_TYPES = ["full-time", "part-time", "contract", "internship"];

const EDUCATION_LEVELS = [
  "matric",
  "intermediate",
  "bachelors",
  "masters",
  "phd",
  "other",
];

const JWT_EXPIRY = "7d";

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

const JOB_STATUS = ["open", "closed"];

module.exports = {
  ROLES,
  JOB_TYPES,
  EDUCATION_LEVELS,
  COMPANY_SIZES,
  JOB_STATUS,
  JWT_EXPIRY,
};
