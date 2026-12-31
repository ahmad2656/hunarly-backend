import { Link } from "react-router-dom";
import { NotFoundArt } from "./NotFoundState";

const EmptyState = ({ title, text, actionLabel, actionTo, art = false }) => (
  <div className="empty-state">
    {art && <NotFoundArt />}
    <h2 className="empty-state__title">{title}</h2>
    {text && <p className="empty-state__text">{text}</p>}
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn btn-primary">
        {actionLabel}
      </Link>
    )}
  </div>
);

export default EmptyState;
