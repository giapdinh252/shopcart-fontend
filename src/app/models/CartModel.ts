import type { VariantDetail } from "./ProductModel";

export interface CartItemDto {
  id: string;
  cartId?: string;
  variantId: string;
  quantity: number;
  variant?: VariantDetail;
}

export interface CartDto {
  id: string;
  userId: string;
  items: CartItemDto[];
}

export interface EnrichedCartItem extends CartItemDto {
  name: string;
  image: string;
  price: number | undefined;
  lineTotal: number | undefined;
  originalPrice?: number;
  sku: string;
  stock: number;
  variantLabel: string;
}
