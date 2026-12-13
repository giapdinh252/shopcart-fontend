export type PaymentMethod = "COD" | "BANK_TRANSFER_SIM" | "MOMO";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  COD: "Thanh toán khi nhận hàng (COD)",
  BANK_TRANSFER_SIM: "Chuyển khoản mô phỏng",
  MOMO: "MoMo sandbox",
};

export interface OrderPayment {
  method: PaymentMethod;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  amount: number;
  reference: string;
  expiresAt: string | null;
  canStart: boolean;
  gatewayResultCode: number | null;
  hasLateReceipt?: boolean;
  hasAdditionalReceipt?: boolean;
  transactionId?: string | null;
  orderStatus: OrderStatus;
}

/** Chuẩn địa chỉ VN, khớp CreateAddressDto backend */
export interface ShippingAddressVN {
  receiverName: string;
  phoneNumber: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
  isDefault?: boolean;
}

export interface CreateOrderItemPayload {
  variantId: string;
  quantity: number;
}

export interface OrderQuotePayload {
  couponCode?: string;
  items: CreateOrderItemPayload[];
}

export interface OrderQuote {
  items: (CreateOrderItemPayload & {
    productName: string;
    sku: string;
    price: number;
    lineTotal: number;
    flashSaleItemId: string | null;
  })[];
  subTotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  couponCode: string | null;
}

export interface CreateOrderPayload extends OrderQuotePayload {
  shippingAddress: ShippingAddressVN;
  note?: string;
  expectedTotalAmount?: number;
  paymentMethod?: PaymentMethod;
}

export interface OrderItemResponse {
  id: string;
  variantId: string;
  productName: string;
  sku: string;
  price: string | number;
  quantity: number;
  variantsSnapshot?: Record<string, unknown>;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "SHIPPING"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderResponse {
  id: string;
  orderCode: string;
  userId: string;
  status: OrderStatus;
  paymentMethod?: PaymentMethod | null;
  subTotal: string | number;
  shippingFee: string | number;
  discountAmount: string | number;
  totalAmount: string | number;
  couponCode?: string | null;
  shippingAddress: ShippingAddressVN & Record<string, unknown>;
  note?: string | null;
  items: OrderItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface MyOrdersResponse {
  data: OrderResponse[];
  page: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages?: number;
}

export interface OrderStatusMeta {
  label: string;
  tone: string;
}
