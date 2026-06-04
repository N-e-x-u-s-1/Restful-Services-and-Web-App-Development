/**
 * Axios client for FSM API — attaches JWT from sessionStorage on each request.
 * On 401, clears session and redirects to login (except mock dev tokens).
 */
import axios from "axios";
import { setAuthFlash } from "@/lib/auth-flash";
import { clearSession, isMockToken } from "@/lib/auth-session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const token = sessionStorage.getItem("token");
      if (!isMockToken(token)) {
        setAuthFlash({ type: "info", title: "Session ended", message: "Please sign in again to continue." });
        clearSession();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
