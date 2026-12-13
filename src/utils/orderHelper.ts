import type {
  OrderStatus,
  OrderStatusMeta,
  ShippingAddressVN,
} from "@/app/models/OrderModel";

const STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDING: { label: "Chờ xác nhận", tone: "bg-amber-100 text-amber-800" },
  CONFIRMED: { label: "Đã xác nhận", tone: "bg-blue-100 text-blue-800" },
  SHIPPING: { label: "Đang giao", tone: "bg-purple-100 text-purple-800" },
  SHIPPED: { label: "Đang giao", tone: "bg-purple-100 text-purple-800" },
  PROCESSING: { label: "Đang xử lý", tone: "bg-blue-100 text-blue-800" },
  DELIVERED: { label: "Đã giao", tone: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Đã hủy", tone: "bg-gray-200 text-gray-600" },
};

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  return (
    STATUS_META[status] ?? { label: status, tone: "bg-gray-100 text-gray-800" }
  );
}

export function canCancelOrder(status: OrderStatus | undefined): boolean {
  return status === "PENDING";
}

export function calcLineTotal(
  price: string | number,
  quantity: number,
): number {
  return (Number(price) || 0) * (Number(quantity) || 0);
}

type FlexibleAddress = ShippingAddressVN & Record<string, unknown>;

function readStringField(
  addr: FlexibleAddress | undefined,
  key: string,
): string {
  if (!addr) return "";
  const v: unknown = addr[key as keyof FlexibleAddress];
  return typeof v === "string" ? v : "";
}

export function formatAddressVN(addr: FlexibleAddress | undefined): {
  headline: string;
  full: string;
} {
  if (!addr) return { headline: "", full: "" };
  const receiverName = readStringField(addr, "receiverName");
  const phoneNumber = readStringField(addr, "phoneNumber");
  const headline = [receiverName, phoneNumber].filter(Boolean).join(" • ");
  const full = [
    readStringField(addr, "detailAddress"),
    readStringField(addr, "ward"),
    readStringField(addr, "district"),
    readStringField(addr, "province"),
  ]
    .filter(Boolean)
    .join(", ");
  return { headline, full };
}
