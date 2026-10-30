"use client";

import { useState } from "react";
import Link from "next/link";

// Import ảnh
import productImage1 from "../../../../../image/products/p-1.jpg";
import productImage2 from "../../../../../image/products/p-2.jpg";
import productImage3 from "../../../../../image/products/p-3.jpg";
import productImage4 from "../../../../../image/products/p-4.jpg";
import productImage5 from "../../../../../image/products/p-5.jpg";

// Import các component con
import { ProductGallery } from "@/components/features/product/ProductGallery";
import { ProductInfo } from "@/components/features/product/ProductInfo";
import { ProductOrderForm } from "@/components/features/product/ProductOrderForm";
import { ProductSpecifications } from "@/components/features/product/ProductSpecifications";
import { ProductReviewsSection } from "@/components/features/product/ProductReviewsSection";

const PRODUCT_COLORS = [
  { id: "pink", name: "Pink", bgClass: "bg-[#E8A598]", image: productImage1 },
  {
    id: "space-gray",
    name: "Space Gray",
    bgClass: "bg-[#4B4846]",
    image: productImage2,
  },
  { id: "green", name: "Green", bgClass: "bg-[#D3E0D0]", image: productImage3 },
  {
    id: "silver",
    name: "Silver",
    bgClass: "bg-[#E5E6E8]",
    image: productImage4,
  },
  {
    id: "sky-blue",
    name: "Sky Blue",
    bgClass: "bg-[#5B7B94]",
    image: productImage5,
  },
];

const THUMBNAILS = [productImage3, productImage2, productImage5, productImage4];

export function ProductDetailView({ slug = "airpods-max" }: { slug?: string }) {
  const [selectedColor, setSelectedColor] = useState(PRODUCT_COLORS[0]);
  const [activeImage, setActiveImage] = useState(PRODUCT_COLORS[0].image);

  const handleSelectColor = (color: (typeof PRODUCT_COLORS)[0]) => {
    setSelectedColor(color);
    setActiveImage(color.image);
  };

  return (
    <div className="w-full bg-white py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Breadcrumbs */}
        <nav className="text-xs text-gray-500 font-medium mb-8 flex items-center flex-wrap gap-2">
          <Link href="/" className="hover:text-gray-800 transition-colors">
            Electronics
          </Link>
          <span>/</span>
          <Link
            href="/categories/audio"
            className="hover:text-gray-800 transition-colors"
          >
            Audio
          </Link>
          <span>/</span>
          <Link
            href="/categories/headphones"
            className="hover:text-gray-800 transition-colors"
          >
            Headphones
          </Link>
          <span>/</span>
          <span className="text-gray-500">Shop Headphones by type</span>
          <span>/</span>
          <span className="text-gray-900 font-bold">{slug}</span>
        </nav>

        {/* 2 Cột hiển thị */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <ProductGallery
              activeImage={activeImage}
              thumbnails={THUMBNAILS}
              onSelectImage={setActiveImage}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <ProductInfo
              name="Airpods- Max"
              description="A perfect balance of exhilarating high-fidelity audio and the effortless magic of AirPods."
              rating={5}
              reviewsCount={121}
              price={549}
              monthlyPrice={99.99}
            />
            <ProductOrderForm
              colors={PRODUCT_COLORS}
              selectedColor={selectedColor}
              onSelectColor={handleSelectColor}
              stockCount={12}
            />
          </div>
        </div>

        {/* Thông số kỹ thuật */}
        <ProductSpecifications />

        {/* Reviews & Discussion */}
        <ProductReviewsSection />
      </div>
    </div>
  );
}

export default ProductDetailView;
