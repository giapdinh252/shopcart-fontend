"use client";

import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useCart } from "./useCart";
import { calcLineTotal, parseAmount } from "@/utils/format";
import type { EnrichedCartItem } from "@/app/models/CartModel";
import type { VariantDetail } from "@/app/models/ProductModel";
import { fetchVariant } from "@/app/models/product-variant";

function variantLabel(attrs?: Record<string, unknown>): string {
  if (!attrs) return "";
  return Object.values(attrs).filter(Boolean).join(" / ");
}

export function useEnrichedCart(enabled = true) {
  const cart = useCart(enabled);
  const [details, setDetails] = useState<Record<string, VariantDetail>>({});
  const [loadingDetails, setLoadingDetails] = useState(false);

  const items = cart.items;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!items.length) {
        setDetails({});
        return;
      }
      setLoadingDetails(true);
      try {
        const missing = items
          .map((i) => i.variantId)
          .filter((id) => id && !details[id]);
        const unique = [...new Set(missing)];
        if (!unique.length) return;
        const results = await Promise.all(
          unique.map(async (id) => {
            try {
              const v = await fetchVariant(API_ENDPOINTS.VARIANTS.DETAIL(id));
              return [id, v] as const;
            } catch {
              return null;
            }
          }),
        );
        if (cancelled) return;
        setDetails((prev) => {
          const next = { ...prev };
          for (const r of results) if (r) next[r[0]] = r[1];
          return next;
        });
      } finally {
        if (!cancelled) setLoadingDetails(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => i.variantId).join(","), items.length]);

  const enriched: EnrichedCartItem[] = items.map((item) => {
    const v = details[item.variantId] ?? item.variant;
    const price = parseAmount(v?.price);
    const originalPrice = parseAmount(v?.originalPrice);
    const image =
      (Array.isArray(v?.images) && v.images[0]) ||
      v?.image ||
      v?.thumbnail ||
      (v?.product?.thumbnail ?? "");
    return {
      ...item,
      name: v?.product?.name ?? v?.sku ?? "Sản phẩm",
      image,
      price,
      lineTotal: calcLineTotal(price, item.quantity),
      originalPrice,
      sku: v?.sku ?? "",
      stock: v?.stock ?? 99,
      variantLabel: variantLabel(v?.variantAttributes),
      variant: v,
    };
  });

  const subTotal = enriched.reduce<number | undefined>((sum, item) =>
    sum === undefined || item.lineTotal === undefined ? undefined : sum + item.lineTotal, 0);

  return { ...cart, enriched, subTotal, loadingDetails };
}
