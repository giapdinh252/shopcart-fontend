import { useAuthStore } from "@/stores/useAuthStore";
import { SessionChangedError } from "@/lib/refresh-session";

export type PrivateKey = readonly ["private", string, string];

export function privateKey(
  sessionId: string | null,
  url: string,
): PrivateKey | null {
  return sessionId ? ["private", sessionId, url] : null;
}

export function assertSession(sessionId: string | null): void {
  const state = useAuthStore.getState();
  if (!sessionId || state.sessionId !== sessionId || state.isTransitioning)
    throw new SessionChangedError();
}

export function sessionConfig(sessionId: string | null): {
  sessionScope: string;
  headers: Record<string, string>;
} {
  assertSession(sessionId);
  return { sessionScope: sessionId!, headers: {} };
}
