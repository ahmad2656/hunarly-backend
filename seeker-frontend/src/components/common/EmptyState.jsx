import { Link } from "react-router-dom";

const EmptyState = ({ title, text, actionLabel, actionTo }) => (
  <div className="empty-state">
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
