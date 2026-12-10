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

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

const JOB_STATUS = ["open", "closed"];
const APPLICATION_STATUS = [
  "applied",
  "shortlisted",
  "interview",
  "hired",
  "rejected",
  "closed",
];

const EMPLOYER_STATUSES = ["shortlisted", "interview", "hired", "rejected"];

const NOTIFICATION_TYPES = [
  "recommendedJob",
  "newApplication",
  "applicationStatus",
  "applicationReminder",
  "applicationClosed",
];

const JWT_EXPIRY = "7d";

module.exports = {
  ROLES,
  JOB_TYPES,
  EDUCATION_LEVELS,
  COMPANY_SIZES,
  JOB_STATUS,
  APPLICATION_STATUS,
  EMPLOYER_STATUSES,
  NOTIFICATION_TYPES,
  JWT_EXPIRY,
};
