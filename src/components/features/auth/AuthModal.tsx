"use client";

import { Dialog } from "@/components/common/Dialog";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";

export default function AuthModal() {
  const { isOpen, closeModal, view, setView, returnFocus } =
    useAuthModalStore();
  if (!isOpen) return null;
  const title =
    view === "login"
      ? "Chào mừng bạn quay lại!"
      : view === "register"
        ? "Tạo tài khoản mới"
        : "Khôi phục mật khẩu";
  return (
    <Dialog labelledBy="auth-modal-title" onClose={closeModal} returnFocus={returnFocus} focusKey={view}
      overlayClass="items-center justify-center p-4 backdrop:backdrop-blur-sm"
      panelClass="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-card bg-surface p-6 shadow-xl sm:p-8">
      <button
        type="button"
        aria-label="Đóng hộp thoại"
        onClick={closeModal}
        className="absolute top-3 right-3 text-ink-muted hover:text-ink text-xl cursor-pointer p-1"
      >
        ✕
      </button>
      <h2
        id="auth-modal-title"
        className="text-2xl font-bold text-center mb-6 pr-4"
      >
        {title}
      </h2>
      {view === "login" && (
        <LoginForm
          onSuccess={closeModal}
          onSwitchToRegister={() => setView("register")}
        />
      )}
      {view === "register" && (
        <RegisterForm
          onSuccess={closeModal}
          onSwitchToLogin={() => setView("login")}
        />
      )}
      {view === "forgot-password" && (
        <ForgotPasswordForm onBackToLogin={() => setView("login")} />
      )}
    </Dialog>
  );
}
