import { NavLink, useNavigate } from "react-router-dom";
import {
  FiBell,
  FiBriefcase,
  FiCheckSquare,
  FiHome,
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

const Navbar = ({ unreadCount = 0, profileProgress = 0, avatarUrl }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="topbar">
      <nav className="dock" aria-label="Main">
        <Logo className="dock__logo" />

        {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="dock__item">
            <Icon className="dock__icon" aria-hidden="true" />
            <span className="dock__label">{label}</span>
          </NavLink>
        ))}

        <span className="dock__sep" aria-hidden="true" />

        <NavLink
          to="/notifications"
          className="dock__item dock__item--icon"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          <FiBell className="dock__icon" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="dock__badge">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </NavLink>

        <button
          type="button"
          className="dock__item dock__item--icon"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <FiLogOut className="dock__icon" aria-hidden="true" />
        </button>

        <NavLink
          to="/profile"
          className="dock__avatar"
          style={{ "--progress": profileProgress }}
          aria-label={`Your profile, ${profileProgress}% complete`}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="dock__avatar-img" />
          ) : (
            <span className="dock__initials">{getInitials(user?.name)}</span>
          )}
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
