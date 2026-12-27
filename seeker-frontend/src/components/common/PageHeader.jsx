const PageHeader = ({ title, subtitle, icon }) => (
  <header className="page-head page-head--icon">
    <div className="page-head__text">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {icon && (
      <img
        src={icon}
        alt=""
        className="page-head__icon"
        width="150"
        height="150"
      />
    )}
  </header>
);

export default PageHeader;
