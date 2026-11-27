"use client";

import { useAuthModalStore } from "@/stores/useAuthModalStore";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

export default function AuthModal() {
  const { isOpen, closeModal, view, setView } = useAuthModalStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-black text-xl cursor-pointer"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold text-center mb-2">
          {view === "login" ? "Chào mừng bạn quay lại!" : "Tạo tài khoản mới"}
        </h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Mua sắm nhanh chóng và quản lý đơn hàng dễ dàng hơn
        </p>

        {view === "login" ? (
          <LoginForm
            onSuccess={closeModal}
            onSwitchToRegister={() => setView("register")}
          />
        ) : (
          <RegisterForm
            onSuccess={closeModal}
            onSwitchToLogin={() => setView("login")}
          />
        )}
      </div>
    </div>
  );
}
