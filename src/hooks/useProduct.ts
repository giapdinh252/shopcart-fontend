import useSWR from "swr";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import {
  BestDealsInput,
  GetProductDetailResponse,
  GetProductsQueryParams,
  GetProductsWireResponse,
  ProductResponseDto,
  ProductVariantResponseDto,
} from "@/app/models/ProductModel";

type VariantDetail = ProductVariantResponseDto & {
  product?: Pick<ProductResponseDto, "name" | "slug" | "thumbnail">;
};

export function useProductVariant(variantId: string | undefined) {
  return useSWR(
    variantId ? API_ENDPOINTS.VARIANTS.DETAIL(variantId) : null,
    async (url: string) => {
      const { data } = await api.get<{ data: VariantDetail }>(url);
      return data.data;
    },
    { shouldRetryOnError: false },
  );
}

const Get_Product_KEY = "/products/best-deals";

function normalizeProductsResponse(response: GetProductsWireResponse) {
  const { data, meta, ...flatMeta } = response;
  return { ...(meta ?? flatMeta), data };
}

export const useGetBestDealsQuery = (input: BestDealsInput) => {
  return useSWR(
    [Get_Product_KEY, input],
    async ([key, input]) => {
      const response = await api.get<GetProductsWireResponse>(key, {
        params: input,
      });
      return normalizeProductsResponse(response.data);
    },
    { keepPreviousData: true },
  );
};
const Get_Product_KEYT = "/products";
export const useGetDetailProductQuery = (slugOrId: string) => {
  return useSWR(
    slugOrId ? [Get_Product_KEYT, slugOrId] : null,
    async ([key, slugOrId]) => {
      const response = await api.get<GetProductDetailResponse>(
        `${key}/${slugOrId}`,
      );

      if (response && response.data) {
        return response.data;
      }
      return undefined;
    },
    { keepPreviousData: false },
  );
};

const GET_PRODUCTS_KEY = "/products";

export const useGetProductsQuery = (input: GetProductsQueryParams | null) => {
  return useSWR(
    input ? [GET_PRODUCTS_KEY, input] : null,
    async ([key, input]) => {
      const params = Object.fromEntries(
        Object.entries(input as Record<string, unknown>).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );
      const response = await api.get<GetProductsWireResponse>(key, {
        params,
      });
      return normalizeProductsResponse(response.data);
    },
    { keepPreviousData: true },
  );
};
