import type {
  OrderStatus,
  OrderStatusMeta,
  ShippingAddressVN,
} from "@/app/models/OrderModel";

const STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDING: { label: "Chờ xác nhận", tone: "bg-warning-surface text-warning" },
  CONFIRMED: { label: "Đã xác nhận", tone: "bg-info-surface text-info" },
  SHIPPING: { label: "Đang giao", tone: "bg-primary-soft text-primary" },
  SHIPPED: { label: "Đang giao", tone: "bg-primary-soft text-primary" },
  PROCESSING: { label: "Đang xử lý", tone: "bg-info-surface text-info" },
  DELIVERED: { label: "Đã giao", tone: "bg-success-surface text-success" },
  CANCELLED: { label: "Đã hủy", tone: "bg-surface-inset text-ink-secondary" },
};

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  return (
    STATUS_META[status] ?? {
      label: status,
      tone: "bg-surface-inset text-ink-secondary",
    }
  );
}

export function canCancelOrder(status: OrderStatus | undefined): boolean {
  return status === "PENDING";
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
