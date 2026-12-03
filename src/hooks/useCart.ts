import useSWR from "swr";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type { CartDto } from "@/app/models/CartModel";
import {
  assertSession,
  privateKey,
  sessionConfig,
} from "@/lib/private-session";
import type { PrivateKey } from "@/lib/private-session";

const fetcher = async ([, sessionId, url]: PrivateKey) => {
  assertSession(sessionId);
  const res = await api.get(url, sessionConfig(sessionId));
  const body = res.data as { data?: CartDto } & CartDto;
  return (body.data ?? body) as CartDto;
};

export function useCart(enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const sessionId = useAuthStore((s) => s.sessionId);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  // Chỉ fetch khi đã hydrate + có token -> tránh 401 + redirect /login ở trang public
  const shouldFetch = enabled && isHydrated && !!accessToken;

  const { data, error, isLoading, mutate } = useSWR<CartDto>(
    shouldFetch ? privateKey(sessionId, API_ENDPOINTS.CART.GET) : null,
    fetcher,
  );

  const add = async (variantId: string, quantity = 1) => {
    assertSession(sessionId);
    const res = await api.post(
      API_ENDPOINTS.CART.ADD,
      { variantId, quantity },
      sessionConfig(sessionId),
    );
    assertSession(sessionId);
    await mutate();
    return res.data;
  };

  const updateQty = async (id: string, quantity: number) => {
    assertSession(sessionId);
    const res = await api.patch(
      API_ENDPOINTS.CART.UPDATE(id),
      { quantity },
      sessionConfig(sessionId),
    );
    assertSession(sessionId);
    await mutate();
    return res.data;
  };

  const remove = async (id: string) => {
    assertSession(sessionId);
    const res = await api.delete(
      API_ENDPOINTS.CART.REMOVE(id),
      sessionConfig(sessionId),
    );
    assertSession(sessionId);
    await mutate();
    return res.data;
  };

  const clear = async () => {
    assertSession(sessionId);
    const res = await api.delete(
      API_ENDPOINTS.CART.CLEAR,
      sessionConfig(sessionId),
    );
    assertSession(sessionId);
    await mutate();
    return res.data;
  };

  const count =
    data?.items?.reduce((sum, i) => sum + (i.quantity || 0), 0) ?? 0;

  return {
    cart: data,
    items: data?.items ?? [],
    count,
    error,
    isLoading: shouldFetch ? isLoading : false,
    mutate,
    add,
    updateQty,
    remove,
    clear,
  };
}
