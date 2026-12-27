export const formatLabel = (value = "") =>
  value.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

export const formatSalary = (amount) =>
  `Rs ${Number(amount).toLocaleString("en-PK")}`;