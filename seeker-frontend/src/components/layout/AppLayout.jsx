import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ProfileProvider } from "../../context/ProfileContext";
import { useProfile } from "../../hooks/useProfile";

const Shell = () => {
  const { profile, progress } = useProfile();

  return (
    <div className="app-shell">
      <Navbar
        profileProgress={progress.percent}
        avatarUrl={profile?.avatar?.url}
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
    <Shell />
  </ProfileProvider>
);

export default AppLayout;
