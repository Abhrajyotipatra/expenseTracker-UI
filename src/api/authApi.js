import api from "./axios";

export const registerUser = (data) => api.post("/auth/register", data);

export const loginUser = (data) => api.post("/auth/login", data);

export const logoutApi = (refreshToken) => api.post("/auth/logout", { refreshToken });
