import useSWR from "swr";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type { CartDto } from "@/app/models/CartModel";

const fetcher = async (url: string) => {
  const res = await api.get(url);
  const body = res.data as { data?: CartDto } & CartDto;
  return (body.data ?? body) as CartDto;
};

export function useCart() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  // Chỉ fetch khi đã hydrate + có token -> tránh 401 + redirect /login ở trang public
  const shouldFetch = isHydrated && !!accessToken;

  const { data, error, isLoading, mutate } = useSWR<CartDto>(
    shouldFetch ? API_ENDPOINTS.CART.GET : null,
    fetcher,
  );

  const add = async (variantId: string, quantity = 1) => {
    const res = await api.post(API_ENDPOINTS.CART.ADD, { variantId, quantity });
    await mutate();
    return res.data;
  };

  const updateQty = async (id: string, quantity: number) => {
    const res = await api.patch(API_ENDPOINTS.CART.UPDATE(id), { quantity });
    await mutate();
    return res.data;
  };

  const remove = async (id: string) => {
    const res = await api.delete(API_ENDPOINTS.CART.REMOVE(id));
    await mutate();
    return res.data;
  };

  const clear = async () => {
    const res = await api.delete(API_ENDPOINTS.CART.CLEAR);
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
