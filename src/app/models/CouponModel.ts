export interface ValidateCouponPayload {
  code: string;
  orderTotal: number;
}

export interface ValidateCouponResponse {
  valid: boolean;
  code: string;
  couponId?: string;
  discountAmount: number;
  orderTotal: number;
  finalTotal?: number;
  message?: string;
}

export interface AvailableCoupon {
  id: string;
  code: string;
  discountType?: string;
  discountValue?: number | string;
  minOrderValue?: number | string;
  maxDiscount?: number | string | null;
  description?: string;
}
