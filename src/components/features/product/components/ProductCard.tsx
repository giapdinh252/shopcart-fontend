"use client";

import Image from "next/image";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { IProductItem } from "@/app/models/ProductModel";

export function ProductCard({ product }: { product: IProductItem }) {
  const [isLiked, setIsLiked] = useState(false);
  const productDetailUrl = `/products/${product.slug}`;
  const priceParts = product.basePrice;
  return (
    <div className="group flex flex-col w-full max-w-[280px] bg-white transition">
      <div className="relative aspect-square w-full rounded-2xl bg-[#F6F7F8] flex items-center justify-center p-6 overflow-hidden">
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-xs hover:scale-105 transition"
          aria-label="Thêm vào yêu thích"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isLiked ? "fill-red-500 text-red-500" : "text-gray-700"
            }`}
          />
        </button>

        <Link href={productDetailUrl} className="relative w-full h-full block">
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>
      </div>

      <div className="mt-4 flex flex-col space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-base text-gray-900 leading-snug line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-baseline font-bold text-gray-900">
            <span className="text-base">${priceParts}</span>
            <span className="text-xs">.{priceParts}</span>
          </div>
        </div>

        <p className="text-xs text-gray-500 font-medium">5 Colors Available</p>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center text-[#18A058]">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="w-3.5 h-3.5 fill-[#18A058] stroke-none"
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">
            ({product.reviewCount || 121})
          </span>
        </div>

        <div className="pt-2">
          <button
            onClick={() => alert(`Đã thêm ${product.name} vào giỏ hàng!`)}
            className="px-6 py-2 rounded-full border border-gray-900 text-xs font-semibold text-gray-900 hover:bg-gray-900 hover:text-white transition-all active:scale-95"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
