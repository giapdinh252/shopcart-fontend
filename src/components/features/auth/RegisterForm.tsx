"use client";

import { useId, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { useAuthMutations } from "@/hooks/useAuth";
import { useCountdown } from "@/hooks/useCountdown";
import OtpInput from "./OtpInput";
import { beginGoogleSignIn } from "@/lib/google-auth";
import { authErrorMessage } from "@/lib/auth-errors";

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

type Step = 1 | 2 | 3;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;
const MAX_VERIFY_ATTEMPTS = 5;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// >=8 ký tự, gồm chữ hoa + chữ thường + số
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function registrationError(error: unknown, fallback: string) {
  const localMessage = error instanceof Error && !error.message.startsWith("SWRMutation")
    ? error.message : undefined;
  return authErrorMessage(error, localMessage || fallback);
}

const STEP_LABELS = ["Email", "Xác thực OTP", "Thông tin"];

export default function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const fieldId = useId();
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [verifyAttempts, setVerifyAttempts] = useState(0);

  const { secondsLeft, isCounting, start, reset } =
    useCountdown(RESEND_SECONDS);
  const { sendOTP, verifyOTPCode, register } = useAuthMutations();

  const sending = sendOTP.isMutating;
  const verifying = verifyOTPCode.isMutating;
  const registering = register.isMutating;

  const handleGoogleLogin = async () => {
    setError("");
    try {
      await beginGoogleSignIn();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Không thể mở đăng nhập Google.",
      );
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");
    setInfo("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    try {
      await sendOTP.trigger(normalizedEmail);
      setEmail(normalizedEmail);
      setOtp("");
      setVerifyAttempts(0);
      setStep(2);
      start(RESEND_SECONDS);
      setInfo(`Đã gửi mã xác thực tới ${normalizedEmail}.`);
    } catch (err) {
      setError(
        registrationError(err, "Không gửi được mã xác thực. Vui lòng thử lại."),
      );
    }
  };

  const handleResend = async () => {
    if (isCounting || sending) return;
    setError("");
    setInfo("");
    try {
      await sendOTP.trigger(email);
      setOtp("");
      start(RESEND_SECONDS);
      setInfo("Đã gửi lại mã xác thực.");
    } catch (err) {
      setError(
        registrationError(err, "Không gửi lại được mã. Vui lòng thử lại."),
      );
    }
  };

  const handleVerifyOtp = async (code: string = otp) => {
    setError("");
    setInfo("");
    if (!/^\d{6}$/.test(code)) {
      setError("Mã OTP gồm 6 chữ số.");
      return;
    }
    if (verifyAttempts >= MAX_VERIFY_ATTEMPTS) {
      setError("Bạn đã nhập sai quá nhiều lần. Vui lòng gửi lại mã mới.");
      return;
    }

    try {
      await verifyOTPCode.trigger({ email, otp: code });
      setStep(3);
      setInfo("Xác thực thành công. Hãy hoàn tất thông tin đăng ký.");
    } catch (err) {
      setVerifyAttempts((prev) => prev + 1);
      setOtp("");
      setError(registrationError(err, "Mã OTP không đúng hoặc đã hết hạn."));
    }
  };

  const handleOtpChange = (value: string) => {
    const clean = value.replace(/\D/g, "").slice(0, OTP_LENGTH);
    setOtp(clean);
    // Tự động xác thực khi nhập đủ 6 số
    if (
      clean.length === OTP_LENGTH &&
      step === 2 &&
      !verifyOTPCode.isMutating
    ) {
      void handleVerifyOtp(clean);
    }
  };

  const handleEditEmail = () => {
    reset();
    setOtp("");
    setError("");
    setInfo("");
    setVerifyAttempts(0);
    setStep(1);
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const name = fullName.trim();
    if (name.length < 2) {
      setError("Vui lòng nhập họ và tên (ít nhất 2 ký tự).");
      return;
    }
    if (!PASSWORD_REGEX.test(password)) {
      setError("Mật khẩu tối thiểu 8 ký tự, gồm hoa, thường và số.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }

    try {
      // Backend hiện tại chỉ trả {message, userId}, KHÔNG trả token
      // -> không auto-login được, chuyển sang màn login.
      // Nếu sau này backend trả {accessToken, user} thì persistAuthIfPresent
      // trong useAuth đã tự lưu, ta chỉ cần đóng modal.
      const data = await register.trigger({ email, password, fullName: name });
      if (data?.accessToken && data?.user) {
        setInfo("Đăng ký thành công! Đang đăng nhập...");
        if (onSuccess) onSuccess();
      } else {
        setInfo("Đăng ký thành công! Vui lòng đăng nhập.");
        if (onSwitchToLogin) {
          setTimeout(() => onSwitchToLogin(), 800);
        } else if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(registrationError(err, "Đăng ký thất bại. Vui lòng thử lại."));
    }
  };

  return (
    <div className="w-full">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {STEP_LABELS.map((label, i) => {
          const stepNumber = (i + 1) as Step;
          const active = step === stepNumber;
          const done = step > stepNumber;
          return (
            <div key={label} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-6 h-6 rounded-pill text-xs font-bold flex items-center justify-center transition ${
                    done
                      ? "bg-success text-white"
                      : active
                        ? "bg-primary text-white"
                        : "bg-surface-inset text-ink-muted"
                  }`}
                >
                  {done ? "✓" : stepNumber}
                </span>
                <span
                  className={`text-xs font-medium ${active ? "text-ink" : "text-ink-muted"}`}
                >
                  {label}
                </span>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div className="mx-1 h-px w-6 bg-line" />
              )}
            </div>
          );
        })}
      </div>

      {/* Google button chỉ hiện ở bước 1 */}
      {step === 1 && (
        <>
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-2.5 border border-line-strong rounded-control font-medium hover:bg-surface-muted transition mb-4 cursor-pointer"
          >
            <FcGoogle size={22} />
            <span>Đăng ký nhanh với Google</span>
          </button>

          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-line"></div>
            <span className="px-3 text-xs text-ink-muted uppercase">
              Hoặc dùng email
            </span>
            <div className="flex-grow border-t border-line"></div>
          </div>
        </>
      )}

      {error && (
        <p className="mb-4 px-4 py-2.5 text-sm text-danger bg-danger-surface border border-danger-line rounded-control">
          {error}
        </p>
      )}
      {info && !error && (
        <p className="mb-4 px-4 py-2.5 text-sm text-success bg-success-surface border border-success-line rounded-control">
          {info}
        </p>
      )}

      {/* Bước 1: nhập email */}
      {step === 1 && (
        <form onSubmit={handleSendOtp} className="space-y-4">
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

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 bg-primary text-white rounded-control font-semibold hover:bg-primary-hover transition disabled:opacity-50 cursor-pointer"
          >
            {sending ? "Đang gửi mã..." : "Gửi mã xác thực"}
          </button>
        </form>
      )}

      {/* Bước 2: nhập OTP */}
      {step === 2 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerifyOtp();
          }}
          className="space-y-4"
        >
          <div className="text-sm text-ink-secondary bg-surface-muted border border-line rounded-control px-4 py-3 flex items-center justify-between gap-2">
            <span className="truncate">
              Mã đã gửi tới <strong className="text-ink">{email}</strong>
            </span>
            <button
              type="button"
              onClick={handleEditEmail}
              className="shrink-0 text-xs font-bold text-ink underline hover:text-ink-secondary cursor-pointer"
            >
              Sửa
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-ink-secondary mb-2">
              Mã OTP (6 số)
            </label>
            <OtpInput
              value={otp}
              onChange={handleOtpChange}
              disabled={verifying}
              hasError={!!error}
            />
            <p className="text-xs text-ink-muted mt-2">
              Nhập đủ 6 số để tự động xác thực, hoặc bấm nút bên dưới.
            </p>
          </div>

          <button
            type="submit"
            disabled={verifying || otp.length !== OTP_LENGTH}
            className="w-full py-3 bg-primary text-white rounded-control font-semibold hover:bg-primary-hover transition disabled:opacity-50 cursor-pointer"
          >
            {verifying ? "Đang xác thực..." : "Xác thực"}
          </button>

          <p className="text-center text-sm text-ink-secondary">
            {isCounting ? (
              <>Gửi lại mã sau {secondsLeft}s</>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={sending}
                className="font-bold text-ink underline hover:text-ink-secondary disabled:opacity-50 cursor-pointer"
              >
                {sending ? "Đang gửi..." : "Gửi lại mã"}
              </button>
            )}
          </p>
        </form>
      )}

      {/* Bước 3: họ tên + mật khẩu */}
      {step === 3 && (
        <form onSubmit={handleCompleteRegister} className="space-y-4">
          <div className="text-sm text-ink-secondary bg-success-surface border border-success-line rounded-control px-4 py-3">
            Email <strong className="text-ink">{email}</strong> đã được xác
            thực ✓
          </div>

          <div>
            <label htmlFor={`${fieldId}-name`} className="block text-xs font-semibold uppercase text-ink-secondary mb-1">
              Họ và tên
            </label>
            <input
              id={`${fieldId}-name`}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyen Dinh Giap"
              className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
              required
              minLength={2}
            />
          </div>

          <div>
            <label htmlFor={`${fieldId}-password`} className="block text-xs font-semibold uppercase text-ink-secondary mb-1">
              Mật khẩu
            </label>
            <input
              id={`${fieldId}-password`}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự, gồm hoa + thường + số"
              className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
              required
              minLength={8}
            />
          </div>

          <div>
            <label htmlFor={`${fieldId}-confirm`} className="block text-xs font-semibold uppercase text-ink-secondary mb-1">
              Nhập lại mật khẩu
            </label>
            <input
              id={`${fieldId}-confirm`}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={registering}
            className="w-full py-3 bg-primary text-white rounded-control font-semibold hover:bg-primary-hover transition disabled:opacity-50 cursor-pointer"
          >
            {registering ? "Đang tạo tài khoản..." : "Hoàn tất đăng ký"}
          </button>
        </form>
      )}

      {onSwitchToLogin && (
        <p className="text-center text-sm text-ink-secondary mt-6">
          Đã có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-bold text-ink underline hover:text-ink-secondary cursor-pointer"
          >
            Đăng nhập
          </button>
        </p>
      )}
    </div>
  );
}
