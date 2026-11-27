import { getOrderStatusMeta } from "@/utils/orderHelper";
import type { OrderStatus } from "@/app/models/OrderModel";
import { cn } from "@/utils/cn";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = getOrderStatusMeta(status);
  return (
    <span
      className={cn(
        "text-xs font-bold px-3 py-1 rounded-full",
        meta.tone,
      )}
    >
      {meta.label}
    </span>
  );
}
