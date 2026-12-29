import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import clsx from "clsx";
import { FiCheck } from "react-icons/fi";
import Loader from "../components/common/Loader";
import PageHeader from "../components/common/PageHeader";
import TagInput from "../components/profile/TagInput";
import ProfileProgress from "../components/profile/ProfileProgress";
import ResumeUpload from "../components/profile/ResumeUpload";
import AvatarUpload from "../components/profile/AvatarUpload";
import profileIcon from "../assets/icons/profile.webp";
import { useProfile } from "../hooks/useProfile";
import { saveMyProfile } from "../services/seekerService";
import { getErrorMessage } from "../services/api";
import { EDUCATION_LEVELS, JOB_TYPES } from "../utils/constants";
import { formatLabel } from "../utils/format";

const optionalNumber = (schema) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    schema.optional(),
  );

const profileSchema = z.object({
  headline: z.string().trim().max(100, "Headline cannot exceed 100 characters"),
  bio: z.string().trim().max(1000, "Bio cannot exceed 1000 characters"),
  skills: z.array(z.string()).max(50, "You can add up to 50 skills"),
  experienceYears: optionalNumber(
    z
      .number()
      .min(0, "Experience cannot be negative")
      .max(60, "Experience must be 60 years or less"),
  ),
  education: z.string(),
  location: z.string().trim().max(100, "City name is too long"),
  preferredJobTypes: z.array(z.string()),
  preferredLocations: z.array(z.string()),
  expectedSalary: optionalNumber(
    z.number().min(0, "Salary cannot be negative"),
  ),
});

const toFormValues = (profile) => ({
  headline: profile?.headline ?? "",
  bio: profile?.bio ?? "",
  skills: profile?.skills ?? [],
  experienceYears: profile?.experienceYears ?? "",
  education: profile?.education ?? "",
  location: profile?.location ?? "",
  preferredJobTypes: profile?.preferredJobTypes ?? [],
  preferredLocations: profile?.preferredLocations ?? [],
  expectedSalary: profile?.expectedSalary ?? "",
});

const toPayload = ({
  education,
  experienceYears,
  expectedSalary,
  ...rest
}) => ({
  ...rest,
  ...(education && { education }),
  ...(experienceYears !== undefined && { experienceYears }),
  ...(expectedSalary !== undefined && { expectedSalary }),
});

