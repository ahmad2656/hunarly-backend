import api from "./api";

export const getRecommendedJobs = () => api.get("/jobs/recommended");

export const getJobs = (params) => api.get("/jobs", { params });

export const getJobById = (id) => api.get(`/jobs/${id}`);

export const getJobMatch = (id) => api.get(`/jobs/${id}/match`);

export const getSimilarJobs = (id) => api.get(`/jobs/${id}/similar`);

export const getJobStats = () => api.get("/jobs/stats");
