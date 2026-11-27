import { Suspense } from "react";
import CartView from "@/components/features/cart/CartView";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải giỏ hàng...</div>}>
      <CartView />
    </Suspense>
  );
}
