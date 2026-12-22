import useSWR from "swr";
import api from "@/lib/axios";
import type { CategoryResponseDto } from "@/app/models/ProductModel";

import { API_ENDPOINTS } from "@/constants/endpoints";

type CategoriesPayload =
  | CategoryResponseDto[]
  | { data?: CategoryResponseDto[] }
  | { data?: { data?: CategoryResponseDto[] } };

const normalizeCategories = (payload: unknown): CategoryResponseDto[] => {
  if (Array.isArray(payload)) return payload as CategoryResponseDto[];
  if (payload && typeof payload === "object") {
    const p = payload as Record<string, unknown>;
    if (Array.isArray(p.data)) return p.data as CategoryResponseDto[];
    const nested = p.data as Record<string, unknown> | undefined;
    if (nested && Array.isArray(nested.data))
      return nested.data as CategoryResponseDto[];
  }
  return [];
};

export const useGetCategoriesQuery = () => {
  return useSWR(
    [API_ENDPOINTS.CATEGORIES.LIST],
    async ([key]) => {
      const response = await api.get<CategoriesPayload>(key);
      return normalizeCategories(response?.data);
    },
    { keepPreviousData: true },
  );
};

export function categoryQuery(slugOrId: string) {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(slugOrId)
    ? { category: slugOrId }
    : { categorySlug: slugOrId };
}
