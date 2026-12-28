import axios from "axios";
import { getActiveUser, getRefreshToken, removeAccount, saveAccessToken } from "../utils/session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// no interceptors on this one, it is only used to get a new access token
const plain = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// attach the token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing = null; // many requests can fail together, but only one refresh is sent

// the access token lives 15 minutes. When it expires, the refresh token (60 days) gets a new one
// and the failed request is sent again. Only if that also fails the account is logged out.
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const { config, response } = err;
    if (response?.status !== 401 || !config || config._retried || !localStorage.getItem("token")) {
      return Promise.reject(err);
    }
    config._retried = true;
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        refreshing =
          refreshing ||
          plain
            .post("/auth/refresh", { refreshToken })
            .then((r) => r.data.token)
            .finally(() => {
              refreshing = null;
            });
        const token = await refreshing;
        saveAccessToken(token);
        config.headers.Authorization = `Bearer ${token}`;
        return api(config);
      } catch (refreshErr) {
        // offline or the server is waking up: keep the session, just fail this request
        if (refreshErr.response?.status !== 401) return Promise.reject(err);
      }
    }
    const active = getActiveUser();
    if (active) removeAccount(active._id);
    return Promise.reject(err);
  }
);

export default api;
