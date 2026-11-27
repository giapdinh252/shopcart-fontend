"use client";

import {
  useRef,
  useState,
  useEffect,
  MouseEvent as ReactMouseEvent,
} from "react";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import { IProductItem } from "@/app/models/ProductModel";

export interface CarouselProductItem extends IProductItem {
  description?: string;
}

interface ProductCarouselSectionProps {
  title: string;
  products: CarouselProductItem[];
}

export function ProductCarouselSection({
  title,
  products,
}: ProductCarouselSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [isDraggingContent, setIsDraggingContent] = useState(false);
  const [startX, setStartX] = useState(0);
  const [initialScrollLeft, setInitialScrollLeft] = useState(0);

  // 1. Cập nhật tiến trình khi cuộn
  const updateProgress = () => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      setScrollProgress(scrollLeft / maxScroll);
    }
  };

  // 2. Tính toán vị trí khi bấm hoặc kéo thanh ray
  const handleTrackMove = (clientX: number) => {
    if (!trackRef.current || !containerRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const trackWidth = rect.width;
    const thumbWidth = trackWidth * 0.25;

    const relativeX = clientX - rect.left - thumbWidth / 2;
    const maxTrackDistance = trackWidth - thumbWidth;

    const clampedX = Math.max(0, Math.min(relativeX, maxTrackDistance));
    const ratio = clampedX / maxTrackDistance;

    const maxScroll =
      containerRef.current.scrollWidth - containerRef.current.clientWidth;
    containerRef.current.scrollLeft = ratio * maxScroll;
  };

  const handleThumbMouseDown = (e: ReactMouseEvent) => {
    e.stopPropagation();
    setIsDraggingThumb(true);
  };

  const handleTrackClick = (e: ReactMouseEvent) => {
    handleTrackMove(e.clientX);
  };

  const handleContentMouseDown = (e: ReactMouseEvent) => {
    if (!containerRef.current) return;
    setIsDraggingContent(true);
    setStartX(e.pageX - containerRef.current.offsetLeft);
    setInitialScrollLeft(containerRef.current.scrollLeft);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingThumb) {
        e.preventDefault();
        handleTrackMove(e.clientX);
      } else if (isDraggingContent && containerRef.current) {
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startX) * 1.5;
        containerRef.current.scrollLeft = initialScrollLeft - walk;
      }
    };

    const handleMouseUp = () => {
      setIsDraggingThumb(false);
      setIsDraggingContent(false);
    };

    if (isDraggingThumb || isDraggingContent) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDraggingThumb, isDraggingContent, startX, initialScrollLeft]);

  return (
    <section className="w-full bg-white py-12 select-none">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Tiêu đề linh hoạt theo prop */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-8">
          {title}
        </h2>

        <div
          ref={containerRef}
          onScroll={updateProgress}
          onMouseDown={handleContentMouseDown}
          className={`flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
            isDraggingContent ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="min-w-[260px] sm:min-w-[280px] flex-shrink-0"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div
          ref={trackRef}
          onClick={handleTrackClick}
          className="mt-8 w-full h-[6px] bg-gray-200 rounded-full relative cursor-pointer flex items-center py-2"
        >
          <div
            onMouseDown={handleThumbMouseDown}
            className={`h-[4px] bg-gray-800 rounded-full absolute cursor-grab active:cursor-grabbing transition-transform ease-out ${
              isDraggingThumb ? "duration-0 scale-y-125" : "duration-75"
            }`}
            style={{
              width: "25%",
              left: `${scrollProgress * 75}%`,
            }}
          />
        </div>
      </div>
    </section>
  );
}
