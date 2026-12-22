import clsx from "clsx";
import mark from "../../assets/hunarly-mark.svg";

const Logo = ({ showName = false, className }) => (
  <div className={clsx("logo", className)}>
    <img src={mark} alt={showName ? "" : "Hunarly"} className="logo__mark" />
    {showName && <span className="logo__name">Hunarly</span>}
  </div>
);

export default Logo;
