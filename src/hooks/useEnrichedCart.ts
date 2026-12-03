"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useCart } from "./useCart";
import type { EnrichedCartItem } from "@/app/models/CartModel";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

type VariantDetail = ProductVariantResponseDto & {
  product?: { id: string; name: string; slug: string; thumbnail?: string; basePrice?: string | number };
};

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
              const res = await api.get(API_ENDPOINTS.VARIANTS.DETAIL(id));
              const body = res.data as { data?: VariantDetail } & VariantDetail;
              const v = (body.data ?? body) as VariantDetail;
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
    const price = Number(v?.price ?? 0);
    const originalPrice = v?.originalPrice ? Number(v.originalPrice) : undefined;
    const image =
      (Array.isArray(v?.images) && v.images[0]) ||
      v?.image ||
      v?.thumbnail ||
      (v?.product?.thumbnail ?? "");
    return {
      ...item,
      name: v?.product?.name ?? v?.sku ?? "Sản phẩm",
      image: (image as string) || "",
      price,
      originalPrice,
      sku: v?.sku ?? "",
      stock: v?.stock ?? 99,
      variantLabel: variantLabel(v?.variantAttributes as Record<string, unknown>),
      variant: v as EnrichedCartItem["variant"],
    };
  });

  const subTotal = enriched.reduce((s, i) => s + i.price * i.quantity, 0);

  return { ...cart, enriched, subTotal, loadingDetails };
}
