import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ProfileProvider } from "../../context/ProfileContext";
import { NotificationProvider } from "../../context/NotificationContext";
import { useProfile } from "../../hooks/useProfile";
import { useNotifications } from "../../hooks/useNotifications";

const Shell = () => {
  const { profile, progress } = useProfile();
  const { unreadCount } = useNotifications();

  return (
    <div className="app-shell">
      <Navbar
        profileProgress={progress.percent}
        avatarUrl={profile?.avatar?.url}
        unreadCount={unreadCount}
      />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const AppLayout = () => (
  <ProfileProvider>
    <NotificationProvider>
      <Shell />
    </NotificationProvider>
  </ProfileProvider>
);

export default AppLayout;
