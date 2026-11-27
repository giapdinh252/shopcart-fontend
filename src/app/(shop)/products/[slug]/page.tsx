import { Suspense } from "react";
import ProductDetailView from "@/components/features/product/views/ProductDetailView";
import { ProductDetailSkeleton } from "@/components/features/product/skeletons/ProductDetailSkeleton";

export default function Page() {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailView />
    </Suspense>
  );
}
