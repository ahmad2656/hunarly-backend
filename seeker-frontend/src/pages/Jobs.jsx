import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import JobCard, { JobCardSkeleton } from "../components/jobs/JobCard";
import JobInsights from "../components/jobs/JobInsights";
import SalaryRange from "../components/jobs/SalaryRange";
import jobsIcon from "../assets/icons/jobs.webp";
import { getJobs } from "../services/jobService";
import { getErrorMessage } from "../services/api";
import { JOB_TYPES } from "../utils/constants";
import { formatLabel } from "../utils/format";

const PAGE_SIZE = 10;
const FILTER_KEYS = [
  "search",
  "location",
  "jobType",
  "remote",
  "minSalary",
  "maxSalary",
];

const toNumber = (value) => (value ? Number(value) : null);

const Jobs = () => {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [state, setState] = useState({
    loading: true,
    jobs: [],
    pagination: null,
    error: "",
  });

  const query = params.toString();

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: "" }));

    const filters = Object.fromEntries(new URLSearchParams(query));
    getJobs({ ...filters, limit: PAGE_SIZE })
      .then((res) => {
        if (active) {
          const { jobs, pagination } = res.data.data;
          setState({ loading: false, jobs, pagination, error: "" });
        }
      })
      .catch((err) => {
        if (active)
          setState({
            loading: false,
            jobs: [],
            pagination: null,
            error: getErrorMessage(err),
          });
      });

    return () => {
      active = false;
    };
  }, [query]);

  const setFilters = useCallback(
    (changes) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value) next.set(key, value);
          else next.delete(key);
        });
        next.delete("page");
        return next;
      });
    },
    [setParams],
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ search: search.trim(), location: location.trim() });
  };

  // Clicking a popular skill or city fills the matching box and applies it.
  const quickFilter = (changes) => {
    if (changes.search !== undefined) setSearch(changes.search);
    if (changes.location !== undefined) setLocation(changes.location);
    setFilters(changes);
    window.scrollTo({ top: 0 });
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setParams({});
  };

  const goToPage = (page) => {
    const next = new URLSearchParams(params);
    next.set("page", page);
    setParams(next);
    window.scrollTo({ top: 0 });
  };

  const { loading, jobs, pagination, error } = state;
  const hasFilters = FILTER_KEYS.some((key) => params.get(key));

  return (
    <section className="jobs-page">
      <PageHeader
        title="Browse jobs"
        subtitle="Search and filter every open job on Hunarly."
        icon={jobsIcon}
      />

      <form className="jobs-search" onSubmit={handleSearch} role="search">
        <label htmlFor="job-search" className="sr-only">
          Search jobs
        </label>
        <input
          id="job-search"
          type="search"
          className="profile-field__control"
          placeholder="Job title or skill, e.g. React"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label htmlFor="job-location" className="sr-only">
          City
        </label>
        <input
          id="job-location"
          className="profile-field__control"
          placeholder="City, e.g. Lahore"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <FiSearch aria-hidden="true" />
          Search
        </button>
      </form>

      <div className="jobs-layout">
        <div className="jobs-side">
          <aside className="jobs-filters" aria-labelledby="filters-title">
            <h2 id="filters-title" className="jobs-filters__title">
              Filters
            </h2>

            <div className="profile-field">
              <label htmlFor="filter-type" className="profile-field__label">
                Job type
              </label>
              <select
                id="filter-type"
                className="profile-field__control"
                value={params.get("jobType") || ""}
                onChange={(e) => setFilters({ jobType: e.target.value })}
              >
                <option value="">Any type</option>
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
                  </option>
                ))}
              </select>
            </div>

            <SalaryRange
              minValue={toNumber(params.get("minSalary"))}
              maxValue={toNumber(params.get("maxSalary"))}
              onCommit={setFilters}
            />

            <label className="check">
              Remote jobs only
              <input
                type="checkbox"
                role="switch"
                checked={params.get("remote") === "true"}
                onChange={(e) =>
                  setFilters({ remote: e.target.checked ? "true" : "" })
                }
              />
            </label>

            {hasFilters && (
              <button
                type="button"
                className="jobs-filters__clear"
                onClick={clearFilters}
              >
                Clear all filters
              </button>
            )}
          </aside>

          <JobInsights
            onPick={quickFilter}
            activeSearch={params.get("search")}
            activeLocation={params.get("location")}
          />
        </div>

        <div className="jobs-results">
          {loading && (
            <div className="job-list">
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
            </div>
          )}

          {!loading && error && (
            <EmptyState title="We couldn't load jobs" text={error} />
          )}

          {!loading && !error && jobs.length === 0 && (
            <EmptyState
              art
              title="No jobs found"
              text={
                hasFilters
                  ? "No open job matches these filters yet. Try a wider salary range or remove a filter."
                  : "New jobs will show here as soon as employers post them."
              }
            />
          )}

          {!loading && jobs.length > 0 && (
            <>
              <p className="jobs-results__count" aria-live="polite">
                {pagination.total} open{" "}
                {pagination.total === 1 ? "job" : "jobs"}
              </p>
              <ul className="job-list">
                {jobs.map((job) => (
                  <li key={job._id}>
                    <JobCard job={job} />
                  </li>
                ))}
              </ul>

              {pagination.pages > 1 && (
                <nav className="pagination" aria-label="Pages">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={pagination.page <= 1}
                    onClick={() => goToPage(pagination.page - 1)}
                  >
                    Previous
                  </button>
                  <span className="pagination__info">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => goToPage(pagination.page + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Jobs;
