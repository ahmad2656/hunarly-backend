const MatchShowcase = () => (
  <>
    <div className="auth-float auth-float--reply">
      Employer replies in <b>2 days</b>
    </div>

    <div className="match-card">
      <div className="match-card__top">
        <div>
          <h3>MERN Stack Developer</h3>
          <small>Systems Ltd, Lahore</small>
        </div>
        <div className="match-ring" style={{ "--progress": 82 }}>
          <b>82%</b>
        </div>
      </div>
      <div className="match-card__chips">
        <span className="skill-chip skill-chip--have">React</span>
        <span className="skill-chip skill-chip--have">Node.js</span>
        <span className="skill-chip skill-chip--have">MongoDB</span>
        <span className="skill-chip skill-chip--missing">Docker</span>
      </div>
      <p className="match-card__tip">
        Add <strong>Docker</strong> to reach a 94% match
      </p>
    </div>

    <div className="auth-float auth-float--challenge">
      Skill challenge: <b>5 questions</b>
    </div>
  </>
);

export default MatchShowcase;
