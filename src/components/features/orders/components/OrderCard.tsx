import Link from "next/link";
import type { OrderResponse } from "@/app/models/OrderModel";
import { formatDateVI, formatVND } from "@/utils/format";
import { OrderStatusBadge } from "./OrderStatusBadge";

export function OrderCard({ order }: { order: OrderResponse }) {
  return (
    <Link
      href={`/orders/${order.id}`}
      className="block rounded-panel border border-line bg-surface p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 break-words font-bold">{order.orderCode}</p>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        {formatDateVI(order.createdAt)} • {order.items?.length ?? 0} sản phẩm
      </p>
      <p className="font-extrabold mt-2">{formatVND(order.totalAmount)}</p>
    </Link>
  );
}
