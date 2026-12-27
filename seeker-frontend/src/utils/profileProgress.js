const CHECKS = [
  { label: "Add a profile photo", done: (p) => Boolean(p.avatar?.url) },
  { label: "Add a headline", done: (p) => Boolean(p.headline) },
  { label: "Write a short bio", done: (p) => Boolean(p.bio) },
  { label: "Add at least 3 skills", done: (p) => p.skills?.length >= 3 },
  { label: "Choose your education", done: (p) => Boolean(p.education) },
  { label: "Add your city", done: (p) => Boolean(p.location) },
  {
    label: "Pick preferred job types",
    done: (p) => p.preferredJobTypes?.length > 0,
  },
  { label: "Set your expected salary", done: (p) => p.expectedSalary > 0 },
  { label: "Upload your resume", done: (p) => Boolean(p.resume?.url) },
];

export const getProfileProgress = (profile) => {
  if (!profile) {
    return { percent: 0, missing: CHECKS.map((check) => check.label) };
  }

  const missing = CHECKS.filter((check) => !check.done(profile)).map(
    (check) => check.label,
  );
  const percent = Math.round(
    ((CHECKS.length - missing.length) / CHECKS.length) * 100,
  );

  return { percent, missing };
};
