import clsx from "clsx";

const MARK_PATH =
  "M85 8H105a7 7 0 0 1 7 7V105a7 7 0 0 1 -7 7H85a7 7 0 0 1 -7 -7V85.39L94.09 69.3L82.99 58.2H38.5L31 50.7L38.5 43.2H78V15a7 7 0 0 1 7 -7Z";

const Loader = ({ label = "Loading", fullScreen = false }) => (
  <div
    className={clsx("loader", fullScreen && "loader--full")}
    role="status"
    aria-live="polite"
  >
    <svg className="loader__mark" viewBox="0 0 120 120" aria-hidden="true">
      <path className="loader__half loader__half--mint" d={MARK_PATH} />
      <g transform="rotate(180 60 60)">
        <path className="loader__half loader__half--gold" d={MARK_PATH} />
      </g>
    </svg>
    <span className="loader__bar" aria-hidden="true">
      <span />
    </span>
    <span className="loader__label">{label}…</span>
  </div>
);

export default Loader;
