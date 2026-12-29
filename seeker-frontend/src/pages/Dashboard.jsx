import { useEffect, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import JobCard, { JobCardSkeleton } from "../components/jobs/JobCard";
import ForYouSidebar from "../components/jobs/ForYouSidebar";
import forYouIcon from "../assets/icons/for-you.webp";
import { useAuth } from "../hooks/useAuth";
import { getRecommendedJobs } from "../services/jobService";
import { getErrorMessage } from "../services/api";

const Dashboard = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "there";
  const [state, setState] = useState({
    loading: true,
    jobs: [],
    needsSkills: false,
    error: "",
  });

  useEffect(() => {
    let active = true;

    getRecommendedJobs()
      .then((res) => {
        if (active)
          setState({
            loading: false,
            jobs: res.data.data.jobs,
            needsSkills: false,
            error: "",
          });
      })
      .catch((err) => {
        if (!active) return;
        const needsSkills = err.response?.status === 400;
        setState({
          loading: false,
          jobs: [],
          needsSkills,
          error: needsSkills ? "" : getErrorMessage(err),
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const { loading, jobs, needsSkills, error } = state;
  const strongMatches = jobs.filter((item) => item.matchScore >= 60).length;

  return (
    <section className="for-you">
      <PageHeader
        title="Jobs picked for you"
        subtitle={`Hi ${firstName}, these jobs match your skills, location and preferred job type.`}
        icon={forYouIcon}
      />

      <div className="for-you__layout">
        <div className="for-you__main">
          {loading && (
            <div className="job-list">
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
            </div>
          )}

          {!loading && needsSkills && (
            <EmptyState
              title="Add your skills to get matched"
              text="Jobs are picked by comparing their skills with yours. Add at least three skills to your profile."
              actionLabel="Go to profile"
              actionTo="/profile"
            />
          )}

          {!loading && error && (
            <EmptyState title="We couldn't load your matches" text={error} />
          )}

          {!loading && !needsSkills && !error && jobs.length === 0 && (
            <EmptyState
              title="No matches yet"
              text="We show jobs that match 40% or more of your profile, and check every new job the moment it is posted."
              actionLabel="Browse all jobs"
              actionTo="/jobs"
            />
          )}

          {!loading && jobs.length > 0 && (
            <>
              <ul className="list-summary">
                <li>Sorted by match</li>
                <li>
                  {jobs.length} {jobs.length === 1 ? "job" : "jobs"} at 40% or
                  more
                </li>
                {strongMatches > 0 && (
                  <li>
                    {strongMatches} strong{" "}
                    {strongMatches === 1 ? "match" : "matches"}
                  </li>
                )}
              </ul>

              <ul className="job-list">
                {jobs.map(({ job, matchScore, missingSkills }) => (
                  <li key={job._id}>
                    <JobCard
                      job={job}
                      matchScore={matchScore}
                      missingSkills={missingSkills}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <ForYouSidebar jobs={jobs} />
      </div>
    </section>
  );
};

export default Dashboard;
