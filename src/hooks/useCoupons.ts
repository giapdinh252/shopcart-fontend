"use client";

import useSWR from "swr";
import { useSessionMutation } from "@/hooks/useSessionMutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import { assertSession, sessionConfig } from "@/lib/private-session";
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
  return useSessionMutation(
    API_ENDPOINTS.COUPONS.VALIDATE,
    async (key, arg: ValidateCouponPayload, expected) => {
      const res = await api.post(key, {
        code: arg.code.toUpperCase().trim(),
        orderTotal: arg.orderTotal,
      }, sessionConfig(expected));
      return unwrap<ValidateCouponResponse>(res.data);
    },
  );
}

export function useAvailableCoupons(orderTotal?: number, enabled = true) {
  const sessionId = useAuthStore((s) => s.sessionId);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = enabled && isHydrated && !!accessToken;

  return useSWR<AvailableCoupon[]>(
    shouldFetch && sessionId ? ["private", sessionId, API_ENDPOINTS.COUPONS.AVAILABLE, orderTotal ?? 0] : null,
    async ([, expected, key, total]: [string, string, string, number]) => {
      assertSession(expected);
      const res = await api.get(key, {
        ...sessionConfig(expected),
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
