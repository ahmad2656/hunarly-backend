import { Link } from "react-router-dom";
import MatchRing from "./MatchRing";
import { useProfile } from "../../hooks/useProfile";

const TOP_SKILLS = 5;

const ForYouSidebar = ({ jobs }) => {
  const { progress } = useProfile();

  const counts = {};
  jobs.forEach(({ missingSkills = [] }) => {
    missingSkills.forEach((skill) => {
      counts[skill] = (counts[skill] || 0) + 1;
    });
  });
  const skillsToLearn = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_SKILLS);

  return (
    <aside className="for-you__aside">
      <section className="panel" aria-labelledby="strength-title">
        <div className="match-panel__head">
          <MatchRing
            value={progress.percent}
            label={`Profile ${progress.percent}% complete`}
          />
          <div>
            <h2 id="strength-title" className="panel__title">
              Profile strength
            </h2>
            <p className="panel__text">
              {progress.percent === 100
                ? "Complete. Your matches are as accurate as they can be."
                : `${progress.missing.length} ${progress.missing.length === 1 ? "step" : "steps"} left`}
            </p>
          </div>
        </div>
        {progress.percent < 100 && (
          <Link to="/profile" className="btn btn-ghost">
            Finish your profile
          </Link>
        )}
      </section>

      <section className="panel" aria-labelledby="learn-title">
        <h2 id="learn-title" className="panel__title">
          Skills to learn next
        </h2>
        {skillsToLearn.length > 0 ? (
          <>
            <p className="panel__text">
              Employers in your matches ask for these most.
            </p>
            <ul className="learn-list">
              {skillsToLearn.map(([skill, count]) => (
                <li key={skill}>
                  <span className="tag tag--missing">{skill}</span>
                  <span>
                    {count} {count === 1 ? "job" : "jobs"}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="panel__text">
            You already have every skill your matched jobs ask for.
          </p>
        )}
      </section>

      <section className="panel panel--reply" aria-labelledby="how-title">
        <h2 id="how-title" className="panel__title">
          How matching works
        </h2>
        <p className="panel__text">
          Your skills are compared with each job's skills, along with your
          experience, city and preferred job type. At 60% or more you also get a
          live alert.
        </p>
      </section>
    </aside>
  );
};

export default ForYouSidebar;
