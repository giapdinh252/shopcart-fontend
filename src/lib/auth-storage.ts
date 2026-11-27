import type { AuthUser } from "@/app/models/AuthModel";

export const AUTH_STORAGE_KEYS = {
  TOKEN: "my-ecommerce:access-token",
  REFRESH: "my-ecommerce:refresh-token",
  USER: "my-ecommerce:auth-user",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH);
  } catch {
    return null;
  }
}

export function getAuthUser(): AuthUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuthStorage(
  token: string,
  user: AuthUser,
  refreshToken?: string,
): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, token);
    localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(user));
    if (refreshToken)
      localStorage.setItem(AUTH_STORAGE_KEYS.REFRESH, refreshToken);
  } catch {
    // Bỏ qua lỗi quota / private mode — UI vẫn giữ state in-memory via zustand.
  }
}

export function clearAuthStorage(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
    localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH);
    localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
  } catch {
    // no-op
  }
}
