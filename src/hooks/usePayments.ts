"use client";

import useSWR from "swr";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import { privateKey, sessionConfig, assertSession, type PrivateKey } from "@/lib/private-session";
import { useSessionMutation } from "@/hooks/useSessionMutation";
import type { OrderPayment } from "@/app/models/OrderModel";
import { parsePaymentMethodsResponse, parseOrderPaymentResponse, parseMomoSessionResponse } from "@/utils/paymentHelper";

export function usePaymentMethods() {
  return useSWR(API_ENDPOINTS.PAYMENTS.METHODS, async (url) => {
    const { data } = await api.get<unknown>(url);
    return parsePaymentMethodsResponse(data);
  });
}

export function useOrderPayment(id: string | null) {
  const sessionId = useAuthStore((s) => s.sessionId);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  return useSWR<OrderPayment | null>(
    id && isHydrated && accessToken ? privateKey(sessionId, API_ENDPOINTS.PAYMENTS.ORDER(id)) : null,
    async ([, expected, url]: PrivateKey) => {
      const { data } = await api.get<unknown>(url, sessionConfig(expected));
      assertSession(expected);
      return parseOrderPaymentResponse(data);
    },
    { refreshInterval: (payment) => payment?.status === "PENDING" && payment.method !== "COD" ? 5000 : 0 },
  );
}

export function useStartMomo() {
  return useSessionMutation("start-momo", async (_key, id: string, expected) => {
    const { data } = await api.post<unknown>(API_ENDPOINTS.PAYMENTS.MOMO(id), undefined, sessionConfig(expected));
    return parseMomoSessionResponse(data);
  });
}
