import { Suspense } from "react";
import OrderDetailView from "@/components/features/orders/OrderDetailView";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải chi tiết đơn...</div>}>
      <OrderDetailView />
    </Suspense>
  );
}
