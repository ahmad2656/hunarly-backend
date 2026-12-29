import { Link } from "react-router-dom";
import Logo from "../common/Logo";

const FOOTER_LINKS = [
  { to: "/", label: "For you" },
  { to: "/jobs", label: "Jobs" },
  { to: "/applications", label: "Applications" },
  { to: "/notifications", label: "Notifications" },
  { to: "/profile", label: "Profile" },
];

const PROMISES = [
  "A match score on every job",
  "Skill gaps shown before you apply",
  "5-minute skill challenges",
  "An answer within 21 days",
];

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__brand">
        <Logo showName />
        <p>
          Skill-based job matching for Pakistan. Build your profile once and get
          matched every day.
        </p>
      </div>

      <nav aria-labelledby="footer-explore">
        <h2 id="footer-explore" className="site-footer__heading">
          Explore
        </h2>
        <ul className="site-footer__links">
          {FOOTER_LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link to={to}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div>
        <h2 className="site-footer__heading">Why Hunarly</h2>
        <ul className="site-footer__list">
          {PROMISES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>

    <div className="site-footer__bottom">
      <span>© {new Date().getFullYear()} Hunarly</span>
      <span>Built with the MERN stack by Ahmad Hashmi</span>
    </div>
  </footer>
);

export default Footer;
