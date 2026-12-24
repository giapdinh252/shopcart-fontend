import type { OrderResponse } from "@/app/models/OrderModel";
import { formatAddressVN } from "@/utils/orderHelper";

export function OrderShippingSection({ order }: { order: OrderResponse }) {
  const addr = formatAddressVN(order.shippingAddress);
  return (
    <div className="space-y-1 rounded-panel border border-line bg-surface p-5 text-sm sm:p-6">
      <h2 className="font-extrabold">Giao tới</h2>
      {addr.headline ? <p className="break-words font-bold">{addr.headline}</p> : null}
      {addr.full ? <p className="break-words text-ink-secondary">{addr.full}</p> : null}
      {order.note ? <p className="break-words text-ink-muted">Ghi chú: {order.note}</p> : null}
      {order.couponCode ? (
        <p className="break-words text-ink-muted">Mã giảm giá: {order.couponCode}</p>
      ) : null}
    </div>
  );
}
