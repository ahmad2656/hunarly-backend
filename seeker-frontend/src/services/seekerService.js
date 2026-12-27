import api from "./api";

const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

const toFormData = (field, file) => {
  const formData = new FormData();
  formData.append(field, file);
  return formData;
};

export const getMyProfile = () => api.get("/seeker/profile");

export const saveMyProfile = (data) => api.put("/seeker/profile", data);

export const uploadResume = (file) =>
  api.put("/seeker/resume", toFormData("resume", file), MULTIPART);

export const uploadAvatar = (file) =>
  api.put("/seeker/avatar", toFormData("avatar", file), MULTIPART);
