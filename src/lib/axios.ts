import axios from "axios";
import { getAccessToken, getRefreshToken } from "@/lib/auth-storage";
import { useAuthStore } from "@/stores/useAuthStore";

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error?.config;
    if (error?.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const refreshToken =
        typeof window !== "undefined"
          ? getRefreshToken()
          : null;
      if (refreshToken) {
        try {
          const base = process.env.NEXT_PUBLIC_API_URL;
          const r = await axios.post(`${base}/api/v1/auth/refresh`, {
            refreshToken,
          });
          const { accessToken, refreshToken: nextRefresh } = r.data?.data ?? r.data ?? {};
          if (accessToken && typeof window !== "undefined") {
            const { getAuthUser } = await import("@/lib/auth-storage");
            const user = getAuthUser();
            const { setAuthStorage } = await import("@/lib/auth-storage");
            if (user) setAuthStorage(accessToken, user, nextRefresh);
            else localStorage.setItem("my-ecommerce:access-token", accessToken);
            original.headers = original.headers ?? {};
            original.headers.Authorization = `Bearer ${accessToken}`;
            return api(original);
          }
        } catch {
          // refresh thất bại → logout
        }
      }
      if (typeof window !== "undefined") {
        try {
          useAuthStore.getState().clearAuth();
        } catch {
          // no-op
        }
        const path = window.location.pathname;
        if (path !== "/login" && path !== "/register") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
