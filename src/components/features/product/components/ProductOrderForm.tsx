"use client";

import { useState } from "react";
import { Minus, Plus, Truck, RotateCcw } from "lucide-react";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

interface ProductOrderFormProps {
  stockCount?: number;
  selectedVariant?: ProductVariantResponseDto | null;
  quantityKey?: string;
  isBusy?: boolean;
  isBuyingNow?: boolean;
  error?: string | null;
  onBuyNow?: (quantity: number) => void;
  onAddToCart?: (quantity: number) => void;
}

export function ProductOrderForm({
  stockCount = 0,
  selectedVariant = null,
  isBusy = false,
  isBuyingNow = false,
  error = null,
  onBuyNow,
  onAddToCart,
}: ProductOrderFormProps) {
  // Parent truyền key={quantityKey} để reset số lượng khi đổi variant
  const [quantity, setQuantity] = useState(1);

  const maxQty = Math.max(1, stockCount || 1);
  const isOutOfStock = stockCount <= 0;

  const clampQty = (next: number) => {
    if (isOutOfStock) return 1;
    return Math.min(maxQty, Math.max(1, next));
  };

  return (
    <div className="space-y-6">
      {/* 1. Chọn số lượng & Số lượng còn lại */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
        <div className="flex w-36 items-center justify-between rounded-pill bg-surface-inset px-4 py-2">
          <button
            type="button"
            onClick={() => setQuantity((prev) => clampQty(prev - 1))}
            disabled={isOutOfStock}
            className="text-ink-secondary hover:text-ink transition-colors disabled:opacity-40"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm text-ink">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => clampQty(prev + 1))}
            disabled={isOutOfStock || quantity >= maxQty}
            className="text-ink-secondary hover:text-ink transition-colors disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs">
          {isOutOfStock ? (
            <p className="text-ink font-bold text-danger">Hết hàng</p>
          ) : (
            <p className="text-ink">
              Chỉ còn{" "}
              <span className="font-bold text-warning">
                {stockCount} sản phẩm
              </span>{" "}
              {selectedVariant ? "cho phiên bản này" : "trong kho"}!
            </p>
          )}
          <p className="text-ink-muted">Đừng bỏ lỡ</p>
        </div>
      </div>

      {/* 2. CTA Buttons */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          disabled={isOutOfStock || isBuyingNow}
          onClick={() => onBuyNow?.(quantity)}
          className="w-full flex-1 rounded-pill bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isBuyingNow ? "Đang xử lý..." : "Mua ngay"}
        </button>
        <button
          type="button"
          disabled={isOutOfStock || isBusy}
          onClick={() => onAddToCart?.(quantity)}
          className="w-full flex-1 rounded-pill border border-primary px-6 py-3.5 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isBusy ? "Đang xử lý..." : "Thêm vào giỏ"}
        </button>
      </div>
      {error ? (
        <p className="text-xs text-danger font-medium pt-1">{error}</p>
      ) : null}

      {/* 3. Khối giao hàng & đổi trả */}
      <div className="border border-line rounded-card p-5 space-y-4 pt-4 mt-6">
        <div className="flex items-start gap-4">
          <div className="p-2 text-warning">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-ink">
              Miễn phí vận chuyển
            </h4>
            <button
              type="button"
              className="text-xs text-ink-muted underline hover:text-ink"
            >
              Nhập mã bưu điện để kiểm tra thời gian giao hàng
            </button>
          </div>
        </div>

        <hr className="border-line" />

        <div className="flex items-start gap-4">
          <div className="p-2 text-warning">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-ink">
              Đổi trả miễn phí
            </h4>
            <p className="text-xs text-ink-muted">
              Đổi trả miễn phí trong 30 ngày.{" "}
              <button type="button" className="underline hover:text-ink">
                Chi tiết
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
