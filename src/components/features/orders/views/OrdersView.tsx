"use client";

import { useState } from "react";
import { useMyOrders } from "@/hooks/useOrders";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { OrderCard } from "../components/OrderCard";
import { OrdersEmptyState } from "../components/OrdersEmptyState";
import { OrdersPagination } from "../components/OrdersPagination";
import { OrdersBreadcrumb } from "../components/OrdersBreadcrumb";
import { OrdersSkeleton } from "../skeletons/OrdersSkeleton";

const PAGE_SIZE = 10;

export default function OrdersView() {
  const [page, setPage] = useState(1);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);
  const { data, isLoading, error } = useMyOrders(page, PAGE_SIZE);

  if (!isHydrated) return <OrdersSkeleton />;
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

  const totalPages = Math.max(1, data?.totalPages || 1);
  const currentPage = Math.min(Math.max(1, data?.page ?? page), totalPages);

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-6 space-y-6">
        <OrdersBreadcrumb
          trail={<span className="font-bold text-gray-900">Đơn hàng</span>}
        />
        <h1 className="text-2xl font-extrabold">Đơn hàng của tôi</h1>

        {isLoading ? (
          <OrdersSkeleton />
        ) : error ? (
          <p className="text-sm text-red-600">Tải đơn hàng thất bại.</p>
        ) : !data?.data?.length ? (
          <OrdersEmptyState />
        ) : (
          <>
            <div className="space-y-4">
              {data.data.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
            <OrdersPagination
              page={currentPage}
              totalPages={totalPages}
              totalItems={data.totalItems ?? data.data.length}
              onChange={(next) =>
                setPage(Math.min(Math.max(1, next), totalPages))
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
