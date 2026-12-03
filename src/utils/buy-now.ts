import type { CreateOrderItemPayload } from "@/app/models/OrderModel";

export function buyNowHref({ variantId, quantity }: CreateOrderItemPayload) {
  return `/checkout?${new URLSearchParams({ variantId, quantity: String(quantity) })}`;
}

// Missing parameters mean cart checkout; malformed links must never fall back to the cart.
export function readBuyNow(
  params: Pick<URLSearchParams, "get" | "has">,
): CreateOrderItemPayload | null | false {
  if (!params.has("variantId") && !params.has("quantity")) return null;
  const variantId = params.get("variantId");
  const raw = params.get("quantity") ?? "";
  const quantity = Number(raw);
  if (
    !variantId ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(variantId) ||
    !/^[1-9]\d*$/.test(raw) ||
    quantity > 2147483647
  )
    return false;
  return { variantId, quantity };
}
