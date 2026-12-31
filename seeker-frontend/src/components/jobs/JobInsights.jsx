import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { getJobStats } from "../../services/jobService";
import { useProfile } from "../../hooks/useProfile";
import { formatLabel } from "../../utils/format";

const JobInsights = ({ onPick, activeSearch, activeLocation }) => {
  const { progress } = useProfile();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    getJobStats()
      .then((res) => active && setStats(res.data.data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const complete = progress.percent === 100;

  return (
    <>
      {stats?.skills.length > 0 && (
        <section
          className="panel side-panel jobs-insight"
          aria-labelledby="popular-skills"
        >
          <h2 id="popular-skills" className="jobs-filters__title">
            Popular skills
          </h2>
          <div className="chip-group">
            {stats.skills.map(({ name, count }) => {
              const active = activeSearch === name;
              return (
                <button
                  key={name}
                  type="button"
                  className={clsx("chip", "chip--sm", active && "chip--active")}
                  aria-pressed={active}
                  onClick={() => onPick({ search: active ? "" : name })}
                >
                  {name}
                  <span className="chip__count">{count}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {stats?.cities.length > 0 && (
        <section
          className="panel side-panel jobs-insight"
          aria-labelledby="jobs-by-city"
        >
          <h2 id="jobs-by-city" className="jobs-filters__title">
            Jobs by city
          </h2>
          <ul className="city-list">
            {stats.cities.map(({ name, count }) => {
              const active = activeLocation === name;
              return (
                <li key={name}>
                  <button
                    type="button"
                    className={clsx("city-list__item", active && "is-active")}
                    aria-pressed={active}
                    onClick={() => onPick({ location: active ? "" : name })}
                  >
                    <span>{formatLabel(name)}</span>
                    <span className="city-list__count">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section
        className="panel side-panel side-panel--cta jobs-insight"
        aria-labelledby="picked-title"
      >
        <h2 id="picked-title" className="jobs-filters__title">
          Jobs picked for you
        </h2>
        <p className="panel__text">
          {complete
            ? "See the jobs that match your skills, sorted by match."
            : `Your profile is ${progress.percent}% complete. Finish it for sharper matches.`}
        </p>
        <Link to={complete ? "/" : "/profile"} className="btn btn-primary">
          {complete ? "See my matches" : "Finish your profile"}
        </Link>
      </section>
    </>
  );
};

export default JobInsights;
