import { Suspense } from "react";
import CheckoutView from "@/components/features/checkout/CheckoutView";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải thanh toán...</div>}>
      <CheckoutView />
    </Suspense>
  );
}
