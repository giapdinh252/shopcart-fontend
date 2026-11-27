"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyOrders } from "@/hooks/useOrders";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";

function formatVND(n: number | string) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

export default function OrdersView() {
  const [page, setPage] = useState(1);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);
  const { data, isLoading, error } = useMyOrders(page, 10);

  if (!isHydrated) return <div className="p-10 text-center">Đang tải...</div>;
  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Đơn hàng của tôi</h1>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-6 space-y-6">
        <nav className="text-xs text-gray-500 flex gap-2">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span className="font-bold text-gray-900">Đơn hàng</span>
        </nav>
        <h1 className="text-2xl font-extrabold">Đơn hàng của tôi</h1>

        {isLoading ? (
          <p className="text-sm text-gray-500">Đang tải đơn hàng...</p>
        ) : error ? (
          <p className="text-sm text-red-600">Tải đơn hàng thất bại.</p>
        ) : !data?.data?.length ? (
          <div className="bg-white rounded-3xl p-10 text-center">
            <p className="font-bold">Chưa có đơn hàng nào</p>
            <Link href="/" className="text-sm underline">Tiếp tục mua sắm</Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {data.data.map((o) => (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="block bg-white border rounded-3xl p-5 hover:shadow"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-bold">{o.orderCode}</p>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100">
                      {o.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(o.createdAt).toLocaleString("vi-VN")} •{" "}
                    {o.items?.length ?? 0} sản phẩm
                  </p>
                  <p className="font-extrabold mt-2">{formatVND(o.totalAmount)}</p>
                </Link>
              ))}
            </div>
            <div className="flex gap-3 items-center">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="text-sm border rounded-full px-4 py-2 disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-sm">Trang {data.page}</span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={data.data.length < (data.itemsPerPage ?? 10)}
                className="text-sm border rounded-full px-4 py-2 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
