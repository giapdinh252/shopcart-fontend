import { Star, StarHalf } from "lucide-react";
import { formatRating, formatVND } from "@/utils/format";

interface ProductInfoProps {
  name: string;
  description: string;
  rating: number;
  reviewsCount: number;
  price: number | undefined;
  discountPercent: number;
  originalPrice?: number;
  sku?: string;
  stock?: number;
  selectedSummary?: string;
}

function RatingStars({ rating }: { rating: number }) {
  const safe = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.floor(safe);
  const hasHalf = safe - full >= 0.5;
  return (
    <div className="flex text-success">
      {[...Array(5)].map((_, i) => {
        if (i < full)
          return <Star key={i} className="w-3.5 h-3.5 fill-current" />;
        if (i === full && hasHalf)
          return (
            <span key={i} className="relative w-3.5 h-3.5 inline-block">
              <Star className="w-3.5 h-3.5 absolute inset-0 text-line-strong fill-current" />
              <StarHalf className="w-3.5 h-3.5 absolute inset-0 fill-current" />
            </span>
          );
        return (
          <Star key={i} className="w-3.5 h-3.5 text-line-strong fill-current" />
        );
      })}
    </div>
  );
}

export function ProductInfo({
  name,
  description,
  rating,
  reviewsCount,
  price,
  originalPrice,
  discountPercent,
  sku,
  stock,
  selectedSummary,
}: ProductInfoProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
          {name}
        </h1>
        {(sku || typeof stock === "number") && (
          <p className="text-xs text-ink-muted font-medium flex flex-wrap gap-x-3 gap-y-1">
            {sku && <span>SKU: {sku}</span>}
            {typeof stock === "number" && (
              <span className={stock > 0 ? "text-success" : "text-danger"}>
                {stock > 0 ? `Còn ${stock} sản phẩm` : "Hết hàng"}
              </span>
            )}
          </p>
        )}
        {selectedSummary && (
          <p className="text-xs font-semibold text-ink-secondary">
            Đã chọn: <span className="text-ink">{selectedSummary}</span>
          </p>
        )}
        <p className="text-xs md:text-sm text-ink-secondary leading-relaxed max-w-md">
          {description}
        </p>

        <div className="flex items-center gap-1.5 pt-1">
          <RatingStars rating={rating} />
          <span className="text-xs text-ink-muted font-medium">
            {formatRating(rating)} ({reviewsCount})
          </span>
        </div>
      </div>

      <hr className="border-line" />

      <div className="space-y-1">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-2xl md:text-3xl font-bold text-ink">
            {formatVND(price, "Liên hệ")}
          </span>
          {originalPrice !== undefined && (
            <>
              <span className="text-base text-ink-muted line-through font-medium">
                {formatVND(originalPrice)}
              </span>
              <span className="rounded-pill bg-danger-surface px-2 py-1 text-xs font-bold text-danger">
                -{discountPercent}%
              </span>
            </>
          )}
        </div>
        <p className="text-xs text-ink-muted">
          Giá đã bao gồm VAT. Miễn phí vận chuyển cho đơn từ 500K.
        </p>
      </div>

      <hr className="border-line" />
    </div>
  );
}
