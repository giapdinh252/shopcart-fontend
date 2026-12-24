import { ProductGridSkeleton } from "@/components/features/product/skeletons/ProductGridSkeleton";

export function CategorySkeleton() {
  return (
    <div className="w-full bg-surface py-6 md:py-8">
      <div className="page-container">
        <div className="animate-pulse space-y-8">
          <div className="h-[220px] rounded-card bg-surface-inset md:h-[280px] md:rounded-panel" />
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
