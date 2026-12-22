import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig, unstable_serialize } from "swr";
import { expect, it } from "vitest";
import { useGetCategoriesQuery } from "@/hooks/useCategory";
import { useActiveFlashSales } from "@/hooks/useFlashSales";
import { useGetBestDealsQuery, useGetDetailProductQuery, useGetProductsQuery, useProductVariant } from "@/hooks/useProduct";
import api from "@/lib/axios";
import { reply } from "./helpers";

it("preserves catalog request URLs and SWR keys across shared fetchers", async () => {
  const cache = new Map();
  const requests: string[] = [];
  api.defaults.adapter = async config => {
    requests.push(config.url ?? "");
    return reply(config, { data: [] });
  };
  const filters = { page: 2, sortDesc: false, minPrice: 0, variantSize: "M" };
  renderHook(() => {
    useGetCategoriesQuery();
    useGetBestDealsQuery({ limit: 10 });
    useGetDetailProductQuery("ao");
    useGetProductsQuery({ ...filters, searchText: "" });
    useProductVariant("v1");
    useActiveFlashSales();
  }, {
    wrapper: ({ children }) => <SWRConfig value={{ provider: () => cache }}>{children}</SWRConfig>,
  });
  await waitFor(() => expect(requests.sort()).toEqual([
    "/categories", "/flash-sales/active", "/product-variants/v1",
    "/products", "/products/ao", "/products/best-deals",
  ]));
  for (const key of [
    ["/categories"], "/flash-sales/active", "/product-variants/v1",
    ["/products", filters], ["/products", "ao"], ["/products/best-deals", { limit: 10 }],
  ]) {
    expect(cache.has(unstable_serialize(key))).toBe(true);
  }
});
