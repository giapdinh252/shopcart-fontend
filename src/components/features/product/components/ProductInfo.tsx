import { Star, StarHalf } from "lucide-react";

interface ProductInfoProps {
  name: string;
  description: string;
  rating: number;
  reviewsCount: number;
  price: number;
  originalPrice?: number;
  brandName?: string;
  sku?: string;
  stock?: number;
  selectedSummary?: string;
}

const formatVND = (value: number) => {
  if (!Number.isFinite(value)) return "Liên hệ";
  return `${Math.round(value).toLocaleString("vi-VN")}₫`;
};

function RatingStars({ rating }: { rating: number }) {
  const safe = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.floor(safe);
  const hasHalf = safe - full >= 0.5;
  return (
    <div className="flex text-emerald-600">
      {[...Array(5)].map((_, i) => {
        if (i < full)
          return <Star key={i} className="w-3.5 h-3.5 fill-current" />;
        if (i === full && hasHalf)
          return (
            <span key={i} className="relative w-3.5 h-3.5 inline-block">
              <Star className="w-3.5 h-3.5 absolute inset-0 text-gray-300 fill-current" />
              <StarHalf className="w-3.5 h-3.5 absolute inset-0 fill-current" />
            </span>
          );
        return (
          <Star key={i} className="w-3.5 h-3.5 text-gray-300 fill-current" />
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
  brandName,
  sku,
  stock,
  selectedSummary,
}: ProductInfoProps) {
  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
          {name}
        </h1>
        {(sku || typeof stock === "number") && (
          <p className="text-xs text-gray-500 font-medium flex flex-wrap gap-x-3 gap-y-1">
            {sku && <span>SKU: {sku}</span>}
            {typeof stock === "number" && (
              <span className={stock > 0 ? "text-emerald-700" : "text-red-600"}>
                {stock > 0 ? `Còn ${stock} sản phẩm` : "Hết hàng"}
              </span>
            )}
          </p>
        )}
        {selectedSummary && (
          <p className="text-xs font-semibold text-gray-700">
            Đã chọn: <span className="text-gray-900">{selectedSummary}</span>
          </p>
        )}
        <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-md">
          {description}
        </p>

        <div className="flex items-center gap-1.5 pt-1">
          <RatingStars rating={rating} />
          <span className="text-xs text-gray-500 font-medium">
            {Number(rating).toFixed(1)} ({reviewsCount})
          </span>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div className="space-y-1">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-2xl md:text-3xl font-bold text-gray-900">
            {formatVND(price)}
          </span>
          {originalPrice && originalPrice > price && (
            <>
              <span className="text-base text-gray-400 line-through font-medium">
                {formatVND(originalPrice)}
              </span>
              <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                -{discount}%
              </span>
            </>
          )}
        </div>
        <p className="text-xs text-gray-500">
          Giá đã bao gồm VAT. Miễn phí vận chuyển cho đơn từ 500K.
        </p>
      </div>

      <hr className="border-gray-200" />
    </div>
  );
}
