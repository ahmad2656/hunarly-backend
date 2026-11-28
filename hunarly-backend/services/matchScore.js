const normalizeList = require("../utils/normalizeList");

const DAY_MS = 24 * 60 * 60 * 1000;

const calcSkills = (seekerSkills, jobSkills) => {
  const have = new Set(normalizeList(seekerSkills));
  const required = normalizeList(jobSkills);
  if (required.length === 0) return { points: 0, matched: [], missing: [] };

  const matched = required.filter((s) => have.has(s));
  const missing = required.filter((s) => !have.has(s));
  return { points: (matched.length / required.length) * 60, matched, missing };
};

const calcLocation = (seeker, job) => {
  if (job.isRemote) return 20;
  const jobLoc = (job.location || "").trim().toLowerCase();
  if (!jobLoc) return 0;
  const places = [seeker.location, ...(seeker.preferredLocations || [])]
    .filter(Boolean)
    .map((l) => l.trim().toLowerCase());
  return places.includes(jobLoc) ? 20 : 0;
};

const calcJobType = (seeker, job) => {
  const prefs = seeker.preferredJobTypes || [];
  if (prefs.length === 0) return 5;
  return prefs.includes(job.jobType) ? 10 : 0;
};

const calcRecency = (job) => {
  const ageDays = (Date.now() - new Date(job.createdAt).getTime()) / DAY_MS;
  if (ageDays <= 7) return 10;
  if (ageDays <= 30) return 5;
  return 0;
};

const calculateMatch = (seeker, job) => {
  const skills = calcSkills(seeker.skills, job.skills);
  const location = calcLocation(seeker, job);
  const jobType = calcJobType(seeker, job);
  const recency = calcRecency(job);

  const score = Math.round(skills.points + location + jobType + recency);

  return {
    score,
    matchedSkills: skills.matched,
    missingSkills: skills.missing,
  };
};

module.exports = { calculateMatch };
