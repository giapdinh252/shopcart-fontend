import { ProductGridSkeleton } from "@/components/features/product/skeletons/ProductGridSkeleton";

export function CategorySkeleton() {
  return (
    <div className="w-full bg-white py-6 md:py-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="animate-pulse space-y-8">
          <div className="h-[220px] md:h-[280px] rounded-2xl md:rounded-3xl bg-gray-100" />
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
