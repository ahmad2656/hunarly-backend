import PageHeader from "../components/common/PageHeader";
import notificationsIcon from "../assets/icons/notifications.webp";

const Notifications = () => (
  <section>
    <PageHeader
      title="Notifications"
      subtitle="New job matches, application updates and reminders."
      icon={notificationsIcon}
    />
  </section>
);

export default Notifications;
