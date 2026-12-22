const STEPS = [
  { title: "Add your skills", detail: "React, Node.js, MongoDB" },
  {
    title: "Get matched every day",
    detail: (
      <>
        <span className="journey__highlight">82% match</span> at Systems Ltd
      </>
    ),
  },
  { title: "Prove it in 5 minutes", detail: "A short skill challenge per job" },
  {
    title: "Always hear back",
    detail: "No reply in 21 days closes it for you",
  },
];

const JourneyShowcase = () => (
  <ol className="journey">
    {STEPS.map((step, index) => (
      <li key={step.title} className="journey__step">
        <span className="journey__num">{index + 1}</span>
        <div>
          <h4>{step.title}</h4>
          <p>{step.detail}</p>
        </div>
      </li>
    ))}
  </ol>
);

export default JourneyShowcase;
