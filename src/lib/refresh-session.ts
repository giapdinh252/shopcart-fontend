import axios from "axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { readSession } from "@/lib/auth-storage";
import {
  hasSessionLock,
  withSessionLock,
  SessionLockUnavailableError,
} from "@/lib/session-lock";
import { useAuthStore } from "@/stores/useAuthStore";

export const authTransport = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export class SessionChangedError extends Error {
  constructor() {
    super("Phiên đăng nhập đã thay đổi");
    this.name = "SessionChangedError";
  }
}

export interface RequestSession {
  id: string;
  accessToken: string;
}
const flights = new Map<string, Promise<string>>();

export async function refreshSession(
  snapshot: RequestSession,
): Promise<string> {
  const active = useAuthStore.getState();
  if (active.sessionId !== snapshot.id || active.isTransitioning)
    throw new SessionChangedError();
  if (active.accessToken && active.accessToken !== snapshot.accessToken)
    return active.accessToken;
  const existing = flights.get(snapshot.id);
  if (existing) return existing;
  const flight = (async () => {
    if (!hasSessionLock() || !active.isPersistent || !active.refreshToken) {
      await useAuthStore.getState().clearAuth(snapshot.id);
      throw new SessionChangedError();
    }
    try {
      return await withSessionLock(async () => {
        const current = useAuthStore.getState();
        if (current.sessionId !== snapshot.id || current.isTransitioning)
          throw new SessionChangedError();
        const stored = readSession().session;
        if (!stored || stored.id !== snapshot.id) {
          current.syncFromStorage();
          throw new SessionChangedError();
        }
        if (stored.accessToken !== snapshot.accessToken) {
          current.syncFromStorage();
          return stored.accessToken;
        }
        const response = await authTransport.post(API_ENDPOINTS.AUTH.REFRESH, {
          refreshToken: stored.refreshToken,
        });
        const raw: unknown = response.data;
        const body =
          typeof raw === "object" && raw !== null && "data" in raw
            ? raw.data
            : raw;
        if (
          typeof body !== "object" ||
          body === null ||
          !("accessToken" in body) ||
          !("refreshToken" in body) ||
          typeof body.accessToken !== "string" ||
          !body.accessToken ||
          typeof body.refreshToken !== "string" ||
          !body.refreshToken
        ) {
          throw new Error("Phản hồi refresh không hợp lệ");
        }
        if (
          !useAuthStore
            .getState()
            .commitRefresh(snapshot.id, body.accessToken, body.refreshToken)
        ) {
          throw new SessionChangedError();
        }
        return body.accessToken;
      }, true);
    } catch (error: unknown) {
      if (
        error instanceof SessionLockUnavailableError ||
        (axios.isAxiosError(error) && error.response?.status === 401)
      ) {
        await useAuthStore.getState().clearAuth(snapshot.id);
      }
      throw error;
    }
  })();
  flights.set(snapshot.id, flight);
  try {
    return await flight;
  } finally {
    if (flights.get(snapshot.id) === flight) flights.delete(snapshot.id);
  }
}

export async function logoutSession(): Promise<void> {
  const { refreshToken } = await useAuthStore.getState().clearAuth();
  if (refreshToken) {
    // Local logout always completes; a failed server revocation is not retried as refresh.
    try {
      await authTransport.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
    } catch {
      /* local session is cleared */
    }
  }
}
