import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { refreshSession, SessionChangedError } from "@/lib/refresh-session";
import type { RequestSession } from "@/lib/refresh-session";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { readSession } from "@/lib/auth-storage";

interface SessionRequest extends InternalAxiosRequestConfig {
  _session?: RequestSession;
  _sessionCaptured?: boolean;
  _retry?: boolean;
  sessionScope?: string;
}

const noRefresh = new Set<string>([
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.SEND_OTP,
  API_ENDPOINTS.AUTH.VERIFY_OTP,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
  API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP,
  API_ENDPOINTS.AUTH.RESET_REVOKE_OTHERS,
  API_ENDPOINTS.AUTH.GOOGLE_EXCHANGE,
  API_ENDPOINTS.AUTH.GOOGLE_LINK,
]);

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config: SessionRequest) => {
  await useAuthStore.getState().hydrate();
  if (useAuthStore.getState().isPersistent)
    useAuthStore.getState().syncFromStorage();
  const state = useAuthStore.getState();
  if (config.sessionScope && state.isTransitioning)
    throw new SessionChangedError();
  if (config.sessionScope && config.sessionScope !== state.sessionId)
    throw new SessionChangedError();
  if (config._sessionCaptured && config._session?.id !== state.sessionId)
    throw new SessionChangedError();
  if (!config._sessionCaptured) {
    config._sessionCaptured = true;
    if (state.sessionId && state.accessToken)
      config._session = { id: state.sessionId, accessToken: state.accessToken };
  }
  config.headers.delete("Authorization");
  if (config._session && state.accessToken)
    config.headers.set("Authorization", `Bearer ${state.accessToken}`);
  return config;
});

api.interceptors.response.use(
  (response) => {
    const snapshot = (response.config as SessionRequest)._session;
    if (snapshot && useAuthStore.getState().isPersistent) {
      const stored = readSession();
      if (stored.available && stored.session?.id !== snapshot.id) {
        useAuthStore.getState().syncFromStorage();
        throw new SessionChangedError();
      }
    }
    if (snapshot && snapshot.id !== useAuthStore.getState().sessionId)
      throw new SessionChangedError();
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const original = error.config as SessionRequest | undefined;
    if (
      original?._session &&
      original._session.id !== useAuthStore.getState().sessionId
    )
      throw new SessionChangedError();
    const path = original?.url?.split("?")[0];
    if (
      error.response?.status !== 401 ||
      !original ||
      !original._session ||
      original._retry ||
      noRefresh.has(path ?? "")
    )
      throw error;
    original._retry = true;
    await refreshSession(original._session);
    if (useAuthStore.getState().sessionId !== original._session.id)
      throw new SessionChangedError();
    return api(original);
  },
);

export default api;
