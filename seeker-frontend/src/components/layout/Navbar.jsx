import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiBriefcase,
  FiCheckSquare,
  FiBell,
  FiLogOut,
} from "react-icons/fi";
import Logo from "../common/Logo";
import { useAuth } from "../../hooks/useAuth";

const NAV_LINKS = [
  { to: "/", label: "For you", icon: FiHome, end: true },
  { to: "/jobs", label: "Jobs", icon: FiBriefcase },
  { to: "/applications", label: "Applications", icon: FiCheckSquare },
];

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const Navbar = ({ unreadCount = 0, profileProgress = 0 }) => {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <nav className="dock" aria-label="Main">
        <Logo className="dock__logo" />

        {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="dock__item">
            <Icon aria-hidden="true" />
            <span className="dock__label">{label}</span>
          </NavLink>
        ))}

        <div className="dock__sep" aria-hidden="true" />

        <NavLink
          to="/notifications"
          className="dock__icon"
          aria-label={
            unreadCount
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          <FiBell aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="dock__badge">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </NavLink>

        <button
          type="button"
          className="dock__icon"
          onClick={logout}
          aria-label="Log out"
        >
          <FiLogOut aria-hidden="true" />
        </button>

        <NavLink
          to="/profile"
          className="dock__avatar"
          style={{ "--progress": profileProgress }}
          aria-label={`Profile, ${profileProgress}% complete`}
        >
          <span>{getInitials(user?.name)}</span>
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
