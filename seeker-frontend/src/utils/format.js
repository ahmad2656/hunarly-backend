export const formatLabel = (value = "") =>
  value.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

export const formatSalary = (amount) =>
  `Rs ${Number(amount).toLocaleString("en-PK")}`;

const compactAmount = (amount) =>
  amount >= 1000 ? `${Math.round(amount / 1000)}k` : String(amount);

export const formatSalaryRange = (min, max) => {
  if (min == null && max == null) return "";
  if (max == null || min === max) return `Rs ${compactAmount(min ?? max)}`;
  return `Rs ${compactAmount(min)}–${compactAmount(max)}`;
};

export const formatLocation = (job) => {
  if (!job.isRemote) return formatLabel(job.location);
  return job.location ? `${formatLabel(job.location)} · Remote` : "Remote";
};

export const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatReplyTime = (hours) =>
  hours < 24 ? "within a day" : `in about ${Math.round(hours / 24)} days`;

export const timeAgo = (value) => {
  const seconds = Math.floor((Date.now() - new Date(value)) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
};
