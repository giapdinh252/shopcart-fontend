import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/app/models/AuthModel";
import { clearAuthStorage, setAuthStorage } from "@/lib/auth-storage";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  setAuth: (token: string, user: AuthUser, refreshToken?: string) => void;
  clearAuth: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isHydrated: false,
      setAuth: (token, user, refreshToken) => {
        // Ghi qua auth-storage để axios interceptor (ngoài React) đọc được,
        // đồng thời zustand persist vẫn lưu để F5 không mất session.
        // Sau này đổi sang cookie chỉ cần đổi ruột auth-storage, không sửa store.
        setAuthStorage(token, user, refreshToken);
        set({ accessToken: token, user, refreshToken: refreshToken ?? null });
      },
      clearAuth: () => {
        clearAuthStorage();
        set({ accessToken: null, user: null, refreshToken: null });
      },
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: "my-ecommerce:auth-store",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

export const selectIsAuthenticated = (s: AuthState) =>
  !!s.accessToken && !!s.user;
