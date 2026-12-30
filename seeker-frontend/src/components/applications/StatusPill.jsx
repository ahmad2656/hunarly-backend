import clsx from "clsx";

const LABELS = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  interview: "Interview",
  hired: "Hired",
  rejected: "Not selected",
  closed: "Closed",
};

const StatusPill = ({ status }) => (
  <span className={clsx("status-pill", `status-pill--${status}`)}>
    {LABELS[status] || status}
  </span>
);

export default StatusPill;
