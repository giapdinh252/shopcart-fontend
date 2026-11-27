"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEnrichedCart } from "@/hooks/useEnrichedCart";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";

function formatVND(n: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export default function CartView() {
  const router = useRouter();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);
  const { enriched, subTotal, isLoading, loadingDetails, updateQty, remove, clear } =
    useEnrichedCart();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isHydrated) return <div className="p-10 text-center">Đang tải...</div>;

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Giỏ hàng của bạn</h1>
        <p className="text-sm text-gray-500">Vui lòng đăng nhập để xem giỏ hàng.</p>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  const run = async (id: string, fn: () => Promise<unknown>) => {
    setError(null);
    setBusyId(id);
    try {
      await fn();
    } catch (e: unknown) {
      setError(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Thao tác giỏ hàng thất bại.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <nav className="text-xs text-gray-500 font-medium mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-gray-800">Trang chủ</Link>
          <span>/</span>
          <span className="text-gray-900 font-bold">Giỏ hàng</span>
        </nav>

        <h1 className="text-2xl font-extrabold mb-6">
          Giỏ hàng ({enriched.length})
        </h1>

        {error ? (
          <p className="mb-4 text-sm text-red-600 font-medium">{error}</p>
        ) : null}

        {isLoading ? (
          <p className="text-sm text-gray-500">Đang tải giỏ hàng...</p>
        ) : enriched.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3">
            <p className="font-bold">Giỏ hàng trống</p>
            <p className="text-sm text-gray-500">Hãy khám phá sản phẩm và thêm vào giỏ.</p>
            <Link
              href="/"
              className="inline-block bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {loadingDetails ? (
                <p className="text-xs text-gray-500">Đang tải chi tiết sản phẩm...</p>
              ) : null}
              {enriched.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-3xl p-4 md:p-5 flex gap-4 items-center"
                >
                  <div className="relative w-20 h-20 bg-[#F7F7F7] rounded-2xl overflow-hidden shrink-0">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.variantLabel || item.sku}
                    </p>
                    <p className="text-sm font-extrabold mt-1">
                      {formatVND(item.price)}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center bg-gray-100 rounded-full px-3 py-1.5 gap-3">
                        <button
                          disabled={busyId === item.id}
                          onClick={() =>
                            run(item.id, () =>
                              updateQty(item.id, Math.max(1, item.quantity - 1)),
                            )
                          }
                          className="disabled:opacity-40"
                          aria-label="Giảm số lượng"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-bold">{item.quantity}</span>
                        <button
                          disabled={busyId === item.id}
                          onClick={() =>
                            run(item.id, () =>
                              updateQty(item.id, Math.min(99, item.quantity + 1)),
                            )
                          }
                          className="disabled:opacity-40"
                          aria-label="Tăng số lượng"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        disabled={busyId === item.id}
                        onClick={() => run(item.id, () => remove(item.id))}
                        className="text-red-600 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" /> Xóa
                      </button>
                    </div>
                  </div>
                  <div className="text-right font-extrabold text-sm shrink-0">
                    {formatVND(item.price * item.quantity)}
                  </div>
                </div>
              ))}
              <button
                onClick={() => run("clear", () => clear())}
                className="text-xs text-gray-500 underline"
              >
                Xóa toàn bộ giỏ
              </button>
            </div>

            <div className="lg:col-span-4 bg-white border border-gray-200 rounded-3xl p-6 space-y-4">
              <h2 className="font-extrabold text-lg">Tóm tắt</h2>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tạm tính</span>
                <span className="font-bold">{formatVND(subTotal)}</span>
              </div>
              <p className="text-xs text-gray-500">
                Phí ship 30.000đ + giảm giá coupon sẽ tính ở bước thanh toán.
              </p>
              <button
                onClick={() => router.push("/checkout")}
                className="w-full bg-[#003d29] text-white font-bold py-3.5 rounded-full text-sm"
              >
                Tiến hành đặt hàng
              </button>
              <Link
                href="/"
                className="block text-center text-xs font-semibold text-gray-600 underline"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
