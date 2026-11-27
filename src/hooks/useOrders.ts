"use client";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type {
  CreateOrderPayload,
  MyOrdersResponse,
  OrderResponse,
} from "@/app/models/OrderModel";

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

export function useCreateOrder() {
  return useSWRMutation(
    API_ENDPOINTS.ORDERS.CREATE,
    async (key: string, { arg }: { arg: CreateOrderPayload }) => {
      const { paymentMethod: _omit, ...dto } = arg;
      const res = await api.post(key, {
        ...dto,
        // Gửi kèm phương thức thanh toán trong note để sau này backend có field riêng không phải migrate data
        note: dto.note ?? (_omit && _omit !== "cod" ? `payment:${_omit}` : dto.note),
      });
      return unwrapOrder(res.data);
    },
  );
}

export function useMyOrders(page = 1, limit = 10) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = isHydrated && !!accessToken;

  return useSWR<MyOrdersResponse>(
    shouldFetch ? [API_ENDPOINTS.ORDERS.MINE, page, limit] : null,
    async ([key, pg, lm]: [string, number, number]) => {
      const res = await api.get(key, { params: { page: pg, limit: lm } });
      const body = res.data as
        | { data?: OrderResponse[] | MyOrdersResponse }
        | MyOrdersResponse;
      // Backend findAllByUser trả { data, page, itemsPerPage, totalItems } và qua interceptor thành { success, data, meta }
      if ("meta" in (body as object)) {
        const meta = (body as { meta: Omit<MyOrdersResponse, "data"> }).meta;
        const items = (body as { data: OrderResponse[] }).data;
        return { data: items, ...meta };
      }
      if (Array.isArray((body as { data?: unknown }).data)) {
        return {
          data: (body as { data: OrderResponse[] }).data,
          page: pg,
          itemsPerPage: lm,
          totalItems: (body as { data: OrderResponse[] }).data.length,
        };
      }
      return body as MyOrdersResponse;
    },
    { keepPreviousData: true },
  );
}

export function useOrderDetail(id: string | null) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  return useSWR<OrderResponse>(
    id && isHydrated && accessToken ? API_ENDPOINTS.ORDERS.DETAIL(id) : null,
    async (key: string) => {
      const res = await api.get(key);
      return unwrapOrder(res.data);
    },
  );
}

export function useCancelOrder() {
  return useSWRMutation(
    "cancel-order",
    async (_: string, { arg }: { arg: string }) => {
      const res = await api.post(API_ENDPOINTS.ORDERS.CANCEL(arg));
      return unwrapOrder(res.data);
    },
  );
}
