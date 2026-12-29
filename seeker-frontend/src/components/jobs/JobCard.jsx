import { Link } from "react-router-dom";
import clsx from "clsx";
import MatchRing from "./MatchRing";
import CompanyLogo from "./CompanyLogo";
import {
  formatLabel,
  formatLocation,
  formatSalaryRange,
} from "../../utils/format";

const MAX_TAGS = 6;

const JobCard = ({ job, matchScore, missingSkills }) => {
  const hasMatch = matchScore !== undefined;
  const missing = new Set(missingSkills || []);
  const skills = job.skills.slice(0, MAX_TAGS);
  const extra = job.skills.length - skills.length;

  const meta = [
    job.company?.name,
    formatLocation(job),
    formatLabel(job.jobType),
    formatSalaryRange(job.salaryMin, job.salaryMax),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link to={`/jobs/${job._id}`} className="job-card">
      <div className="job-card__top">
        {hasMatch ? (
          <MatchRing value={matchScore} />
        ) : (
          <CompanyLogo company={job.company} />
        )}
        <div className="job-card__info">
          <h3 className="job-card__title">{job.title}</h3>
          <p className="job-card__meta">{meta}</p>
        </div>
        <span className="job-card__view" aria-hidden="true">
          View
        </span>
      </div>

      <ul className="job-card__tags" aria-label="Skills">
        {skills.map((skill) => {
          const isMissing = hasMatch && missing.has(skill);
          return (
            <li
              key={skill}
              className={clsx(
                "tag",
                !hasMatch && "tag--plain",
                isMissing && "tag--missing",
              )}
            >
              {skill}
              {isMissing && <span className="sr-only"> (missing)</span>}
            </li>
          );
        })}
        {extra > 0 && <li className="tag tag--plain">+{extra} more</li>}
      </ul>
    </Link>
  );
};

export const JobCardSkeleton = () => (
  <div className="job-card job-card--skeleton" aria-hidden="true">
    <div className="job-card__top">
      <div className="skeleton skeleton--ring" />
      <div className="job-card__info">
        <div className="skeleton skeleton--line" style={{ width: "55%" }} />
        <div className="skeleton skeleton--line" style={{ width: "80%" }} />
      </div>
    </div>
    <div className="skeleton skeleton--line" style={{ width: "40%" }} />
  </div>
);

export default JobCard;
