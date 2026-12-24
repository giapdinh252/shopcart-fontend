import { getOrderStatusMeta } from "@/utils/orderHelper";
import type { OrderStatus } from "@/app/models/OrderModel";
import { Badge } from "@/components/common/Badge";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = getOrderStatusMeta(status);
  return <Badge className={meta.tone}>{meta.label}</Badge>;
}
