import LoginForm from "@/components/features/auth/LoginForm";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Đăng nhập tài khoản
        </h1>
        <LoginForm />
        <p className="text-center text-sm text-gray-600 mt-6">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-bold text-black underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
