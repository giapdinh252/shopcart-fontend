"use client";

import { useAuthMutations } from "@/hooks/useAuth";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { beginGoogleSignIn } from "@/lib/google-auth";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { useAuthStore } from "@/stores/useAuthStore";

import { authErrorMessage } from "@/lib/auth-errors";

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
  const fieldId = useId();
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
        setError(authErrorMessage(err, "Email hoặc mật khẩu không chính xác."));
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
        <p className="mb-4 px-4 py-2.5 text-sm text-danger bg-danger-surface border border-danger-line rounded-control">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading || isLoading}
        className="w-full flex items-center justify-center gap-3 py-2.5 border border-line-strong rounded-control font-medium hover:bg-surface-muted transition mb-4 cursor-pointer"
      >
        <FcGoogle size={22} />
        <span>Tiếp tục với Google</span>
      </button>

      <div className="flex items-center my-4">
        <div className="flex-grow border-t border-line"></div>
        <span className="px-3 text-xs text-ink-muted uppercase">
          Hoặc dùng email
        </span>
        <div className="flex-grow border-t border-line"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={`${fieldId}-email`} className="block text-xs font-semibold uppercase text-ink-secondary mb-1">
            Email
          </label>
          <input
            id={`${fieldId}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor={`${fieldId}-password`} className="text-xs font-semibold uppercase text-ink-secondary">
              Mật khẩu
            </label>
            <button
              type="button"
              onClick={() => openModal("forgot-password")}
              disabled={isLoading || googleLoading}
              className="text-xs text-ink-muted hover:underline"
            >
              Quên mật khẩu?
            </button>
          </div>
          <input
            id={`${fieldId}-password`}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-primary text-white rounded-control font-semibold hover:bg-primary-hover transition disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? "Đang xử lý..." : "Đăng nhập"}
        </button>
      </form>

      {onSwitchToRegister && (
        <p className="text-center text-sm text-ink-secondary mt-6">
          Chưa có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-bold text-ink underline hover:text-ink-secondary cursor-pointer"
          >
            Đăng ký ngay
          </button>
        </p>
      )}
    </div>
  );
}
