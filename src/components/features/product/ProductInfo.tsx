import { Star } from "lucide-react";

interface ProductInfoProps {
  name: string;
  description: string;
  rating: number;
  reviewsCount: number;
  price: number;
  monthlyPrice: number;
}

export function ProductInfo({
  name,
  description,
  rating,
  reviewsCount,
  price,
  monthlyPrice,
}: ProductInfoProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
          {name}
        </h1>
        <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-md">
          {description}
        </p>

        <div className="flex items-center gap-1.5 pt-1">
          <div className="flex text-emerald-600">
            {[...Array(rating)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">
            ({reviewsCount})
          </span>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div className="space-y-1">
        <div className="text-2xl md:text-3xl font-bold text-gray-900">
          ${price.toFixed(2)}{" "}
          <span className="font-semibold text-lg text-gray-700">
            or {monthlyPrice}/month
          </span>
        </div>
        <p className="text-xs text-gray-500">
          Suggested payments with 6 months special financing
        </p>
      </div>

      <hr className="border-gray-200" />
    </div>
  );
}
