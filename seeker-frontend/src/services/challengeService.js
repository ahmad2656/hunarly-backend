import api from "./api";

export const startChallenge = (jobId) => api.post(`/challenges/${jobId}/start`);

export const submitChallenge = (jobId, answers) =>
  api.post(`/challenges/${jobId}/submit`, { answers });
