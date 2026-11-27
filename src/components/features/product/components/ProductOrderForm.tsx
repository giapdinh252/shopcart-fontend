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
      <div className="flex items-center gap-6">
        <div className="flex items-center justify-between bg-gray-100 rounded-full px-4 py-2 w-36">
          <button
            type="button"
            onClick={() => setQuantity((prev) => clampQty(prev - 1))}
            disabled={isOutOfStock}
            className="text-gray-600 hover:text-black transition-colors disabled:opacity-40"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm text-gray-900">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => clampQty(prev + 1))}
            disabled={isOutOfStock || quantity >= maxQty}
            className="text-gray-600 hover:text-black transition-colors disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs">
          {isOutOfStock ? (
            <p className="text-gray-900 font-bold text-red-600">Hết hàng</p>
          ) : (
            <p className="text-gray-900">
              Chỉ còn{" "}
              <span className="font-bold text-amber-600">
                {stockCount} sản phẩm
              </span>{" "}
              {selectedVariant ? "cho phiên bản này" : "trong kho"}!
            </p>
          )}
          <p className="text-gray-500">Đừng bỏ lỡ</p>
        </div>
      </div>

      {/* 2. CTA Buttons */}
      <div className="flex items-center gap-4 pt-2">
        <button
          type="button"
          disabled={isOutOfStock || isBuyingNow}
          onClick={() => onBuyNow?.(quantity)}
          className="flex-1 bg-[#003d29] hover:bg-[#002b1d] text-white font-semibold py-3.5 px-6 rounded-full transition-all active:scale-95 shadow-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isBuyingNow ? "Đang xử lý..." : "Mua ngay"}
        </button>
        <button
          type="button"
          disabled={isOutOfStock || isBusy}
          onClick={() => onAddToCart?.(quantity)}
          className="flex-1 border border-[#003d29] text-[#003d29] hover:bg-[#003d29] hover:text-white font-semibold py-3.5 px-6 rounded-full transition-all active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isBusy ? "Đang xử lý..." : "Thêm vào giỏ"}
        </button>
      </div>
      {error ? (
        <p className="text-xs text-red-600 font-medium pt-1">{error}</p>
      ) : null}

      {/* 3. Khối giao hàng & đổi trả */}
      <div className="border border-gray-200 rounded-2xl p-5 space-y-4 pt-4 mt-6">
        <div className="flex items-start gap-4">
          <div className="p-2 text-amber-600">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">
              Miễn phí vận chuyển
            </h4>
            <button
              type="button"
              className="text-xs text-gray-500 underline hover:text-gray-800"
            >
              Nhập mã bưu điện để kiểm tra thời gian giao hàng
            </button>
          </div>
        </div>

        <hr className="border-gray-100" />

        <div className="flex items-start gap-4">
          <div className="p-2 text-amber-600">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">
              Đổi trả miễn phí
            </h4>
            <p className="text-xs text-gray-500">
              Đổi trả miễn phí trong 30 ngày.{" "}
              <button type="button" className="underline hover:text-gray-800">
                Chi tiết
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
