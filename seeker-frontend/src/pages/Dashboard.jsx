import PageHeader from "../components/common/PageHeader";
import forYouIcon from "../assets/icons/for-you.webp";
import { useAuth } from "../hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <section>
      <PageHeader
        title="Jobs picked for you"
        subtitle={`Hi ${firstName}, these jobs match your skills, location and preferred job type.`}
        icon={forYouIcon}
      />
    </section>
  );
};

export default Dashboard;
