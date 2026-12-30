import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { FiClock, FiMessageCircle } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import CompanyLogo from "../components/jobs/CompanyLogo";
import StatusPill from "../components/applications/StatusPill";
import StatusTracker from "../components/applications/StatusTracker";
import applicationsIcon from "../assets/icons/applications.webp";
import { getMyApplications } from "../services/applicationService";
import { getErrorMessage } from "../services/api";
import { formatDate, formatLabel } from "../utils/format";

const REPLY_DAYS = 21;
const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE = ["applied", "shortlisted", "interview"];

const TABS = [
  { id: "all", label: "All", match: () => true },
  { id: "active", label: "Active", match: (status) => ACTIVE.includes(status) },
  { id: "hired", label: "Hired", match: (status) => status === "hired" },
  {
    id: "closed",
    label: "Closed",
    match: (status) => status === "rejected" || status === "closed",
  },
];

const startOfDay = (value) => {
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  return day;
};

const daysSince = (date) =>
  Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY_MS);

const replyNote = ({ status, respondedAt, createdAt }) => {
  if (status === "closed") {
    return {
      tone: "muted",
      text: `No reply in ${REPLY_DAYS} days, so Hunarly closed it for you.`,
    };
  }
  if (status === "rejected") {
    return {
      tone: "muted",
      text: "The employer chose other candidates. New matches arrive every day.",
    };
  }
  if (respondedAt) {
    return {
      tone: "mint",
      text: `Employer replied on ${formatDate(respondedAt)}.`,
    };
  }

  const waited = daysSince(createdAt);
  const left = Math.max(REPLY_DAYS - waited, 0);
  const waitedText =
    waited === 0
      ? "Sent today"
      : `Waiting ${waited} ${waited === 1 ? "day" : "days"}`;
  return {
    tone: "gold",
    text: `${waitedText}. The employer has ${left} ${left === 1 ? "day" : "days"} left to reply.`,
  };
};

const MyApplications = () => {
  const [state, setState] = useState({
    loading: true,
    applications: [],
    error: "",
  });
  const [tab, setTab] = useState("all");

  useEffect(() => {
    let active = true;
    getMyApplications()
      .then((res) => {
        if (active)
          setState({
            loading: false,
            applications: res.data.data.applications,
            error: "",
          });
      })
      .catch((err) => {
        if (active)
          setState({
            loading: false,
            applications: [],
            error: getErrorMessage(err),
          });
      });
    return () => {
      active = false;
    };
  }, []);

  const { loading, applications, error } = state;

  const counts = useMemo(
    () =>
      Object.fromEntries(
        TABS.map((t) => [
          t.id,
          applications.filter((a) => t.match(a.status)).length,
        ]),
      ),
    [applications],
  );

  const activeTab = TABS.find((t) => t.id === tab);
  const visible = applications.filter((a) => activeTab.match(a.status));
  const interviews = applications.filter(
    (a) => a.status === "interview",
  ).length;

  return (
    <section className="applications">
      <PageHeader
        title="Your applications"
        subtitle="Track every job you have applied to and where it stands."
        icon={applicationsIcon}
      />

      {loading && <Loader label="Loading your applications" />}

      {!loading && error && (
        <EmptyState title="We couldn't load your applications" text={error} />
      )}

      {!loading && !error && applications.length === 0 && (
        <EmptyState
          title="No applications yet"
          text="When you apply to a job, you can follow every step here, and every employer replies within 21 days."
          actionLabel="Find jobs for you"
          actionTo="/"
        />
      )}

      {!loading && applications.length > 0 && (
        <>
          <ul className="app-stats">
            <li>
              <b>{applications.length}</b>
              <span>Applied</span>
            </li>
            <li>
              <b>{counts.active}</b>
              <span>In progress</span>
            </li>
            <li>
              <b>{interviews}</b>
              <span>Interviews</span>
            </li>
            <li className="app-stats__hired">
              <b>{counts.hired}</b>
              <span>Hired</span>
            </li>
          </ul>

          <div
            className="app-tabs"
            role="group"
            aria-label="Filter applications"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={clsx("app-tab", tab === t.id && "app-tab--active")}
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                <span className="app-tab__count">{counts[t.id]}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title="Nothing here yet"
              text="Applications with this status will show here."
            />
          ) : (
            <ul className="app-list">
              {visible.map((application) => {
                const job = application.job;
                const note = replyNote(application);
                const meta = [
                  application.company?.name,
                  job?.location ? formatLabel(job.location) : "",
                  job?.jobType ? formatLabel(job.jobType) : "",
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <li key={application._id} className="app-card">
                    <div className="app-card__top">
                      <CompanyLogo company={application.company} />
                      <div className="app-card__info">
                        {job ? (
                          <Link
                            to={`/jobs/${job._id}`}
                            className="app-card__title"
                          >
                            {job.title}
                          </Link>
                        ) : (
                          <span className="app-card__title">
                            Job removed by the employer
                          </span>
                        )}
                        <span className="app-card__meta">
                          {meta}
                          {meta && " · "}Applied{" "}
                          {formatDate(application.createdAt)}
                        </span>
                      </div>
                      <StatusPill status={application.status} />
                    </div>

                    <StatusTracker status={application.status} />

                    <div className="app-card__bottom">
                      <ul className="app-card__scores">
                        <li className="tag">{application.matchScore}% match</li>
                        {application.testScore !== null && (
                          <li className="tag tag--plain">
                            Challenge {application.testScore}%
                          </li>
                        )}
                      </ul>
                      <p
                        className={clsx(
                          "app-card__note",
                          `app-card__note--${note.tone}`,
                        )}
                      >
                        {note.tone === "gold" ? (
                          <FiClock aria-hidden="true" />
                        ) : (
                          <FiMessageCircle aria-hidden="true" />
                        )}
                        {note.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
};

export default MyApplications;
