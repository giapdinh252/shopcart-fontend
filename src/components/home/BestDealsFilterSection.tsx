"use client";

import { useState } from "react";
import type { StaticImageData } from "next/image";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import productImage1 from "../../../image/products/p-1.jpg";
import productImage2 from "../../../image/products/p-2.jpg";
import productImage3 from "../../../image/products/p-3.jpg";
import productImage4 from "../../../image/products/p-4.jpg";
import productImage5 from "../../../image/products/p-5.jpg";
import productImage6 from "../../../image/products/p-7.jpg";
import productImage7 from "../../../image/products/p-9.jpg";
export interface DealProduct {
  id: string;
  name: string;
  price: number;
  image: string | StaticImageData;
  rating: number;
  reviewsCount: number;
  category: string;
  description?: string;
}

const CATEGORY_TABS = [
  { id: "gadgets", label: "Gadgets" },
  { id: "fashion", label: "Fashion" },
  { id: "toys", label: "Toys" },
  { id: "education", label: "Education" },
  { id: "beauty", label: "Beauty" },
  { id: "travel", label: "Travel" },
  { id: "fitness", label: "Fitness" },
  { id: "furniture", label: "Furniture" },
  { id: "sneakers", label: "Sneakers" },
];

const DEAL_PRODUCTS: DealProduct[] = [
  // Hàng 1
  {
    id: "d1",
    name: "Laptop sleeve MacBook",
    price: 59.0,
    image: productImage1,
    description: "Organic Cotton, fairtrade certified",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d2",
    name: "AirPods Max",
    price: 559.0,
    image: productImage2,
    description: "A perfect balance of high-fidelity audio",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d3",
    name: "Flower Laptop Sleeve",
    price: 39.0,
    image: productImage3,
    description: "15 in. x 10 in. -Flap top closure",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d4",
    name: "Supreme Water Bottle",
    price: 59.0,
    image: productImage4,
    description: "Table with air purifier, stained venner/black",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },

  // Hàng 2
  {
    id: "d5",
    name: "Laptop sleeve MacBook",
    price: 59.0,
    image: productImage5,
    description: "Organic Cotton, fairtrade certified",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d6",
    name: 'Macbook pro 13"',
    price: 1099.0,
    image: productImage6,
    description: "256, 8 core GPU, 8 GB",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d7",
    name: "HomePod mini",
    price: 59.0,
    image: productImage7,
    description: "5 Colors Available",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
  {
    id: "d8",
    name: "Ipad Mini",
    price: 569.0,
    image: productImage4,
    description: "Table with air purifier, stained venner/black",
    rating: 5,
    reviewsCount: 121,
    category: "gadgets",
  },
];

export function BestDealsFilterSection() {
  const [activeTab, setActiveTab] = useState("gadgets");

  // Lọc sản phẩm theo tab đang bấm (hoặc hiển thị tất cả nếu chưa gán danh mục riêng)
  const filteredProducts = DEAL_PRODUCTS.filter(
    (product) => product.category === activeTab || activeTab === "gadgets",
  );

  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        {/* 1. Tiêu đề mục */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
          Todays Best Deals For You!
        </h2>

        {/* 2. Thanh lọc Tabs danh mục */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#003d29] text-white shadow-sm"
                    : "bg-white border border-gray-200 text-gray-700 hover:border-gray-400 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 3. Lưới sản phẩm 4 cột x 2 hàng */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={{ id: product.id, name: product.name, slug: product.id, basePrice: product.price, thumbnail: typeof product.image === "string" ? product.image : product.image?.src ?? "", ratingAvg: product.rating, reviewCount: product.reviewsCount }} />
          ))}
        </div>
      </div>
    </section>
  );
}
