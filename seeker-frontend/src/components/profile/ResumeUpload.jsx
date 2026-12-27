import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiExternalLink, FiFileText, FiUploadCloud } from "react-icons/fi";
import { uploadResume } from "../../services/seekerService";
import { getErrorMessage } from "../../services/api";
import { useProfile } from "../../hooks/useProfile";

const MAX_SIZE_MB = 2;

const ResumeUpload = () => {
  const { profile, setProfile } = useProfile();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const resume = profile?.resume;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Resume must be under ${MAX_SIZE_MB} MB.`);
      return;
    }

    setUploading(true);
    try {
      const res = await uploadResume(file);
      setProfile((prev) => ({ ...prev, resume: res.data.data.resume }));
      toast.success("Resume uploaded");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section
      className="profile-card resume-card"
      aria-labelledby="resume-title"
    >
      <h2 id="resume-title" className="profile-card__title">
        Resume
      </h2>

      {!profile ? (
        <p className="profile-card__note">
          Save your profile first, then upload your resume.
        </p>
      ) : (
        <>
          {resume?.url ? (
            <div className="resume-card__file">
              <span className="resume-card__icon">
                <FiFileText />
              </span>
              <div>
                <p className="resume-card__name">Resume uploaded</p>
                <a
                  href={resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="resume-card__link"
                >
                  View PDF <FiExternalLink />
                </a>
              </div>
            </div>
          ) : (
            <p className="profile-card__note">
              Upload a PDF so employers can see your full experience.
            </p>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="resume-card__input"
            onChange={handleFile}
            aria-label="Choose resume PDF"
          />
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            <FiUploadCloud />
            {uploading
              ? "Uploading…"
              : resume?.url
                ? "Replace resume"
                : "Upload resume"}
          </button>
          <p className="tag-field__hint">PDF only, up to {MAX_SIZE_MB} MB.</p>
        </>
      )}
    </section>
  );
};

export default ResumeUpload;
