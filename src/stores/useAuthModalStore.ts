import { create } from "zustand";

type AuthView = "login" | "register" | "forgot-password";

interface AuthModalStore {
  isOpen: boolean;
  view: AuthView;
  returnFocus: HTMLElement | null;
  openModal: (view?: AuthView) => void;
  closeModal: () => void;
  setView: (view: AuthView) => void;
}

export const useAuthModalStore = create<AuthModalStore>((set, get) => ({
  isOpen: false,
  view: "login",
  returnFocus: null,
  openModal: (view = "login") => set({ isOpen: true, view,
    returnFocus: get().isOpen ? get().returnFocus : typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null,
  }),
  closeModal: () => set({ isOpen: false, view: 'login' }),
  setView: (view) => set({ view }),
}));
