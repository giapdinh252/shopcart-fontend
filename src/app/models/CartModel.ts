import type { ProductVariantResponseDto } from "./ProductModel";

export interface CartItemDto {
  id: string;
  cartId?: string;
  variantId: string;
  quantity: number;
  variant?: ProductVariantResponseDto & {
    product?: { id: string; name: string; slug: string; thumbnail?: string };
  };
}

export interface CartDto {
  id: string;
  userId: string;
  items: CartItemDto[];
}

export interface EnrichedCartItem extends CartItemDto {
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  sku: string;
  stock: number;
  variantLabel: string;
}
