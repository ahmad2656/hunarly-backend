import { useEffect, useState } from "react";
import clsx from "clsx";

const MIN = 0;
const MAX = 300000;
const STEP = 10000;
const COMMIT_DELAY = 400;

const toK = (amount) => `${amount / 1000}k`;

const rangeLabel = (low, high) => {
  if (low === MIN && high === MAX) return "Any salary";
  if (high === MAX) return `Rs ${toK(low)} and above`;
  if (low === MIN) return `Up to Rs ${toK(high)}`;
  return `Rs ${toK(low)}–${toK(high)}`;
};

const SalaryRange = ({ minValue, maxValue, onCommit }) => {
  const [low, setLow] = useState(minValue ?? MIN);
  const [high, setHigh] = useState(maxValue ?? MAX);

  // Keep the handles in step when the filter changes from outside (Clear all, back button).
  useEffect(() => {
    setLow(minValue ?? MIN);
    setHigh(maxValue ?? MAX);
  }, [minValue, maxValue]);

  // Apply the filter only after the user stops dragging, not on every step.
  useEffect(() => {
    const nextMin = low > MIN ? String(low) : "";
    const nextMax = high < MAX ? String(high) : "";
    const currentMin = minValue ? String(minValue) : "";
    const currentMax = maxValue ? String(maxValue) : "";
    if (nextMin === currentMin && nextMax === currentMax) return undefined;

    const timer = setTimeout(
      () => onCommit({ minSalary: nextMin, maxSalary: nextMax }),
      COMMIT_DELAY,
    );
    return () => clearTimeout(timer);
  }, [low, high, minValue, maxValue, onCommit]);

  const lowPercent = (low / MAX) * 100;
  const highPercent = (high / MAX) * 100;

  return (
    <div className="salary-range">
      <div className="salary-range__head">
        <span id="salary-label" className="profile-field__label">
          Monthly salary
        </span>
        <span className="salary-range__value" aria-live="polite">
          {rangeLabel(low, high)}
        </span>
      </div>

      <div
        className="salary-range__slider"
        style={{ "--low": `${lowPercent}%`, "--high": `${highPercent}%` }}
      >
        <div className="salary-range__track" aria-hidden="true">
          <span className="salary-range__fill" />
        </div>
        <input
          type="range"
          className={clsx(
            "salary-range__input",
            low > MAX - STEP * 3 && "is-top",
          )}
          min={MIN}
          max={MAX}
          step={STEP}
          value={low}
          onChange={(e) =>
            setLow(Math.min(Number(e.target.value), high - STEP))
          }
          aria-labelledby="salary-label"
          aria-label="Minimum salary"
          aria-valuetext={`Rs ${toK(low)}`}
        />
        <input
          type="range"
          className="salary-range__input"
          min={MIN}
          max={MAX}
          step={STEP}
          value={high}
          onChange={(e) =>
            setHigh(Math.max(Number(e.target.value), low + STEP))
          }
          aria-label="Maximum salary"
          aria-valuetext={
            high === MAX ? "Rs 300k and above" : `Rs ${toK(high)}`
          }
        />
      </div>

      <div className="salary-range__scale" aria-hidden="true">
        <span>Rs 0</span>
        <span>Rs 150k</span>
        <span>Rs 300k+</span>
      </div>
    </div>
  );
};

export default SalaryRange;
