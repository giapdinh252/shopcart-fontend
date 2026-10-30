"use client";

import { useState } from "react";
import { StaticImageData } from "next/image";
import { Minus, Plus, Truck, RotateCcw } from "lucide-react";

export interface ProductColorOption {
  id: string;
  name: string;
  bgClass: string;
  image: StaticImageData;
}

interface ProductOrderFormProps {
  colors: ProductColorOption[];
  selectedColor: ProductColorOption;
  onSelectColor: (color: ProductColorOption) => void;
  stockCount?: number;
}

export function ProductOrderForm({
  colors,
  selectedColor,
  onSelectColor,
  stockCount = 12,
}: ProductOrderFormProps) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="space-y-6">
      {/* 1. Chọn màu sắc */}
      <div className="space-y-3">
        <span className="block text-sm font-bold text-gray-900">
          Choose a Color
        </span>
        <div className="flex items-center gap-3">
          {colors.map((color) => {
            const isSelected = selectedColor.id === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onSelectColor(color)}
                aria-label={color.name}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isSelected
                    ? "ring-2 ring-[#003d29] ring-offset-2"
                    : "hover:scale-105"
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full border border-black/10 ${color.bgClass}`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* 2. Chọn số lượng & Số lượng còn lại */}
      <div className="flex items-center gap-6">
        <div className="flex items-center justify-between bg-gray-100 rounded-full px-4 py-2 w-36">
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
            className="text-gray-600 hover:text-black transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm text-gray-900">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => prev + 1)}
            className="text-gray-600 hover:text-black transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs">
          <p className="text-gray-900">
            Only{" "}
            <span className="font-bold text-amber-600">{stockCount} Items</span>{" "}
            Left!
          </p>
          <p className="text-gray-500">Don&apos;t miss it</p>
        </div>
      </div>

      {/* 3. CTA Buttons */}
      <div className="flex items-center gap-4 pt-2">
        <button
          type="button"
          className="flex-1 bg-[#003d29] hover:bg-[#002b1d] text-white font-semibold py-3.5 px-6 rounded-full transition-all active:scale-95 shadow-sm text-sm"
        >
          Buy Now
        </button>
        <button
          type="button"
          className="flex-1 border border-[#003d29] text-[#003d29] hover:bg-[#003d29] hover:text-white font-semibold py-3.5 px-6 rounded-full transition-all active:scale-95 text-sm"
        >
          Add to Cart
        </button>
      </div>

      {/* 4. Khối giao hàng & đổi trả */}
      <div className="border border-gray-200 rounded-2xl p-5 space-y-4 pt-4 mt-6">
        <div className="flex items-start gap-4">
          <div className="p-2 text-amber-600">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">Free Delivery</h4>
            <button
              type="button"
              className="text-xs text-gray-500 underline hover:text-gray-800"
            >
              Enter your Postal code for Delivery Availability
            </button>
          </div>
        </div>

        <hr className="border-gray-100" />

        <div className="flex items-start gap-4">
          <div className="p-2 text-amber-600">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">Return Delivery</h4>
            <p className="text-xs text-gray-500">
              Free 30days Delivery Returns.{" "}
              <button type="button" className="underline hover:text-gray-800">
                Details
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
