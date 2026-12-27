const ProfileProgress = ({ percent, missing }) => (
  <section
    className="profile-card progress-card"
    aria-labelledby="progress-title"
  >
    <div
      className="progress-ring"
      style={{ "--progress": percent }}
      role="img"
      aria-label={`Profile ${percent}% complete`}
    >
      <span className="progress-ring__value">{percent}%</span>
    </div>
    <div>
      <h2 id="progress-title" className="profile-card__title">
        {percent === 100 ? "Profile complete" : "Profile strength"}
      </h2>
      {missing.length > 0 ? (
        <ul className="progress-card__list">
          {missing.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="profile-card__note">
          You will now get the most accurate matches.
        </p>
      )}
    </div>
  </section>
);

export default ProfileProgress;