const Profile = () => {
  const { profile, setProfile, loading, progress } = useProfile();
  const hydrated = useRef(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(null),
  });

  useEffect(() => {
    if (!loading && !hydrated.current) {
      reset(toFormValues(profile));
      hydrated.current = true;
    }
  }, [loading, profile, reset]);

  const onSubmit = async (values) => {
    try {
      const res = await saveMyProfile(toPayload(values));
      const saved = res.data.data.profile;
      setProfile(saved);
      reset(toFormValues(saved));
      toast.success(
        <div className="toast-content">
          <strong>Profile saved</strong>
          <span>Your job matches will use these details.</span>
        </div>,
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return <Loader label="Loading your profile" />;
  }

  return (
    <section className="profile">
      <PageHeader
        title="Your profile"
        subtitle="The more you add, the better your job matches get."
        icon={profileIcon}
      />

      <div className="profile__grid">
        <form
          className="profile__form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <section className="profile-card" aria-labelledby="about-title">
            <h2 id="about-title" className="profile-card__title">
              About you
            </h2>

            <div className="profile-field">
              <label htmlFor="headline" className="profile-field__label">
                Headline
              </label>
              <input
                id="headline"
                className={clsx(
                  "profile-field__control",
                  errors.headline && "profile-field__control--error",
                )}
                placeholder="e.g. MERN stack developer"
                {...register("headline")}
              />
              {errors.headline && (
                <p className="field-error">{errors.headline.message}</p>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="bio" className="profile-field__label">
                Bio
              </label>
              <textarea
                id="bio"
                rows={4}
                className={clsx(
                  "profile-field__control",
                  errors.bio && "profile-field__control--error",
                )}
                placeholder="A few lines about your work and the job you want next."
                {...register("bio")}
              />
              {errors.bio && (
                <p className="field-error">{errors.bio.message}</p>
              )}
            </div>
          </section>

          <section className="profile-card" aria-labelledby="skills-title">
            <h2 id="skills-title" className="profile-card__title">
              Skills
            </h2>
            <Controller
              name="skills"
              control={control}
              render={({ field }) => (
                <TagInput
                  id="skills"
                  label="Your skills"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Type a skill and press Enter"
                  hint="Jobs are matched on these skills, so add the ones you use at work."
                  error={errors.skills?.message}
                />
              )}
            />
          </section>

          <section className="profile-card" aria-labelledby="experience-title">
            <h2 id="experience-title" className="profile-card__title">
              Experience and education
            </h2>
            <div className="profile-row">
              <div className="profile-field">
                <label
                  htmlFor="experienceYears"
                  className="profile-field__label"
                >
                  Years of experience
                </label>
                <input
                  id="experienceYears"
                  type="number"
                  min="0"
                  max="60"
                  step="0.5"
                  inputMode="decimal"
                  className={clsx(
                    "profile-field__control",
                    errors.experienceYears && "profile-field__control--error",
                  )}
                  placeholder="e.g. 2"
                  {...register("experienceYears")}
                />
                {errors.experienceYears && (
                  <p className="field-error">
                    {errors.experienceYears.message}
                  </p>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="education" className="profile-field__label">
                  Education
                </label>
                <select
                  id="education"
                  className="profile-field__control"
                  {...register("education")}
                >
                  <option value="">Select your education</option>
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {formatLabel(level)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="profile-card" aria-labelledby="preferences-title">
            <h2 id="preferences-title" className="profile-card__title">
              Job preferences
            </h2>

            <div className="profile-field">
              <span id="job-types-label" className="profile-field__label">
                Job types you want
              </span>
              <Controller
                name="preferredJobTypes"
                control={control}
                render={({ field }) => (
                  <div
                    className="chip-group"
                    role="group"
                    aria-labelledby="job-types-label"
                  >
                    {JOB_TYPES.map((type) => {
                      const active = field.value.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          aria-pressed={active}
                          className={clsx("chip", active && "chip--active")}
                          onClick={() =>
                            field.onChange(
                              active
                                ? field.value.filter((t) => t !== type)
                                : [...field.value, type],
                            )
                          }
                        >
                          {active && <FiCheck />}
                          {formatLabel(type)}
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            </div>

            <div className="profile-row">
              <div className="profile-field">
                <label htmlFor="location" className="profile-field__label">
                  Your city
                </label>
                <input
                  id="location"
                  className={clsx(
                    "profile-field__control",
                    errors.location && "profile-field__control--error",
                  )}
                  placeholder="e.g. Lahore"
                  autoComplete="address-level2"
                  {...register("location")}
                />
                {errors.location && (
                  <p className="field-error">{errors.location.message}</p>
                )}
              </div>

              <div className="profile-field">
                <label
                  htmlFor="expectedSalary"
                  className="profile-field__label"
                >
                  Expected salary (Rs per month)
                </label>
                <input
                  id="expectedSalary"
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  className={clsx(
                    "profile-field__control",
                    errors.expectedSalary && "profile-field__control--error",
                  )}
                  placeholder="e.g. 100000"
                  {...register("expectedSalary")}
                />
                {errors.expectedSalary && (
                  <p className="field-error">{errors.expectedSalary.message}</p>
                )}
              </div>
            </div>

            <Controller
              name="preferredLocations"
              control={control}
              render={({ field }) => (
                <TagInput
                  id="preferredLocations"
                  label="Other cities you would work in"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="e.g. Islamabad"
                />
              )}
            />
          </section>

          <div className="profile__actions">
            <p
              className={clsx(
                "profile__status",
                isDirty && "profile__status--dirty",
              )}
            >
              {isDirty ? "You have unsaved changes" : "All changes saved"}
            </p>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !isDirty}
            >
              {isSubmitting ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>

        <aside className="profile__aside">
          <AvatarUpload />
          <ProfileProgress
            percent={progress.percent}
            missing={progress.missing}
          />
          <ResumeUpload />
        </aside>
      </div>
    </section>
  );
};

export default Profile;
