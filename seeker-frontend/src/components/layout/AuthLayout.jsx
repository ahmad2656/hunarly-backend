import { useRef } from "react";
import Logo from "../common/Logo";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const AuthLayout = ({ title, subtitle, headline, pitch, showcase, children }) => {
  const stageRef = useRef(null);

 
  const handleMove = (event) => {
    if (!stageRef.current || prefersReducedMotion()) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    stageRef.current.style.setProperty("--tilt-x", `${12 - y * 10}deg`);
    stageRef.current.style.setProperty("--tilt-y", `${-16 + x * 14}deg`);
  };

  const handleLeave = () => {
    if (!stageRef.current) return;
    stageRef.current.style.removeProperty("--tilt-x");
    stageRef.current.style.removeProperty("--tilt-y");
  };

  return (
    <div className="auth">
      <section
        ref={stageRef}
        className="auth-stage"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        aria-hidden="true"
      >
        <div className="auth-floor" />
        <Logo showName className="auth-brand" />

        <div className="auth-pitch">
          <h1>{headline}</h1>
          <p>{pitch}</p>
        </div>

        <div className="auth-scene">{showcase}</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form">
          <Logo showName className="auth-brand auth-brand--mobile" />
          <h2>{title}</h2>
          <p>{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
};

export default AuthLayout;