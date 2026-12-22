import { useAuth } from "../hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];

  return (
    <section className="page-head">
      <h1>Jobs picked for you</h1>
      <p>
        Hi {firstName}, these jobs match your skills, location and preferred job
        type.
      </p>
    </section>
  );
};

export default Dashboard;
