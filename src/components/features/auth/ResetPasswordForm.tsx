"use client";

import { useEffect, useRef, useState } from "react";
import {
  usePasswordRecovery,
  type ResetResult,
} from "@/hooks/usePasswordRecovery";
import { authErrorMessage } from "@/lib/auth-errors";

interface ResetPasswordFormProps {
  token: string;
  onTokenConsumed: () => void;
  onRequestNewOtp: () => void;
  onBackToLogin: () => void;
}
export default function ResetPasswordForm({
  token,
  onTokenConsumed,
  onRequestNewOtp,
  onBackToLogin,
}: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResetResult | null>(null);
  const [finished, setFinished] = useState(false);
  const [message, setMessage] = useState("");
  const mounted = useRef(true);
  const successFocus = useRef<HTMLParagraphElement>(null);
  const completedFocus = useRef<HTMLParagraphElement>(null);
  const { reset, revoke } = usePasswordRecovery();
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (result)
      (finished ? completedFocus.current : successFocus.current)?.focus();
  }, [result, finished]);
  if (result)
    return (
      <div className="space-y-4">
        <p
          ref={successFocus}
          tabIndex={-1}
          role="status"
          className="text-success"
        >
          Đổi mật khẩu thành công.
        </p>
        {!finished ? (
          <section aria-labelledby="revoke-title" className="space-y-3">
            <h2 id="revoke-title" className="font-semibold">
              Bạn có muốn đăng xuất khỏi các thiết bị khác không?
            </h2>
            <p className="text-sm text-ink-secondary">
              Giữ phiên trình duyệt này nếu bạn đang đăng nhập đúng tài khoản.
              Nếu chưa đăng nhập, tất cả phiên cũ sẽ bị thu hồi. Lựa chọn có
              hiệu lực trong 5 phút.
            </p>
            {error && (
              <p role="alert" className="text-danger text-sm">
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={revoke.isMutating}
              className="w-full bg-primary text-white rounded-control py-3 transition-colors hover:bg-primary-hover disabled:opacity-50"
              onClick={async () => {
                setError("");
                try {
                  const data = await revoke.trigger(result.receipt);
                  if (!mounted.current) return;
                  setMessage(
                    data.keptCurrentSession
                      ? "Đã đăng xuất các phiên khác và giữ phiên hiện tại."
                      : "Đã đăng xuất tất cả phiên cũ của tài khoản được reset.",
                  );
                  setFinished(true);
                  setResult({ ...result, receipt: "" });
                } catch (error) {
                  if (mounted.current)
                    setError(
                      authErrorMessage(
                        error,
                        "Chưa xác nhận được việc thu hồi phiên. Vui lòng thử lại.",
                      ),
                    );
                }
              }}
            >
              {revoke.isMutating
                ? "Đang thu hồi..."
                : "Đăng xuất các thiết bị khác"}
            </button>
            <button
              type="button"
              disabled={revoke.isMutating}
              className="w-full rounded-control border border-line-strong bg-surface py-3 transition-colors hover:border-primary disabled:opacity-50"
              onClick={() => {
                setFinished(true);
                setResult({ ...result, receipt: "" });
                setMessage("Giữ các phiên đăng nhập hiện tại.");
              }}
            >
              Giữ các phiên hiện tại
            </button>
          </section>
        ) : (
          <p
            ref={completedFocus}
            tabIndex={-1}
            role="status"
            className="text-sm"
          >
            {message}
          </p>
        )}
        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full underline"
        >
          Về đăng nhập
        </button>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        if (password !== confirmation) {
          setError("Mật khẩu nhập lại không khớp.");
          return;
        }
        if (new TextEncoder().encode(password).length > 72) {
          setError("Mật khẩu không được vượt quá 72 byte.");
          return;
        }
        try {
          const data = await reset.trigger({ token, password });
          if (!mounted.current) return;
          setResult(data);
          onTokenConsumed();
          setPassword("");
          setConfirmation("");
        } catch (error) {
          if (mounted.current)
            setError(
              authErrorMessage(
                error,
                "Không thể đặt lại mật khẩu. Vui lòng thử lại hoặc yêu cầu OTP mới.",
              ),
            );
        }
      }}
    >
      <p className="text-sm text-ink-secondary">
        Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.
      </p>
      <label htmlFor="reset-password" className="block text-sm font-semibold">
        Mật khẩu mới
      </label>
      <input
        id="reset-password"
        type="password"
        autoComplete="new-password"
        autoFocus
        minLength={8}
        maxLength={72}
        pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
      />
      <label
        htmlFor="reset-confirmation"
        className="block text-sm font-semibold"
      >
        Nhập lại mật khẩu mới
      </label>
      <input
        id="reset-confirmation"
        type="password"
        autoComplete="new-password"
        required
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
        className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        disabled={reset.isMutating}
        className="w-full bg-primary text-white rounded-control py-3 transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {reset.isMutating ? "Đang lưu..." : "Đặt mật khẩu mới"}
      </button>
      <button
        type="button"
        disabled={reset.isMutating}
        onClick={onRequestNewOtp}
        className="w-full underline text-sm"
      >
        Yêu cầu OTP mới
      </button>
      <button
        type="button"
        onClick={onBackToLogin}
        className="w-full underline text-sm"
      >
        Về đăng nhập
      </button>
    </form>
  );
}
