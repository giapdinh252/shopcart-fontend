"use client";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type {
  AvailableCoupon,
  ValidateCouponPayload,
  ValidateCouponResponse,
} from "@/app/models/CouponModel";

function unwrap<T>(raw: unknown): T {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "data" in raw &&
    (raw as { data: unknown }).data !== undefined
  ) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

export function useValidateCoupon() {
  return useSWRMutation(
    API_ENDPOINTS.COUPONS.VALIDATE,
    async (key: string, { arg }: { arg: ValidateCouponPayload }) => {
      const res = await api.post(key, {
        code: arg.code.toUpperCase().trim(),
        orderTotal: arg.orderTotal,
      });
      return unwrap<ValidateCouponResponse>(res.data);
    },
  );
}

export function useAvailableCoupons(orderTotal?: number) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = isHydrated && !!accessToken;

  return useSWR<AvailableCoupon[]>(
    shouldFetch ? [API_ENDPOINTS.COUPONS.AVAILABLE, orderTotal ?? 0] : null,
    async ([key, total]) => {
      const res = await api.get(key, {
        params: total ? { orderTotal: total } : undefined,
      });
      const data = unwrap<AvailableCoupon[] | { data: AvailableCoupon[] }>(
        res.data,
      );
      if (Array.isArray(data)) return data;
      if (data && typeof data === "object" && "data" in data)
        return (data as { data: AvailableCoupon[] }).data;
      return [];
    },
  );
}
