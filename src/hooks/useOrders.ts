"use client";

import useSWR from "swr";
import { useSessionMutation } from "@/hooks/useSessionMutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import { assertSession, privateKey, sessionConfig } from "@/lib/private-session";
import type { PrivateKey } from "@/lib/private-session";
import type {
  CreateOrderPayload,
  MyOrdersResponse,
  OrderQuote,
  OrderQuotePayload,
  OrderResponse,
} from "@/app/models/OrderModel";

// --- Shared seam: chuẩn hóa shape backend, chỉ export hàm dùng chung ---
function unwrapOrder(raw: unknown): OrderResponse {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "data" in raw &&
    typeof (raw as { data: unknown }).data === "object" &&
    (raw as { data: unknown }).data !== null
  ) {
    return (raw as { data: OrderResponse }).data;
  }
  return raw as OrderResponse;
}

function buildPaymentNote(note: string | undefined, paymentMethod: CreateOrderPayload["paymentMethod"]): string | undefined {
  // Nợ backend: CreateOrderDto chưa có paymentMethod nên gửi kèm trong note.
  // Giữ đúng hành vi cũ: chỉ sinh "payment:..." khi note == null/undefined.
  return (
    note ?? (paymentMethod && paymentMethod !== "cod" ? `payment:${paymentMethod}` : undefined)
  );
}

function normalizeMyOrders(
  body: unknown,
  fallbackPage: number,
  fallbackLimit: number,
): MyOrdersResponse {
  if (typeof body === "object" && body !== null && "meta" in body) {
    const meta = (body as unknown as { meta: Omit<MyOrdersResponse, "data"> })
      .meta;
    const items =
      (body as unknown as { data: OrderResponse[] }).data ?? [];
    const totalItems = meta.totalItems ?? items.length;
    const itemsPerPage = meta.itemsPerPage ?? fallbackLimit;
    return {
      data: items,
      ...meta,
      itemsPerPage,
      totalItems,
      totalPages:
        meta.totalPages ?? Math.max(1, Math.ceil(totalItems / itemsPerPage)),
    };
  }
  if (
    typeof body === "object" &&
    body !== null &&
    "data" in body &&
    Array.isArray((body as { data?: unknown }).data)
  ) {
    const items = (body as { data: OrderResponse[] }).data;
    return {
      data: items,
      page: fallbackPage,
      itemsPerPage: fallbackLimit,
      totalItems: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / fallbackLimit)),
    };
  }
  const fallback = body as MyOrdersResponse;
  const totalItems = fallback.totalItems ?? fallback.data?.length ?? 0;
  const itemsPerPage = fallback.itemsPerPage ?? fallbackLimit;
  return {
    ...fallback,
    data: fallback.data ?? [],
    page: fallback.page ?? fallbackPage,
    itemsPerPage,
    totalItems,
    totalPages:
      fallback.totalPages ?? Math.max(1, Math.ceil(totalItems / itemsPerPage)),
  };
}

export function getOrderApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (typeof error === "object" && error !== null) {
    const res = (error as { response?: { data?: { message?: unknown } } })
      .response?.data?.message;
    if (typeof res === "string" && res) return res;
  }
  return fallback;
}

export function useOrderQuote(payload: OrderQuotePayload | null) {
  const sessionId = useAuthStore((s) => s.sessionId);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  return useSWR(
    payload && sessionId && accessToken && isHydrated
      ? (["private", sessionId, API_ENDPOINTS.ORDERS.QUOTE, payload] as const)
      : null,
    async ([, expected, url, request]) => {
      const res = await api.post<{ data: OrderQuote }>(url, request, sessionConfig(expected));
      assertSession(expected);
      return res.data.data;
    },
    { revalidateOnMount: true, dedupingInterval: 0, shouldRetryOnError: false },
  );
}

export function useCreateOrder() {
  return useSessionMutation(
    API_ENDPOINTS.ORDERS.CREATE,
    async (key, arg: CreateOrderPayload & { idempotencyKey?: string }, expected) => {
      const { paymentMethod, idempotencyKey, ...dto } = arg;
      const config = sessionConfig(expected);
      if (idempotencyKey) config.headers["Idempotency-Key"] = idempotencyKey;
      const res = await api.post(key, {
        ...dto,
        note: buildPaymentNote(dto.note, paymentMethod),
      }, config);
      return unwrapOrder(res.data);
    },
  );
}

export function useMyOrders(page = 1, limit = 10) {
  const sessionId = useAuthStore((s) => s.sessionId);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = isHydrated && !!accessToken;

  return useSWR<MyOrdersResponse>(
    shouldFetch && sessionId ? ["private", sessionId, API_ENDPOINTS.ORDERS.MINE, page, limit] : null,
    async ([, expected, key, pg, lm]: [string, string, string, number, number]) => {
      assertSession(expected);
      const res = await api.get(key, { ...sessionConfig(expected), params: { page: pg, limit: lm } });
      return normalizeMyOrders(res.data, pg, lm);
    },
  );
}

export function useOrderDetail(id: string | null) {
  const sessionId = useAuthStore((s) => s.sessionId);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  return useSWR<OrderResponse>(
    id && isHydrated && accessToken ? privateKey(sessionId, API_ENDPOINTS.ORDERS.DETAIL(id)) : null,
    async ([, expected, key]: PrivateKey) => {
      assertSession(expected);
      const res = await api.get(key, sessionConfig(expected));
      return unwrapOrder(res.data);
    },
  );
}

export function useCancelOrder() {
  return useSessionMutation(
    "cancel-order",
    async (_key, arg: string, expected) => {
      const res = await api.post(API_ENDPOINTS.ORDERS.CANCEL(arg), undefined, sessionConfig(expected));
      return unwrapOrder(res.data);
    },
  );
}
