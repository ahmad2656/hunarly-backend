import clsx from "clsx";
import { getInitials } from "../../utils/format";

const CompanyLogo = ({ company, size = "md" }) =>
  company?.logo?.url ? (
    <img
      src={company.logo.url}
      alt=""
      className={clsx("company-logo", `company-logo--${size}`)}
    />
  ) : (
    <span
      className={clsx("company-logo", `company-logo--${size}`)}
      aria-hidden="true"
    >
      {getInitials(company?.name || "?")}
    </span>
  );

export default CompanyLogo;
