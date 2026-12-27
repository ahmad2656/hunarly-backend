import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiCamera } from "react-icons/fi";
import { uploadAvatar } from "../../services/seekerService";
import { getErrorMessage } from "../../services/api";
import { useProfile } from "../../hooks/useProfile";
import { useAuth } from "../../hooks/useAuth";

const MAX_SIZE_MB = 1;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const AvatarUpload = () => {
  const { profile, setProfile } = useProfile();
  const { user } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const avatarUrl = profile?.avatar?.url;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Photo must be under ${MAX_SIZE_MB} MB.`);
      return;
    }

    setUploading(true);
    try {
      const res = await uploadAvatar(file);
      setProfile((prev) => ({ ...prev, avatar: res.data.data.avatar }));
      toast.success("Photo updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section
      className="profile-card avatar-card"
      aria-labelledby="avatar-title"
    >
      <div className="avatar-card__preview">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Your profile"
            className="avatar-card__img"
          />
        ) : (
          <span className="avatar-card__initials">
            {getInitials(user?.name)}
          </span>
        )}
      </div>

      <div className="avatar-card__body">
        <h2 id="avatar-title" className="profile-card__title">
          Profile photo
        </h2>

        {!profile ? (
          <p className="profile-card__note">
            Save your profile first, then add a photo.
          </p>
        ) : (
          <>
            <p className="profile-card__note">
              A clear photo of your face helps employers remember you.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="resume-card__input"
              onChange={handleFile}
              aria-label="Choose profile photo"
            />
            <button
              type="button"
              className="btn btn-ghost avatar-card__btn"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              <FiCamera />
              {uploading
                ? "Uploading…"
                : avatarUrl
                  ? "Change photo"
                  : "Upload photo"}
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default AvatarUpload;
