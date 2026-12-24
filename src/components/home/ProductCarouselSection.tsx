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
      ? "[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.5)_rgba(255,255,255,0.12)] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:rounded-pill [&::-webkit-scrollbar-track]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-pill [&::-webkit-scrollbar-thumb]:bg-white/40"
      : "[scrollbar-width:thin] [scrollbar-color:var(--color-ink-muted)_var(--color-surface-inset)] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:rounded-pill [&::-webkit-scrollbar-track]:bg-surface-inset [&::-webkit-scrollbar-thumb]:rounded-pill [&::-webkit-scrollbar-thumb]:bg-ink-muted hover:[&::-webkit-scrollbar-thumb]:bg-ink";

  return (
    <section
      className={`w-full py-12 ${appearance === "flash" ? "bg-surface-flash" : "bg-surface"}`}
    >
      <div className="page-container">
        <h2
          className={`mb-8 text-2xl font-extrabold md:text-3xl ${
            appearance === "flash" ? "text-white" : "text-ink"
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
          className={`flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${scrollbar}`}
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
