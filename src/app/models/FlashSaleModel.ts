import type {
  IProductItem,
  ProductVariantResponseDto,
} from "./ProductModel";

export interface FlashSaleItemResponse {
  id: string;
  variantId: string;
  flashPrice: string | number;
  quantity: number;
  sold: number;
  variant?: ProductVariantResponseDto & {
    product?: IProductItem;
  };
}

export interface FlashSaleResponse {
  id: string;
  name: string;
  startTime: string | null;
  endTime: string | null;
  items?: FlashSaleItemResponse[];
}

/** Only advertise products whose displayed offer matches a purchasable sale item. */
export function flashSaleProducts(
  sales: FlashSaleResponse[] | undefined,
  now: number,
): IProductItem[] {
  const byId = new Map<string, IProductItem>();
  for (const sale of sales ?? []) {
    const start = Date.parse(sale.startTime ?? "");
    const end = Date.parse(sale.endTime ?? "");
    if (!(start <= now && now < end)) continue;
    for (const item of sale.items ?? []) {
      const variant = item.variant;
      const product = variant?.product;
      const offer = product?.cardSummary?.offer;
      if (
        !product || !offer || !variant || variant.stock <= 0 ||
        item.sold < 0 || item.sold >= item.quantity ||
        offer.variantId !== variant.id || offer.flashSaleItemId !== item.id ||
        offer.price >= offer.regularPrice
      ) continue;
      byId.set(product.id, product);
    }
  }
  return [...byId.values()];
}
