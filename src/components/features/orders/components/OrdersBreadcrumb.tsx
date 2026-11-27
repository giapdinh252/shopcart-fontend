import Link from "next/link";
import type { ReactNode } from "react";

export function OrdersBreadcrumb({ trail }: { trail: ReactNode }) {
  return (
    <nav className="text-xs text-gray-500 flex gap-2">
      <Link href="/">Trang chủ</Link>
      <span>/</span>
      {trail}
    </nav>
  );
}
