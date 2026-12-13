import type { OrderPayment, OrderStatus, PaymentMethod } from "@/app/models/OrderModel";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMethod(value: unknown): value is PaymentMethod {
  return value === "COD" || value === "BANK_TRANSFER_SIM" || value === "MOMO";
}

function isStatus(value: unknown): value is OrderPayment["status"] {
  return value === "PENDING" || value === "SUCCESS" || value === "FAILED" || value === "REFUNDED";
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return value === "PENDING" || value === "CONFIRMED" || value === "PROCESSING" ||
    value === "SHIPPED" || value === "SHIPPING" || value === "DELIVERED" || value === "CANCELLED";
}

function invalid(): never {
  throw new Error("Dữ liệu thanh toán không hợp lệ. Vui lòng thử lại.");
}

export function parsePaymentMethodsResponse(body: unknown): PaymentMethod[] {
  if (!record(body) || !Array.isArray(body.data) || !body.data.every(isMethod) || !body.data.includes("COD")) {
    return invalid();
  }
  return [...new Set(body.data)];
}

export function parseOrderPaymentResponse(body: unknown): OrderPayment | null {
  if (!record(body)) return invalid();
  if (body.data === null) return null;
  const value = body.data;
  if (!record(value) || !isMethod(value.method) || !isStatus(value.status) ||
    typeof value.amount !== "number" || !Number.isFinite(value.amount) || value.amount < 0 ||
    typeof value.reference !== "string" || !value.reference.trim() ||
    !(value.expiresAt === null || (typeof value.expiresAt === "string" && Number.isFinite(Date.parse(value.expiresAt)))) ||
    typeof value.canStart !== "boolean" || !isOrderStatus(value.orderStatus) ||
    !(value.gatewayResultCode === null || (typeof value.gatewayResultCode === "number" && Number.isSafeInteger(value.gatewayResultCode) && value.gatewayResultCode >= 0)) ||
    !(value.hasLateReceipt === undefined || typeof value.hasLateReceipt === "boolean") ||
    !(value.hasAdditionalReceipt === undefined || typeof value.hasAdditionalReceipt === "boolean") ||
    !(value.transactionId === undefined || value.transactionId === null || typeof value.transactionId === "string")) {
    return invalid();
  }
  return {
    method: value.method, status: value.status, amount: value.amount,
    reference: value.reference, expiresAt: value.expiresAt, canStart: value.canStart,
    orderStatus: value.orderStatus, gatewayResultCode: value.gatewayResultCode,
    hasLateReceipt: value.hasLateReceipt, hasAdditionalReceipt: value.hasAdditionalReceipt, transactionId: value.transactionId,
  };
}

export function parseMomoSessionResponse(body: unknown): string {
  if (!record(body) || !record(body.data) || typeof body.data.payUrl !== "string") return invalid();
  try {
    const url = new URL(body.data.payUrl);
    if (url.origin === "https://test-payment.momo.vn" && !url.username && !url.password) return url.href;
  } catch {
    // Do not navigate to malformed or unexpected gateway URLs.
  }
  return invalid();
}
