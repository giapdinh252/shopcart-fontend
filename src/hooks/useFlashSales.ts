import { useEffect, useState } from "react";
import useSWR from "swr";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { flashSaleProducts, type FlashSaleResponse } from "@/app/models/FlashSaleModel";

export function useActiveFlashSales() {
  const [expiryTime, setExpiryTime] = useState(0);
  const { data, mutate } = useSWR(
    API_ENDPOINTS.FLASH_SALES.ACTIVE,
    async (url: string) => {
      const res = await api.get<{ data?: FlashSaleResponse[] }>(url);
      return {
        sales: Array.isArray(res.data?.data) ? res.data.data : [],
        fetchedAt: Date.now(),
      };
    },
    { shouldRetryOnError: false },
  );
  const now = Math.max(expiryTime, data?.fetchedAt ?? 0);

  useEffect(() => {
    const nextExpiry = (data?.sales ?? []).reduce((nearest, sale) => {
      const end = Date.parse(sale.endTime ?? "");
      return end > now ? Math.min(nearest, end) : nearest;
    }, Infinity);
    if (!Number.isFinite(nextExpiry)) return;

    const delay = Math.min(Math.max(0, nextExpiry - Date.now()), 2_147_483_647);
    const timer = setTimeout(() => {
      const current = Date.now();
      setExpiryTime(current);
      if (current >= nextExpiry) void mutate();
    }, delay);
    return () => clearTimeout(timer);
  }, [data, mutate, now]);

  return flashSaleProducts(data?.sales, now);
}
