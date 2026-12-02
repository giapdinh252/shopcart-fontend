"use client";

import { useAuthMutations } from "@/hooks/useAuth";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { beginGoogleSignIn } from "@/lib/google-auth";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { useAuthStore } from "@/stores/useAuthStore";

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null) {
    const err = error as {
      response?: { data?: { message?: string | string[] } };
      message?: string;
    };
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg) return msg;
  }
  return fallback;
}

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
}

export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const { login } = useAuthMutations();
  const router = useRouter();
  const openModal = useAuthModalStore((state) => state.openModal);
  const isLoading = login.isMutating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const submittedView = useAuthModalStore.getState();
    let obsolete = false;
    const unsubscribe = useAuthModalStore.subscribe((state) => {
      if (
        !obsolete &&
        (state.isOpen !== submittedView.isOpen ||
          state.view !== submittedView.view)
      ) {
        obsolete = true;
        // Supersede the old login before it can replace session/cache state.
        useAuthStore.getState().beginLogin();
      }
    });

    try {
      // useAuthMutations.onSuccess đã tự setAuth(token, user) vào
      // localStorage (qua auth-storage) + zustand.
      await login.trigger({ email: email.trim().toLowerCase(), password });
      unsubscribe();
      if (obsolete) return;
      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      if (!obsolete)
        setError(getErrorMessage(err, "Email hoặc mật khẩu không chính xác."));
    } finally {
      unsubscribe();
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await beginGoogleSignIn();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Không thể mở đăng nhập Google.",
      );
      setGoogleLoading(false);
    }
  };

  return (
    <div className="w-full">
      {error && (
        <p className="mb-4 px-4 py-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading || isLoading}
        className="w-full flex items-center justify-center gap-3 py-2.5 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition mb-4 cursor-pointer"
      >
        <FcGoogle size={22} />
        <span>Tiếp tục với Google</span>
      </button>

      <div className="flex items-center my-4">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="px-3 text-xs text-gray-400 uppercase">
          Hoặc dùng email
        </span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold uppercase text-gray-600">
              Mật khẩu
            </label>
            <button
              type="button"
              onClick={() => openModal("forgot-password")}
              disabled={isLoading || googleLoading}
              className="text-xs text-gray-500 hover:underline"
            >
              Quên mật khẩu?
            </button>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? "Đang xử lý..." : "Đăng nhập"}
        </button>
      </form>

      {onSwitchToRegister && (
        <p className="text-center text-sm text-gray-600 mt-6">
          Chưa có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-bold text-black underline hover:text-gray-700 cursor-pointer"
          >
            Đăng ký ngay
          </button>
        </p>
      )}
    </div>
  );
}
