import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { SWRConfig } from "swr";
import { afterEach, expect, it, vi } from "vitest";
import { flashSaleProducts, type FlashSaleResponse } from "@/app/models/FlashSaleModel";
import { useActiveFlashSales } from "@/hooks/useFlashSales";
import api from "@/lib/axios";
import { reply } from "./helpers";

const now = Date.parse("2026-12-04T12:00:00Z");

function campaign(): FlashSaleResponse {
  return {
    id: "sale-1",
    name: "Flash Sale",
    startTime: new Date(now - 1000).toISOString(),
    endTime: new Date(now + 5000).toISOString(),
    items: [{
      id: "offer-1", variantId: "v1", flashPrice: 100, quantity: 1, sold: 0,
      variant: {
        id: "v1", sku: "SKU1", stock: 1, price: "200", variantAttributes: {},
        product: {
          id: "p1", name: "Áo", slug: "ao", basePrice: 200,
          thumbnail: "/ao.webp", ratingAvg: 0, reviewCount: 0,
          cardSummary: {
            offer: { variantId: "v1", price: 100, regularPrice: 200, flashSaleItemId: "offer-1", image: null },
            hasPriceRange: false, availableVariantCount: 1, previewGroups: [],
          },
        },
      },
    }],
  };
}

afterEach(() => vi.useRealTimers());

it("deduplicates purchasable offers and excludes unavailable or mismatched offers", () => {
  const sale = campaign();
  const item = sale.items![0];
  const offer = item.variant!.product!.cardSummary!.offer;
  expect(flashSaleProducts([sale, sale], now)).toHaveLength(1);
  expect(flashSaleProducts([{ ...sale, items: [{ ...item, sold: item.quantity }] }], now)).toEqual([]);
  expect(flashSaleProducts([{ ...sale, items: [{ ...item, variant: { ...item.variant!, stock: 0 } }] }], now)).toEqual([]);
  expect(flashSaleProducts([{ ...sale, items: [{ ...item, id: "another-offer" }] }], now)).toEqual([]);
  offer.price = offer.regularPrice;
  expect(flashSaleProducts([sale], now)).toEqual([]);
});

it("removes expired products and refreshes the campaign list at expiry", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  const sales = [campaign()];
  let requests = 0;
  api.defaults.adapter = async (config) => {
    requests++;
    // Even a stale response must not bring the expired offer back.
    return reply(config, { success: true, data: sales });
  };
  const { result } = renderHook(useActiveFlashSales, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        {children}
      </SWRConfig>
    ),
  });
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  expect(result.current).toHaveLength(1);
  await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
  expect(result.current).toEqual([]);
  expect(requests).toBe(2);
});
