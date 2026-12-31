import { Link } from "react-router-dom";

export const NotFoundArt = () => (
  <svg
    className="nf-art"
    viewBox="0 0 320 240"
    role="img"
    aria-label="A magnifying glass searching an empty job card"
  >
    <defs>
      <linearGradient id="nf-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFCD66" />
        <stop offset="1" stopColor="#F4B740" />
      </linearGradient>
      <radialGradient id="nf-glow">
        <stop offset="0" stopColor="#3DDC97" stopOpacity="0.18" />
        <stop offset="1" stopColor="#3DDC97" stopOpacity="0" />
      </radialGradient>
    </defs>

    <circle cx="160" cy="120" r="112" fill="url(#nf-glow)" />
    <ellipse
      className="nf-shadow"
      cx="160"
      cy="216"
      rx="78"
      ry="8"
      fill="#000"
      opacity="0.35"
    />

    <g className="nf-card">
      <rect
        x="88"
        y="52"
        width="144"
        height="150"
        rx="18"
        fill="#1E2843"
        stroke="#2B3654"
        strokeWidth="2"
      />
      <rect
        x="108"
        y="74"
        width="40"
        height="40"
        rx="10"
        fill="#161E36"
        stroke="#2B3654"
        strokeWidth="2"
      />
      <text
        x="128"
        y="102"
        textAnchor="middle"
        fontFamily="Bricolage Grotesque, sans-serif"
        fontWeight="800"
        fontSize="22"
        fill="#9AA3BD"
      >
        ?
      </text>
      <rect x="158" y="80" width="54" height="8" rx="4" fill="#2B3654" />
      <rect x="158" y="96" width="38" height="8" rx="4" fill="#2B3654" />
      <rect x="108" y="130" width="104" height="8" rx="4" fill="#2B3654" />
      <rect x="108" y="146" width="84" height="8" rx="4" fill="#2B3654" />
      <rect
        x="108"
        y="170"
        width="36"
        height="16"
        rx="8"
        fill="none"
        stroke="#FF6B6B"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <rect
        x="150"
        y="170"
        width="44"
        height="16"
        rx="8"
        fill="none"
        stroke="#FF6B6B"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
    </g>

    <g className="nf-lens">
      <circle
        cx="0"
        cy="0"
        r="30"
        fill="rgba(61, 220, 151, 0.12)"
        stroke="url(#nf-gold)"
        strokeWidth="8"
      />
      <path
        d="M21 21 L44 44"
        stroke="url(#nf-gold)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M-15 -11 A18 18 0 0 1 1 -20"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.6"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>

    <circle
      className="nf-spark nf-spark--1"
      cx="62"
      cy="70"
      r="4"
      fill="#3DDC97"
    />
    <circle
      className="nf-spark nf-spark--2"
      cx="258"
      cy="58"
      r="5"
      fill="#F4B740"
    />
    <circle
      className="nf-spark nf-spark--3"
      cx="262"
      cy="172"
      r="3"
      fill="#3DDC97"
    />
  </svg>
);

const NotFoundState = ({ title, text, actionLabel, actionTo }) => (
  <section className="not-found">
    <NotFoundArt />
    <h1 className="not-found__title">{title}</h1>
    {text && <p className="not-found__text">{text}</p>}
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn btn-primary">
        {actionLabel}
      </Link>
    )}
  </section>
);

export default NotFoundState;
