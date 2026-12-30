import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import NotFoundState from "../components/common/NotFoundState";
import MatchRing from "../components/jobs/MatchRing";
import CompanyLogo from "../components/jobs/CompanyLogo";
import {
  getJobById,
  getJobMatch,
  getSimilarJobs,
} from "../services/jobService";
import { applyToJob, getMyApplications } from "../services/applicationService";
import { getErrorMessage } from "../services/api";
import {
  formatDate,
  formatLabel,
  formatLocation,
  formatReplyTime,
  formatSalaryRange,
} from "../utils/format";

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [match, setMatch] = useState(null);
  const [matchError, setMatchError] = useState("");
  const [similar, setSimilar] = useState([]);
  const [applied, setApplied] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setMatch(null);
    setMatchError("");
    setSimilar([]);
    setApplied(false);

    getJobById(id)
      .then((res) => {
        if (!active) return;
        setJob(res.data.data.job);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        const code = err.response?.status;
        if (code === 404 || code === 400) {
          setStatus("missing");
        } else {
          setError(getErrorMessage(err));
          setStatus("error");
        }
      });

    getJobMatch(id)
      .then((res) => active && setMatch(res.data.data))
      .catch((err) => active && setMatchError(getErrorMessage(err)));

    getSimilarJobs(id)
      .then((res) => active && setSimilar(res.data.data.jobs))
      .catch(() => {});

    getMyApplications()
      .then((res) => {
        if (!active) return;
        const already = res.data.data.applications.some(
          (application) => (application.job?._id || application.job) === id,
        );
        setApplied(already);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applyToJob(id);
      setApplied(true);
      toast.success(
        <div className="toast-content">
          <strong>Application sent</strong>
          <span>The employer will reply within 21 days.</span>
        </div>,
      );
    } catch (err) {
      if (err.response?.status === 409) setApplied(true);
      toast.error(getErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  if (status === "loading") {
    return <Loader label="Loading job" />;
  }

  if (status === "missing") {
    return (
      <NotFoundState
        title="This job is not available"
        text="The employer may have closed or removed it. There are plenty more waiting for you."
        actionLabel="Browse jobs"
        actionTo="/jobs"
      />
    );
  }

  if (status === "error") {
    return <EmptyState title="We couldn't load this job" text={error} />;
  }

  const isOpen =
    job.status === "open" &&
    (!job.deadline || new Date(job.deadline) > new Date());
  const missing = new Set(match?.match.missingSkills || []);
  const haveSkills = job.skills.filter((skill) => !missing.has(skill));
  const stats = job.company?.responseStats;

  const meta = [
    job.company?.name,
    formatLocation(job),
    formatLabel(job.jobType),
    formatSalaryRange(job.salaryMin, job.salaryMax),
  ]
    .filter(Boolean)
    .join(" · ");

  let action;
  if (applied) {
    action = (
      <>
        <span className="job-detail__applied">
          <FiCheck aria-hidden="true" /> Applied
        </span>
        <Link to="/applications" className="btn btn-ghost">
          Track it
        </Link>
      </>
    );
  } else if (!isOpen) {
    action = (
      <button type="button" className="btn btn-ghost" disabled>
        Applications closed
      </button>
    );
  } else if (job.hasChallenge) {
    action = (
      <Link to={`/jobs/${id}/challenge`} className="btn btn-primary">
        Take the challenge to apply
      </Link>
    );
  } else {
    action = (
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleApply}
        disabled={applying}
      >
        {applying ? "Applying…" : "Apply now"}
      </button>
    );
  }

  return (
    <article className="job-detail">
      <Link to="/jobs" className="job-detail__back">
        <FiArrowLeft aria-hidden="true" /> All jobs
      </Link>

      <header className="job-detail__head">
        <CompanyLogo company={job.company} size="lg" />
        <div className="job-detail__intro">
          <h1 className="job-detail__title">{job.title}</h1>
          <p className="job-detail__meta">
            {meta}
            {job.deadline && ` · Apply by ${formatDate(job.deadline)}`}
          </p>
        </div>
        <div className="job-detail__action">{action}</div>
      </header>

      <div className="job-detail__grid">
        <div className="job-detail__main">
          <section className="panel" aria-labelledby="about-title">
            <h2 id="about-title" className="panel__title">
              About the role
            </h2>
            <p className="job-detail__description">{job.description}</p>
          </section>

          <section className="panel" aria-labelledby="req-title">
            <h2 id="req-title" className="panel__title">
              Requirements
            </h2>
            <dl className="facts">
              <div>
                <dt>Experience</dt>
                <dd>
                  {job.minExperience > 0
                    ? `${job.minExperience}+ years`
                    : "Any"}
                </dd>
              </div>
              <div>
                <dt>Education</dt>
                <dd>{job.education ? formatLabel(job.education) : "Any"}</dd>
              </div>
              <div>
                <dt>Job type</dt>
                <dd>{formatLabel(job.jobType)}</dd>
              </div>
              <div>
                <dt>Salary</dt>
                <dd>
                  {formatSalaryRange(job.salaryMin, job.salaryMax)} a month
                </dd>
              </div>
            </dl>
            <ul className="skill-list" aria-label="Required skills">
              {job.skills.map((skill) => (
                <li key={skill} className="tag tag--plain">
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          {similar.length > 0 && (
            <section className="panel" aria-labelledby="similar-title">
              <h2 id="similar-title" className="panel__title">
                Similar jobs
              </h2>
              <ul className="similar-list">
                {similar.map(({ job: item }) => (
                  <li key={item._id}>
                    <Link to={`/jobs/${item._id}`}>
                      <b>{item.title}</b>
                      <span>{item.company?.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="job-detail__aside">
          <section className="panel" aria-labelledby="match-title">
            {match ? (
              <>
                <div className="match-panel__head">
                  <MatchRing value={match.match.score} size="lg" />
                  <h2 id="match-title" className="panel__title">
                    Your match
                  </h2>
                </div>

                {haveSkills.length > 0 && (
                  <>
                    <span className="match-panel__label">You have</span>
                    <ul className="skill-list">
                      {haveSkills.map((skill) => (
                        <li key={skill} className="tag">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {missing.size > 0 && (
                  <>
                    <span className="match-panel__label">Missing</span>
                    <ul className="skill-list">
                      {[...missing].map((skill) => (
                        <li key={skill} className="tag tag--missing">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {match.gaps.experience && (
                  <p className="gap-note">
                    Needs {match.gaps.experience.required} years of experience;
                    you have {match.gaps.experience.yours}.
                  </p>
                )}
                {match.gaps.salary && (
                  <p className="gap-note">
                    Pays up to Rs{" "}
                    {match.gaps.salary.offered.toLocaleString("en-PK")}, below
                    your expected salary.
                  </p>
                )}
              </>
            ) : (
              <>
                <h2 id="match-title" className="panel__title">
                  Your match
                </h2>
                <p className="panel__text">
                  {matchError || "Working out your match…"}
                </p>
                {matchError && (
                  <Link to="/profile" className="btn btn-ghost">
                    Complete your profile
                  </Link>
                )}
              </>
            )}
          </section>

          {job.hasChallenge && !applied && (
            <section className="panel" aria-labelledby="challenge-title">
              <h2 id="challenge-title" className="panel__title">
                Skill challenge
              </h2>
              <p className="panel__text">
                5 questions in 5 minutes. Your score goes to the employer with
                your application.
              </p>
            </section>
          )}

          <section className="panel panel--reply" aria-labelledby="reply-title">
            <h2 id="reply-title" className="panel__title">
              Employer replies
            </h2>
            <p className="panel__text">
              {stats?.respondedApplications > 0
                ? `${job.company.name} usually replies ${formatReplyTime(stats.avgResponseHours)}.`
                : "Every application on Hunarly gets an answer within 21 days."}
            </p>
            {job.company?._id && (
              <Link
                to={`/companies/${job.company._id}`}
                className="btn btn-ghost"
              >
                About {job.company.name}
              </Link>
            )}
          </section>
        </aside>
      </div>
    </article>
  );
};

export default JobDetail;
