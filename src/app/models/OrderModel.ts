export type PaymentMethod = "cod" | "vnpay" | "momo" | "card";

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

export interface CreateOrderPayload {
  couponCode?: string;
  shippingAddress: ShippingAddressVN;
  note?: string;
  items: CreateOrderItemPayload[];
  /** Chỉ lưu ở frontend/note — backend CreateOrderDto hiện chưa có field này */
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
  | "SHIPPING"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderResponse {
  id: string;
  orderCode: string;
  userId: string;
  status: OrderStatus;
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
