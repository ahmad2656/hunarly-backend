import PageHeader from "../components/common/PageHeader";
import jobsIcon from "../assets/icons/jobs.webp";

const Jobs = () => (
  <section>
    <PageHeader
      title="Browse jobs"
      subtitle="Search and filter every open job on Hunarly."
      icon={jobsIcon}
    />
  </section>
);

export default Jobs;
