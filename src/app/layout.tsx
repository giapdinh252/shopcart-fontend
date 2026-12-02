// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/common/SessionProvider";
import AuthModal from '@/components/features/auth/AuthModal';

export const metadata: Metadata = {
  title: {
    default: "Shopcart - Shopping And Department Store",
    template: "%s | Shopcart",
  },
  description: "Nền tảng mua sắm trực tuyến đa ngành hàng phong cách hiện đại.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#FBFBFA] text-gray-900">
        <SessionProvider>{children}<AuthModal /></SessionProvider>
      </body>
    </html>
  );
}
