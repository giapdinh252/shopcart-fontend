import type { AuthUser } from "@/app/models/AuthModel";
import { createSessionId } from "@/lib/session-id";

export const SESSION_STORAGE_KEY = "my-ecommerce:session";
const LEGACY_KEYS = [
  "my-ecommerce:access-token",
  "my-ecommerce:refresh-token",
  "my-ecommerce:auth-user",
  "my-ecommerce:auth-store",
] as const;

export interface AuthSession {
  version: 1;
  id: string;
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isAuthUser(value: unknown): value is AuthUser {
  return (
    record(value) &&
    ["id", "email", "fullName", "role"].every(
      (key) =>
        typeof value[key] === "string" &&
        (key === "fullName" || value[key] !== ""),
    ) &&
    ["avatarUrl", "phoneNumber"].every(
      (key) =>
        value[key] === undefined ||
        value[key] === null ||
        typeof value[key] === "string",
    )
  );
}

function credentials(
  value: unknown,
): value is Omit<AuthSession, "version" | "id"> {
  return (
    record(value) &&
    typeof value.accessToken === "string" &&
    value.accessToken.length > 0 &&
    (value.refreshToken === null ||
      (typeof value.refreshToken === "string" &&
        value.refreshToken.length > 0)) &&
    isAuthUser(value.user)
  );
}

export function readSession(): {
  session: AuthSession | null;
  available: boolean;
} {
  if (typeof window === "undefined") return { session: null, available: false };
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return { session: null, available: false };
  }
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    const session =
      record(parsed) &&
      parsed.version === 1 &&
      typeof parsed.id === "string" &&
      parsed.id.length > 0 &&
      credentials(parsed)
        ? (parsed as unknown as AuthSession)
        : null;
    return { session, available: true };
  } catch {
    return { session: null, available: true };
  }
}

export function writeSession(session: AuthSession | null): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (session)
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

// Only used at bootstrap, before requests. Conflicting legacy copies cannot be trusted.
export function migrateLegacySession(): void {
  if (typeof window === "undefined") return;
  try {
    if (!window.localStorage.getItem(SESSION_STORAGE_KEY)) {
      const persisted: unknown = JSON.parse(
        window.localStorage.getItem(LEGACY_KEYS[3]) ?? "null",
      );
      const state =
        record(persisted) && record(persisted.state) ? persisted.state : null;
      const token = window.localStorage.getItem(LEGACY_KEYS[0]);
      const user: unknown = JSON.parse(
        window.localStorage.getItem(LEGACY_KEYS[2]) ?? "null",
      );
      const split = token
        ? {
            accessToken: token,
            refreshToken: window.localStorage.getItem(LEGACY_KEYS[1]),
            user,
          }
        : null;
      const old = state
        ? { ...state, refreshToken: state.refreshToken ?? null }
        : null;
      const validOld = credentials(old);
      const validSplit = credentials(split);
      const agree =
        !old ||
        !split ||
        (validOld &&
          validSplit &&
          old.accessToken === split.accessToken &&
          old.refreshToken === split.refreshToken &&
          old.user.id === split.user.id);
      const chosen = agree
        ? validSplit
          ? split
          : validOld
            ? old
            : null
        : null;
      if (chosen)
        writeSession({ ...chosen, version: 1, id: createSessionId() });
    }
    for (const key of LEGACY_KEYS) window.localStorage.removeItem(key);
  } catch {
    // Malformed/unavailable storage never restores partial credentials.
    for (const key of LEGACY_KEYS) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* storage denied */
      }
    }
  }
}
