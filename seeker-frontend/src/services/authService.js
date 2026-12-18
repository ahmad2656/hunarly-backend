import api from "./api";
import { APP_ROLE } from "../utils/constants";

export const registerUser = (name, email, password) =>
  api.post("/auth/register", { name, email, password, role: APP_ROLE });

export const loginUser = (email, password) =>
  api.post("/auth/login", { email, password, role: APP_ROLE });

export const getMe = () => api.get("/auth/me");