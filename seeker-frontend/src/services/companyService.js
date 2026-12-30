import api from "./api";

export const getCompanyById = (id) => api.get(`/companies/${id}`);
