import api from "./api";

export const applyToJob = (jobId, coverNote) =>
  api.post(`/applications/jobs/${jobId}`, coverNote ? { coverNote } : {});

export const getMyApplications = () => api.get("/applications/mine");
