import type { Metadata } from "next";
import GoogleCallbackView from "@/components/features/auth/GoogleCallbackView";
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function GoogleCallbackPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-muted px-4">
      <div className="max-w-md w-full bg-surface p-8 rounded-card shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Đăng nhập Google
        </h1>
        <GoogleCallbackView />
      </div>
    </main>
  );
}
