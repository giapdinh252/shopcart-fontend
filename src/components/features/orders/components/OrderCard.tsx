import Link from "next/link";
import type { OrderResponse } from "@/app/models/OrderModel";
import { formatDateVI, formatVND } from "@/utils/format";
import { OrderStatusBadge } from "./OrderStatusBadge";

export function OrderCard({ order }: { order: OrderResponse }) {
  return (
    <Link
      href={`/orders/${order.id}`}
      className="block bg-white border rounded-3xl p-5 hover:shadow"
    >
      <div className="flex justify-between items-center">
        <p className="font-bold">{order.orderCode}</p>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {formatDateVI(order.createdAt)} • {order.items?.length ?? 0} sản phẩm
      </p>
      <p className="font-extrabold mt-2">{formatVND(order.totalAmount)}</p>
    </Link>
  );
}
