import { create } from "zustand";
import type { AuthUser } from "@/app/models/AuthModel";
import {
  isAuthUser,
  migrateLegacySession,
  readSession,
  writeSession,
} from "@/lib/auth-storage";
import type { AuthSession } from "@/lib/auth-storage";
import { withSessionLock } from "@/lib/session-lock";
import { createSessionId } from "@/lib/session-id";

export interface LoginAttempt {
  attempt: number;
  persistedId: string | null;
  storageAvailable: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  sessionId: string | null;
  isHydrated: boolean;
  isPersistent: boolean;
  isTransitioning: boolean;
  loginAttempt: number;
  beginLogin: () => LoginAttempt;
  hydrate: () => Promise<void>;
  syncFromStorage: () => void;
  setAuth: (
    token: string,
    user: AuthUser,
    refreshToken?: string,
    expected?: LoginAttempt,
  ) => Promise<void>;
  clearAuth: (
    expectedId?: string,
  ) => Promise<{ cleared: boolean; refreshToken: string | null }>;
  updateUser: (expectedId: string, user: Partial<AuthUser>) => Promise<void>;
  commitRefresh: (
    expectedId: string,
    access: string,
    refresh: string,
  ) => boolean;
}

const empty = {
  user: null,
  accessToken: null,
  refreshToken: null,
  sessionId: null,
};
function fields(session: AuthSession | null) {
  return session
    ? {
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        sessionId: session.id,
      }
    : empty;
}

let revision = 0;
let hydration: Promise<void> | null = null;
// A logout waiting for the lock must revoke a rotation even if storage rejected it.
const unpersistedRotations = new Map<string, string>();

