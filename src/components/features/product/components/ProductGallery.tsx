import { useEffect, useRef, useState } from "react";
import Image, { StaticImageData } from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dedupeImages } from "@/utils/productHelper";

interface ProductGalleryProps {
  activeImage: string | StaticImageData;
  thumbnails: (string | StaticImageData)[];
  productName?: string;
  discountPercent?: number;
  outOfStock?: boolean;
  onSelectImage: (img: string | StaticImageData) => void;
}

export function ProductGallery({
  activeImage,
  thumbnails,
  productName = "Product",
  discountPercent = 0,
  outOfStock = false,
  onSelectImage,
}: ProductGalleryProps) {
  const images = dedupeImages(
    thumbnails && thumbnails.length > 0
      ? thumbnails
      : activeImage
        ? [activeImage]
        : [],
  );
  const activeIndex = Math.max(
    0,
    images.findIndex((img) => img === activeImage),
  );
  const [zoomed, setZoomed] = useState(false);
  const thumbListRef = useRef<HTMLDivElement>(null);
  const activeThumbRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex]);

  const goTo = (dir: 1 | -1) => {
    if (images.length <= 1) return;
    const next = (activeIndex + dir + images.length) % images.length;
    onSelectImage(images[next]);
  };

  if (images.length === 0) {
    return (
      <div className="relative w-full aspect-square bg-surface-muted rounded-panel flex items-center justify-center text-sm text-ink-muted">
        Chưa có hình ảnh
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="relative w-full aspect-square bg-surface-muted rounded-panel overflow-hidden flex items-center justify-center p-8 group cursor-zoom-in"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
      >
        <Image
          src={activeImage || images[0]}
          alt={`${productName} - ảnh ${activeIndex + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority
          className={`object-contain p-6 transition-transform duration-300 ${
            zoomed ? "scale-125" : "scale-100"
          }`}
        />

        {discountPercent > 0 && (
          <span className="absolute top-4 left-4 bg-danger-solid text-white text-xs font-bold px-3 py-1.5 rounded-pill">
            -{discountPercent}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-4 right-4 bg-ink text-white text-xs font-bold px-3 py-1.5 rounded-pill">
            Hết hàng
          </span>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={(e) => {
                e.stopPropagation();
                goTo(-1);
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-pill bg-white/90 shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-surface"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Ảnh tiếp"
              onClick={(e) => {
                e.stopPropagation();
                goTo(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-pill bg-white/90 shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-surface"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div
          ref={thumbListRef}
          className="flex gap-3 overflow-x-auto pb-1 pt-1 snap-x snap-mandatory scrollbar-hide"
        >
          {images.map((thumbSrc, index) => {
            const isSelected = thumbSrc === activeImage;
            return (
              <button
                key={`${String(thumbSrc).slice(0, 32)}-${index}`}
                ref={isSelected ? activeThumbRef : undefined}
                type="button"
                onClick={() => onSelectImage(thumbSrc)}
                aria-label={`Xem ảnh ${index + 1}`}
                aria-current={isSelected}
                className={`relative aspect-square w-[72px] h-[72px] md:w-[88px] md:h-[88px] shrink-0 snap-start rounded-card bg-surface-muted overflow-hidden p-2 transition-all border-2 ${
                  isSelected
                    ? "border-primary"
                    : "border-transparent hover:border-line-strong"
                }`}
              >
                <Image
                  src={thumbSrc}
                  alt={`${productName} - thumbnail ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-contain p-2"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
