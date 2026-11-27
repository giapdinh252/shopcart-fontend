import { Suspense } from "react";
import OrdersView from "@/components/features/orders/views/OrdersView";
import { OrdersSkeleton } from "@/components/features/orders/skeletons/OrdersSkeleton";

export default function Page() {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersView />
    </Suspense>
  );
}