export const useAuthStore = create<AuthState>()((set, get) => ({
  ...empty,
  isHydrated: false,
  isPersistent: false,
  isTransitioning: false,
  loginAttempt: 0,
  beginLogin: () => {
    const attempt = get().loginAttempt + 1;
    set({ loginAttempt: attempt });
    const stored = readSession();
    return {
      attempt,
      persistedId: stored.session?.id ?? null,
      storageAvailable: stored.available,
    };
  },
  hydrate: async () => {
    if (get().isHydrated || typeof window === "undefined") return;
    if (!hydration)
      hydration = withSessionLock(() => {
        migrateLegacySession();
        const stored = readSession();
        set({
          ...fields(stored.session),
          isHydrated: true,
          isPersistent: stored.available,
        });
      }).finally(() => {
        hydration = null;
      });
    await hydration;
  },
  syncFromStorage: () => {
    if (get().isTransitioning) return;
    const stored = readSession();
    if (!stored.available) {
      set({ isPersistent: false, isHydrated: true });
      return;
    }
    if ((stored.session?.id ?? null) !== get().sessionId)
      unpersistedRotations.clear();
    set({
      ...fields(stored.session),
      isPersistent: stored.available,
      isHydrated: true,
      loginAttempt:
        get().loginAttempt +
        ((stored.session?.id ?? null) !== get().sessionId ? 1 : 0),
    });
  },
  setAuth: async (token, user, refreshToken, expected) => {
    if (!token || !isAuthUser(user))
      throw new Error("Phản hồi đăng nhập không hợp lệ");
    if (expected && expected.attempt !== get().loginAttempt)
      throw new Error("Yêu cầu đăng nhập đã thay đổi");
    const current = ++revision;
    set({ isTransitioning: true, isHydrated: true });
    try {
      await withSessionLock(() => {
        if (current !== revision)
          throw new Error("Yêu cầu đăng nhập đã thay đổi");
        const persisted = readSession();
        if (
          expected &&
          (expected.attempt !== get().loginAttempt ||
            (persisted.available &&
              (expected.storageAvailable
                ? (persisted.session?.id ?? null) !== expected.persistedId
                : !!persisted.session)))
        ) {
          const stored = readSession();
          set({
            ...fields(stored.session),
            isPersistent: stored.available,
            isTransitioning: false,
          });
          throw new Error("Phiên đăng nhập đã thay đổi");
        }
        const session: AuthSession = {
          version: 1,
          id: createSessionId(),
          accessToken: token,
          refreshToken: refreshToken || null,
          user,
        };
        // Unreadable storage cannot safely be overwritten, even if writes succeed.
        const saved = persisted.available && writeSession(session);
        if (!saved && persisted.available) writeSession(null);
        unpersistedRotations.clear();
        set({
          ...fields(session),
          isPersistent: saved,
          isTransitioning: false,
        });
      });
    } finally {
      if (current === revision) set({ isTransitioning: false });
    }
  },
  clearAuth: async (expectedId) => {
    const snapshot = get();
    if (
      expectedId &&
      (snapshot.sessionId !== expectedId || snapshot.isTransitioning)
    )
      return { cleared: false, refreshToken: null };
    const current = ++revision;
    const oldId = snapshot.sessionId;
    set({
      ...empty,
      isTransitioning: true,
      loginAttempt: snapshot.loginAttempt + 1,
    });
    let result = { cleared: false, refreshToken: null as string | null };
    try {
      await withSessionLock(() => {
        if (current !== revision) return;
        const stored = readSession();
        const rotated = oldId ? unpersistedRotations.get(oldId) : undefined;
        const localRefresh = rotated ?? snapshot.refreshToken;
        if (oldId) unpersistedRotations.delete(oldId);
        if (!stored.available) {
          result = { cleared: true, refreshToken: localRefresh };
          set({ isPersistent: false });
          return;
        }
        // A newer login in another tab must survive an old logout or refresh error.
        if (stored.session && stored.session.id !== oldId) {
          if (snapshot.isPersistent) {
            set({
              ...fields(stored.session),
              isPersistent: stored.available,
              isTransitioning: false,
            });
          } else {
            // A memory-only login never owns another tab's persisted session.
            result = { cleared: true, refreshToken: localRefresh };
            set({ isPersistent: false });
          }
          return;
        }
        result = {
          cleared: true,
          refreshToken:
            rotated ??
            (snapshot.isPersistent
              ? (stored.session?.refreshToken ?? localRefresh)
              : localRefresh),
        };
        set({ isPersistent: writeSession(null) });
      });
    } finally {
      if (current === revision) set({ isTransitioning: false });
    }
    return result;
  },
  updateUser: async (expectedId, changes) => {
    await withSessionLock(() => {
      const state = get();
      if (
        state.sessionId !== expectedId ||
        !state.user ||
        state.isTransitioning
      )
        return;
      const stored = readSession();
      if (
        state.isPersistent &&
        stored.available &&
        stored.session?.id !== expectedId
      ) {
        get().syncFromStorage();
        return;
      }
      const defined = Object.fromEntries(
        Object.entries(changes).filter(([, value]) => value !== undefined),
      );
      if (!state.isPersistent || !stored.available) {
        set({
          user: { ...state.user, ...defined, id: state.user.id },
          isPersistent: false,
        });
        return;
      }
      const user = {
        ...(stored.session?.user ?? state.user),
        ...defined,
        id: state.user.id,
      };
      const session: AuthSession = {
        version: 1,
        id: expectedId,
        accessToken: stored.session?.accessToken ?? state.accessToken!,
        refreshToken: stored.session?.refreshToken ?? state.refreshToken,
        user,
      };
      set({ ...fields(session), isPersistent: writeSession(session) });
    });
  },
  // Called only while holding SESSION_LOCK. Persist rotation even if local logout
  // is waiting for the lock, so logout can revoke the newest refresh token.
  commitRefresh: (expectedId, access, refresh) => {
    const stored = readSession();
    if (!stored.session || stored.session.id !== expectedId) return false;
    const session = {
      ...stored.session,
      accessToken: access,
      refreshToken: refresh,
    };
    const active = get().sessionId === expectedId && !get().isTransitioning;
    const saved = writeSession(session);
    if (saved) unpersistedRotations.delete(expectedId);
    else {
      unpersistedRotations.set(expectedId, refresh);
      // Under SESSION_LOCK the matching record still belongs to this rotation.
      // Leave its identity for a waiting login/logout to inspect, but remove it
      // for an active memory-only session so no tab reuses the consumed token.
      if (active) writeSession(null);
    }
    if (active) set({ ...fields(session), isPersistent: saved });
    return active;
  },
}));

export const selectIsAuthenticated = (state: AuthState) =>
  !!state.accessToken && !!state.user;
