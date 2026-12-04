"use client";

import { useRef } from "react";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import { IProductItem } from "@/app/models/ProductModel";

export interface CarouselProductItem extends IProductItem {
  description?: string;
}

interface ProductCarouselSectionProps {
  title: string;
  products: CarouselProductItem[];
  appearance?: "light" | "flash";
}

export function ProductCarouselSection({
  title,
  products,
  appearance = "light",
}: ProductCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const element = scrollRef.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>("[data-carousel-card]");
    const step = card ? card.offsetWidth + 24 : element.clientWidth * 0.8;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      element.scrollBy({ left: step, behavior: "smooth" });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      element.scrollBy({ left: -step, behavior: "smooth" });
    }
  };

  const scrollbar =
    appearance === "flash"
      ? "[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.5)_rgba(255,255,255,0.12)] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/40"
      : "[scrollbar-width:thin] [scrollbar-color:#9ca3af_#f3f4f6] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-400 hover:[&::-webkit-scrollbar-thumb]:bg-gray-500";

  return (
    <section
      className={`w-full py-12 ${appearance === "flash" ? "bg-[#0b0b0b]" : "bg-white"}`}
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <h2
          className={`mb-8 text-2xl font-extrabold md:text-3xl ${
            appearance === "flash" ? "text-white" : "text-gray-900"
          }`}
        >
          {title}
        </h2>

        <div
          ref={scrollRef}
          tabIndex={0}
          role="region"
          aria-label={title}
          onKeyDown={onKeyDown}
          className={`flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003d29] ${scrollbar}`}
        >
          {products.map((product) => (
            <div
              key={product.id}
              data-carousel-card
              className="w-[78%] flex-shrink-0 snap-start sm:w-[260px] md:w-[280px]"
            >
              <ProductCard product={product} appearance={appearance} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
