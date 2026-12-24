"use client";

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { usePasswordRecovery } from "@/hooks/usePasswordRecovery";
import { useCountdown } from "@/hooks/useCountdown";
import { authErrorMessage } from "@/lib/auth-errors";
import OtpInput from "./OtpInput";
import ResetPasswordForm from "./ResetPasswordForm";

export default function ForgotPasswordForm({
  onBackToLogin,
}: {
  onBackToLogin: () => void;
}) {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lastSentEmail, setLastSentEmail] = useState("");
  const request = useRef(0);
  const mounted = useRef(true);
  const pending = useRef(false);
  const { forgot, verify } = usePasswordRecovery();
  const { secondsLeft, isCounting, start } = useCountdown(60);
  const coolingDown =
    isCounting && email.trim().toLowerCase() === lastSentEmail;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const sendOtp = async () => {
    if (pending.current || coolingDown) return;
    pending.current = true;
    const current = ++request.current;
    const normalized = email.trim().toLowerCase();
    setError("");
    try {
      const data = await forgot.trigger(normalized);
      if (!mounted.current || current !== request.current) return;
      setEmail(normalized);
      setLastSentEmail(normalized);
      setChallengeId(data.challengeId);
      setOtp("");
      setResetToken("");
      setFailedAttempts(0);
      setMessage(data.message);
      setStep("otp");
      start(data.resendAfter);
    } catch (error) {
      if (mounted.current && current === request.current) {
        setError(
          authErrorMessage(
            error,
            "Không thể gửi yêu cầu OTP. Vui lòng thử lại.",
          ),
        );
        if (isAxiosError(error) && error.response?.status === 429) {
          const value: unknown = error.response.data?.retryAfter;
          const retryAfter =
            typeof value === "number" &&
            Number.isSafeInteger(value) &&
            value > 0
              ? value
              : 60;
          setLastSentEmail(normalized);
          start(retryAfter);
        }
      }
    } finally {
      if (current === request.current) pending.current = false;
    }
  };

  if (step === "password")
    return (
      <ResetPasswordForm
        token={resetToken}
        onTokenConsumed={() => setResetToken("")}
        onBackToLogin={onBackToLogin}
        onRequestNewOtp={() => {
          setResetToken("");
          setChallengeId("");
          setOtp("");
          setError("");
          setMessage("");
          setStep("email");
        }}
      />
    );

  if (step === "otp")
    return (
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending.current || failedAttempts >= 5) return;
          if (!/^\d{6}$/.test(otp)) {
            setError("Vui lòng nhập đủ 6 chữ số OTP.");
            return;
          }
          pending.current = true;
          const current = ++request.current;
          setError("");
          try {
            const data = await verify.trigger({ challengeId, otp });
            if (!mounted.current || current !== request.current) return;
            setResetToken(data.token);
            setOtp("");
            setMessage("");
            setStep("password");
          } catch (error) {
            if (mounted.current && current === request.current) {
              setError(
                authErrorMessage(
                  error,
                  "Không thể xác minh OTP. Vui lòng thử lại.",
                ),
              );
              setOtp("");
              if (isAxiosError(error) && error.response?.status === 400)
                setFailedAttempts((count) => count + 1);
            }
          } finally {
            if (current === request.current) pending.current = false;
          }
        }}
      >
        <p className="text-sm text-ink-secondary">
          Nhập OTP 6 số được gửi đến{" "}
          <strong className="break-all">{email}</strong>. Mã có hiệu lực 5 phút.
        </p>
        {message && (
          <p role="status" className="text-sm text-success">
            {message}
          </p>
        )}
        <OtpInput
          label="Mã OTP khôi phục"
          value={otp}
          onChange={setOtp}
          disabled={
            verify.isMutating || forgot.isMutating || failedAttempts >= 5
          }
          hasError={!!error}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {failedAttempts >= 5 && (
          <p role="status" className="text-sm text-danger">
            Đã đủ 5 lần thử. Hãy yêu cầu mã mới.
          </p>
        )}
        <button
          disabled={
            verify.isMutating ||
            forgot.isMutating ||
            failedAttempts >= 5 ||
            otp.length !== 6
          }
          className="w-full bg-primary text-white rounded-control py-3 transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {verify.isMutating ? "Đang xác minh..." : "Xác minh OTP"}
        </button>
        <button
          type="button"
          disabled={coolingDown || forgot.isMutating || verify.isMutating}
          onClick={() => {
            void sendOtp();
          }}
          className="w-full rounded-control border border-line-strong bg-surface py-3 transition-colors hover:border-primary disabled:opacity-50"
        >
          {forgot.isMutating
            ? "Đang gửi..."
            : coolingDown
              ? `Gửi lại OTP sau ${secondsLeft}s`
              : "Gửi lại OTP"}
        </button>
        <button
          type="button"
          disabled={verify.isMutating || forgot.isMutating}
          onClick={() => {
            request.current++;
            pending.current = false;
            setOtp("");
            setChallengeId("");
            setError("");
            setMessage("");
            setStep("email");
          }}
          className="w-full underline text-sm"
        >
          Đổi email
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

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void sendOtp();
      }}
    >
      <p className="text-sm text-ink-secondary">
        Nhập email để nhận mã OTP khôi phục mật khẩu. Nếu chỉ dùng Google, hãy
        tiếp tục đăng nhập bằng Google.
      </p>
      <label htmlFor="recovery-email" className="block text-sm font-semibold">
        Email khôi phục
      </label>
      <input
        id="recovery-email"
        type="email"
        autoComplete="email"
        autoFocus
        maxLength={150}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
        className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        disabled={forgot.isMutating || coolingDown}
        className="w-full bg-primary text-white rounded-control py-3 transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {forgot.isMutating
          ? "Đang gửi..."
          : coolingDown
            ? `Gửi lại OTP sau ${secondsLeft}s`
            : "Gửi mã OTP"}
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
