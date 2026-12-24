"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEnrichedCart } from "@/hooks/useEnrichedCart";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";

import { formatVND } from "@/utils/format";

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
      <div className="page-container [--page-max:48rem] space-y-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Giỏ hàng của bạn</h1>
        <p className="text-sm text-ink-muted">Vui lòng đăng nhập để xem giỏ hàng.</p>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-primary text-white text-sm font-bold px-6 py-3 rounded-pill"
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
    <div className="w-full bg-surface-muted min-h-screen py-8">
      <div className="page-container">
        <nav className="text-xs text-ink-muted font-medium mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-ink">Trang chủ</Link>
          <span>/</span>
          <span className="text-ink font-bold">Giỏ hàng</span>
        </nav>

        <h1 className="text-2xl font-extrabold mb-6">
          Giỏ hàng ({enriched.length})
        </h1>

        {error ? (
          <p className="mb-4 text-sm text-danger font-medium">{error}</p>
        ) : null}

        {isLoading ? (
          <p className="text-sm text-ink-muted">Đang tải giỏ hàng...</p>
        ) : enriched.length === 0 ? (
          <div className="bg-surface rounded-panel p-10 text-center space-y-3">
            <p className="font-bold">Giỏ hàng trống</p>
            <p className="text-sm text-ink-muted">Hãy khám phá sản phẩm và thêm vào giỏ.</p>
            <Link
              href="/"
              className="inline-block bg-primary text-white text-sm font-bold px-6 py-3 rounded-pill"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {loadingDetails ? (
                <p className="text-xs text-ink-muted">Đang tải chi tiết sản phẩm...</p>
              ) : null}
              {enriched.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-panel border border-line bg-surface p-4 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:p-5"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-card bg-surface-muted">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-2 text-sm font-bold">{item.name}</p>
                    <p className="break-words text-xs text-ink-muted">
                      {item.variantLabel || item.sku}
                    </p>
                    <p className="text-sm font-extrabold mt-1">
                      {formatVND(item.price)}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center bg-surface-inset rounded-pill px-3 py-1.5 gap-3">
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
                        className="text-danger text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" /> Xóa
                      </button>
                    </div>
                  </div>
                  <div className="col-span-2 text-right text-sm font-extrabold md:col-span-1 md:shrink-0">
                    {formatVND(item.lineTotal)}
                  </div>
                </div>
              ))}
              <button
                onClick={() => run("clear", () => clear())}
                className="text-xs text-ink-muted underline"
              >
                Xóa toàn bộ giỏ
              </button>
            </div>

            <div className="lg:col-span-4 bg-surface border border-line rounded-panel p-6 space-y-4">
              <h2 className="font-extrabold text-lg">Tóm tắt</h2>
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Tạm tính</span>
                <span className="font-bold">{formatVND(subTotal)}</span>
              </div>
              <p className="text-xs text-ink-muted">
                Phí vận chuyển và mã giảm giá sẽ được tính ở bước thanh toán.
              </p>
              <button
                onClick={() => router.push("/checkout")}
                className="w-full rounded-pill bg-primary py-3.5 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
              >
                Tiến hành đặt hàng
              </button>
              <Link
                href="/"
                className="block text-center text-xs font-semibold text-ink-secondary underline"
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
