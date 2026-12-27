import PageHeader from "../components/common/PageHeader";
import applicationsIcon from "../assets/icons/applications.webp";

const MyApplications = () => (
  <section>
    <PageHeader
      title="Your applications"
      subtitle="Track every job you have applied to and where it stands."
      icon={applicationsIcon}
    />
  </section>
);

export default MyApplications;
