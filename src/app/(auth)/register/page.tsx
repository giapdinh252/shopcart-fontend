import RegisterForm from "@/components/features/auth/RegisterForm";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-muted px-4 py-12">
      <div className="max-w-md w-full bg-surface p-8 rounded-card shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Tạo tài khoản mới
        </h1>

        <RegisterForm />

        <p className="text-center text-sm text-ink-secondary mt-6">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="font-bold text-black underline hover:text-ink-secondary"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
