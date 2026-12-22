import useSWR from "swr";
import api from "@/lib/axios";
import { readPage } from "@/app/models/api";
import { API_ENDPOINTS } from "@/constants/endpoints";
import {
  BestDealsInput,
  GetProductDetailResponse,
  GetProductsQueryParams,
  GetProductsWireResponse,
} from "@/app/models/ProductModel";
import { fetchVariant } from "@/app/models/product-variant";

export function useProductVariant(variantId: string | undefined) {
  return useSWR(
    variantId ? API_ENDPOINTS.VARIANTS.DETAIL(variantId) : null,
    fetchVariant,
    { shouldRetryOnError: false },
  );
}

async function fetchProductPage([url, params]: readonly [string, GetProductsQueryParams]) {
  const response = await api.get<GetProductsWireResponse>(url, { params });
  return readPage(response.data);
}

export const useGetBestDealsQuery = (input: BestDealsInput) => {
  return useSWR(
    [API_ENDPOINTS.PRODUCTS.BEST_DEALS, input] as const,
    fetchProductPage,
    { keepPreviousData: true },
  );
};

export const useGetDetailProductQuery = (slugOrId: string) => {
  return useSWR(
    slugOrId ? [API_ENDPOINTS.PRODUCTS.LIST, slugOrId] : null,
    async ([, id]) => {
      const response = await api.get<GetProductDetailResponse>(API_ENDPOINTS.PRODUCTS.DETAIL(id));
      return response.data;
    },
    { keepPreviousData: false },
  );
};

export const useGetProductsQuery = (input: GetProductsQueryParams | null) => {
  const params = input && Object.fromEntries(Object.entries(input).filter(
    ([, value]) => value !== undefined && value !== null && value !== "",
  ));
  return useSWR(
    params ? [API_ENDPOINTS.PRODUCTS.LIST, params] as const : null,
    fetchProductPage,
    { keepPreviousData: true },
  );
};
