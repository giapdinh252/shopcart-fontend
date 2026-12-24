"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { finishGoogleSignIn, linkGoogleSignIn } from "@/lib/google-auth";
import { authErrorMessage } from "@/lib/auth-errors";

export default function GoogleCallbackView() {
  const router = useRouter();
  const [linkRequired, setLinkRequired] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void finishGoogleSignIn()
      .then((result) => {
        if (!active) return;
        if (result.status === "link_required") setLinkRequired(true);
        else router.replace("/");
      })
      .catch((error: unknown) => {
        if (active)
          setError(
            authErrorMessage(
              error,
              error instanceof Error
                ? error.message
                : "Không thể đăng nhập Google.",
            ),
          );
      });
    return () => {
      active = false;
    };
  }, [router]);
  return (
    <div className="space-y-4">
      {!linkRequired && !error && (
        <p role="status">Đang hoàn tất đăng nhập Google...</p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {linkRequired && (
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError("");
            try {
              await linkGoogleSignIn(password);
              setPassword("");
              router.replace("/");
            } catch (error) {
              setError(
                authErrorMessage(
                  error,
                  "Không thể liên kết tài khoản. Vui lòng thử lại.",
                ),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <p className="text-sm text-ink-secondary">
            Email Google đã có tài khoản. Nhập mật khẩu hiện tại để xác nhận
            liên kết. Sau đó bạn có thể đăng nhập bằng Google hoặc mật khẩu.
          </p>
          <label
            htmlFor="google-link-password"
            className="block font-semibold text-sm"
          >
            Mật khẩu tài khoản hiện tại
          </label>
          <input
            id="google-link-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
          />
          <button
            disabled={busy}
            className="w-full bg-primary text-white rounded-control py-3 transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {busy ? "Đang liên kết..." : "Xác nhận liên kết Google"}
          </button>
        </form>
      )}
      <Link href="/login" className="block text-center underline text-sm">
        Về đăng nhập
      </Link>
    </div>
  );
}
