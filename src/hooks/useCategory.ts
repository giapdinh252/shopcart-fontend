import useSWR from "swr";
import api from "@/lib/axios";
import type { CategoryResponseDto } from "@/app/models/ProductModel";

const GET_CATEGORIES_KEY = "/categories";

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
    [GET_CATEGORIES_KEY],
    async ([key]) => {
      const response = await api.get<CategoriesPayload>(key);
      return normalizeCategories(response?.data);
    },
    { keepPreviousData: true },
  );
};

export const resolveCategoryId = (
  categories: CategoryResponseDto[] = [],
  slugOrId: string,
): number | null => {
  if (!slugOrId) return null;
  // Slug là số -> dùng trực tiếp làm ID number
  if (/^\d+$/.test(slugOrId)) return Number(slugOrId);
  const found = categories.find(
    (c) => c.slug === slugOrId || String(c.id) === slugOrId,
  );
  if (!found) return null;
  const numericId = Number(found.id);
  return Number.isFinite(numericId) ? numericId : null;
};
