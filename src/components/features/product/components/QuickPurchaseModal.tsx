"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useGetDetailProductQuery } from "@/hooks/useProduct";
import { useVariantSelection } from "@/hooks/useVariantSelection";
import { useAddToCartFeedback } from "@/hooks/useAddToCartFeedback";
import { useOrderQuote } from "@/hooks/useOrders";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductVariantSelector } from "./ProductVariantSelector";
import { buyNowHref } from "@/utils/buy-now";
import type { IProductItem } from "@/app/models/ProductModel";

const formatVND = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 2,
}).format;

export function QuickPurchaseModal({
  product,
  intent,
  onClose,
}: {
  product: IProductItem;
  intent: "buy" | "cart";
  onClose: () => void;
}) {
  const router = useRouter();
  const { data, isLoading, error } = useGetDetailProductQuery(product.slug);
  const variants = data?.data?.variants ?? [];
  const [quantity, setQuantity] = useState(1);
  const { selected, variant, configs, canConfirm, select, summary } =
    useVariantSelection(variants, quantity, product.cardSummary?.offer.variantId);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken);
  const {
    addWithFeedback,
    pendingVariantId,
    error: addError,
  } = useAddToCartFeedback();
  const { data: quote, error: quoteError, isLoading: isQuoting } = useOrderQuote(
    isAuthenticated && variant && canConfirm
      ? { items: [{ variantId: variant.id, quantity }] }
      : null,
  );
  const line = quote?.items?.[0];
  const quotedLine = !isQuoting && !quoteError && line &&
    line.variantId === variant?.id && line.quantity === quantity ? line : undefined;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const maxQty = Math.max(1, variant?.stock ?? 1);
  const setQty = (next: number) =>
    setQuantity(Math.min(maxQty, Math.max(1, next)));
  const price = quotedLine?.price ?? Number(variant?.price ?? 0);
  const regularPrice = Number(variant?.price ?? 0);
  const showStrike = !!quotedLine && price < regularPrice;
  const busy = pendingVariantId !== null;

  const confirm = async (source: HTMLButtonElement) => {
    if (!variant || !canConfirm || busy) return;
    if (intent === "buy") {
      router.push(buyNowHref({ variantId: variant.id, quantity }));
      onClose();
      return;
    }
    const result = await addWithFeedback({
      variantId: variant.id,
      quantity,
      source,
      name: product.name,
      image: variant.image || product.thumbnail,
    });
    if (result.status === "added") onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chọn phiên bản ${product.name}`}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-gray-900">
              {product.name}
            </h2>
            {variant ? (
              <p className="text-xs text-gray-500">
                {summary} · còn {variant.stock} sản phẩm
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-red-600">
            Không tải được phiên bản sản phẩm.
          </p>
        ) : isLoading ? (
          <p role="status" className="text-sm text-gray-500">
            Đang tải phiên bản...
          </p>
        ) : (
          <div className="space-y-5">
            <ProductVariantSelector
              variants={variants}
              configs={configs}
              selected={selected}
              quantity={quantity}
              onSelect={select}
            />

            <div className="flex items-center justify-between gap-4">
              <div className="flex w-32 items-center justify-between rounded-full bg-gray-100 px-4 py-2">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  onClick={() => setQty(quantity - 1)}
                  disabled={quantity <= 1}
                  className="disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  onClick={() => setQty(quantity + 1)}
                  disabled={quantity >= maxQty}
                  className="disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {variant ? (
                <div className="text-right" aria-live="polite">
                  <p className="text-xs text-gray-500">
                    {quotedLine ? "Giá sản phẩm đã báo" : "Giá sản phẩm ước tính"}
                  </p>
                  <p className="text-lg font-extrabold text-gray-900">
                    {formatVND(price * quantity)}
                  </p>
                  {showStrike ? (
                    <p className="text-xs text-gray-400 line-through">
                      {formatVND(regularPrice * quantity)}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            {!canConfirm ? (
              <p className="text-xs font-medium text-amber-700">
                Tổ hợp đã chọn không đủ hàng. Vui lòng chọn phiên bản khác.
              </p>
            ) : null}
            {addError ? (
              <p role="alert" className="text-xs text-red-600">
                {addError}
              </p>
            ) : null}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={(event) => void confirm(event.currentTarget)}
                disabled={!canConfirm || busy}
                className="flex-1 rounded-full bg-[#003d29] py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {busy
                  ? "Đang xử lý..."
                  : intent === "buy"
                    ? "Mua ngay"
                    : "Thêm vào giỏ"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                router.push(`/products/${product.slug}`);
                onClose();
              }}
              className="w-full text-xs font-semibold text-gray-500 underline"
            >
              Xem chi tiết sản phẩm
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
