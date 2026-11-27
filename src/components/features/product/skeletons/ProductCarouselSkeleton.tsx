import { ProductCardSkeleton } from "@/components/features/product/skeletons/ProductCardSkeleton";

export function ProductCarouselSkeleton({ title }: { title: string }) {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
      {/* Tiêu đề giả lập */}
      <div className="h-7 w-64 bg-gray-200 rounded animate-pulse mb-6" />

      {/* Lưới sản phẩm chạy ngang hoặc grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
