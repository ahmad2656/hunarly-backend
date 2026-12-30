import clsx from "clsx";

const STEPS = [
  { id: "applied", label: "Applied" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "interview", label: "Interview" },
  { id: "hired", label: "Hired" },
];

const StatusTracker = ({ status }) => {
  const ended = status === "rejected" || status === "closed";
  const reached = ended ? 0 : STEPS.findIndex((step) => step.id === status);

  return (
    <ol className={clsx("tracker", ended && "tracker--ended")}>
      {STEPS.map((step, i) => (
        <li
          key={step.id}
          className={clsx(
            "tracker__step",
            i <= reached && "tracker__step--done",
            i === reached && !ended && "tracker__step--current",
          )}
          aria-current={i === reached && !ended ? "step" : undefined}
        >
          <span className="tracker__dot" aria-hidden="true" />
          {step.label}
        </li>
      ))}
    </ol>
  );
};

export default StatusTracker;
