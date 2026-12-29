import clsx from "clsx";

const MatchRing = ({ value, size = "md", label }) => (
  <div
    className={clsx("score-ring", `score-ring--${size}`)}
    style={{ "--value": value }}
    role="img"
    aria-label={label || `${value}% match`}
  >
    <span className="score-ring__value">{value}%</span>
  </div>
);

export default MatchRing;
