import { Suspense } from "react";
import OrdersView from "@/components/features/orders/OrdersView";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải đơn hàng...</div>}>
      <OrdersView />
    </Suspense>
  );
}
