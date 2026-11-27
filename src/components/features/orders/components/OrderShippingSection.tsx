import type { OrderResponse } from "@/app/models/OrderModel";
import { formatAddressVN } from "@/utils/orderHelper";

export function OrderShippingSection({ order }: { order: OrderResponse }) {
  const addr = formatAddressVN(order.shippingAddress);
  return (
    <div className="bg-white border rounded-3xl p-6 text-sm space-y-1">
      <h2 className="font-extrabold">Giao tới</h2>
      {addr.headline ? <p className="font-bold">{addr.headline}</p> : null}
      {addr.full ? <p className="text-gray-600">{addr.full}</p> : null}
      {order.note ? <p className="text-gray-500">Ghi chú: {order.note}</p> : null}
      {order.couponCode ? (
        <p className="text-gray-500">Coupon: {order.couponCode}</p>
      ) : null}
    </div>
  );
}
