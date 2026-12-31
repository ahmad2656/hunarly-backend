import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiGlobe } from "react-icons/fi";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import NotFoundState from "../components/common/NotFoundState";
import CompanyLogo from "../components/jobs/CompanyLogo";
import JobCard from "../components/jobs/JobCard";
import { getCompanyById } from "../services/companyService";
import { getErrorMessage } from "../services/api";
import { useProfile } from "../hooks/useProfile";
import { formatLabel } from "../utils/format";

const shortReplyTime = (hours) =>
  hours < 24 ? "Under a day" : `${Math.round(hours / 24)} days`;

const formatMonthYear = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const CompanyPage = () => {
  const { id } = useParams();
  const { profile } = useProfile();
  const [state, setState] = useState({
    status: "loading",
    company: null,
    jobs: [],
    error: "",
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, status: "loading" }));
    getCompanyById(id)
      .then((res) => {
        if (!active) return;
        const { company, jobs } = res.data.data;
        setState({ status: "ready", company, jobs, error: "" });
      })
      .catch((err) => {
        if (!active) return;
        const code = err.response?.status;
        setState({
          status: code === 404 || code === 400 ? "missing" : "error",
          company: null,
          jobs: [],
          error: getErrorMessage(err),
        });
      });
    return () => {
      active = false;
    };
  }, [id]);

  const { status, company, jobs, error } = state;

  if (status === "loading") return <Loader label="Loading company" />;

  if (status === "missing") {
    return (
      <NotFoundState
        title="Company not found"
        text="This company page may have been removed."
        actionLabel="Browse jobs"
        actionTo="/jobs"
      />
    );
  }

  if (status === "error")
    return <EmptyState title="We couldn't load this company" text={error} />;

  const stats = company.responseStats || {};
  const responseRate =
    stats.totalApplications > 0
      ? Math.round(
          (stats.respondedApplications / stats.totalApplications) * 100,
        )
      : null;
  const meta = [
    company.industry ? formatLabel(company.industry) : "",
    company.size ? `${company.size} employees` : "",
    company.location ? formatLabel(company.location) : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const websiteUrl = company.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : null;

  // Every skill across the company's open jobs, most requested first.
  const skillCounts = {};
  jobs.forEach((job) => {
    job.skills.forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });
  const hiringSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([skill]) => skill);
  const mySkills = new Set(profile?.skills || []);
  const sharedCount = hiringSkills.filter((skill) =>
    mySkills.has(skill),
  ).length;

  return (
    <section className="company">
      <Link to="/jobs" className="job-detail__back">
        <FiArrowLeft aria-hidden="true" /> All jobs
      </Link>

      <header className="company__hero">
        <CompanyLogo company={company} size="lg" />
        <div className="company__intro">
          <h1 className="company__name">
            {company.name}
            {company.isVerified && (
              <span className="company__verified">
                <FiCheckCircle aria-hidden="true" /> Verified
              </span>
            )}
          </h1>
          {meta && <p className="company__meta">{meta}</p>}
          {websiteUrl && (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="company__website"
            >
              <FiGlobe aria-hidden="true" />{" "}
              {company.website.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>
      </header>

      <ul className="company__stats">
        <li>
          <b>{jobs.length}</b>
          <span>Open {jobs.length === 1 ? "job" : "jobs"}</span>
        </li>
        <li>
          <b>
            {stats.respondedApplications > 0
              ? shortReplyTime(stats.avgResponseHours)
              : "New"}
          </b>
          <span>Usual reply time</span>
        </li>
        <li>
          <b>{responseRate !== null ? `${responseRate}%` : "New"}</b>
          <span>Applications answered</span>
        </li>
      </ul>

      <div className="company__grid">
        <div className="company__side">
          <section className="panel" aria-labelledby="about-company">
            <h2 id="about-company" className="panel__title">
              About {company.name}
            </h2>
            <p className="company__description">
              {company.description ||
                "This company hasn't added a description yet."}
            </p>
          </section>

          <section className="panel" aria-labelledby="company-facts">
            <h2 id="company-facts" className="panel__title">
              Company facts
            </h2>
            <dl className="facts facts--stack">
              <div>
                <dt>Industry</dt>
                <dd>
                  {company.industry
                    ? formatLabel(company.industry)
                    : "Not added"}
                </dd>
              </div>
              <div>
                <dt>Company size</dt>
                <dd>
                  {company.size ? `${company.size} employees` : "Not added"}
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>
                  {company.location
                    ? formatLabel(company.location)
                    : "Not added"}
                </dd>
              </div>
              {company.createdAt && (
                <div>
                  <dt>On Hunarly since</dt>
                  <dd>{formatMonthYear(company.createdAt)}</dd>
                </div>
              )}
            </dl>
          </section>

          {hiringSkills.length > 0 && (
            <section className="panel" aria-labelledby="hiring-skills">
              <h2 id="hiring-skills" className="panel__title">
                Skills they hire for
              </h2>
              <p className="panel__text">
                {sharedCount > 0
                  ? `You have ${sharedCount} of the ${hiringSkills.length} skills this company asks for.`
                  : "Add these skills to your profile to match this company's jobs."}
              </p>
              <ul className="skill-list">
                {hiringSkills.map((skill) => (
                  <li
                    key={skill}
                    className={mySkills.has(skill) ? "tag" : "tag tag--plain"}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section aria-labelledby="company-jobs">
          <h2 id="company-jobs" className="company__jobs-title">
            Open jobs
          </h2>
          {jobs.length === 0 ? (
            <EmptyState
              title="No open jobs right now"
              text="New jobs from this company will show here."
            />
          ) : (
            <ul className="job-list">
              {jobs.map((job) => (
                <li key={job._id}>
                  <JobCard job={{ ...job, company }} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
};

export default CompanyPage;
