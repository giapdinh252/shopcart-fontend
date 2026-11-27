import { Suspense } from "react";
import OrderDetailView from "@/components/features/orders/views/OrderDetailView";
import { OrderDetailSkeleton } from "@/components/features/orders/skeletons/OrderDetailSkeleton";

export default function Page() {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailView />
    </Suspense>
  );
}
