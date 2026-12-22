import useSWR from "swr";
import api from "@/lib/axios";
import { readPage } from "@/app/models/api";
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

export const useGetBestDealsQuery = (input: BestDealsInput) => {
  return useSWR(
    [Get_Product_KEY, input],
    async ([key, input]) => {
      const response = await api.get<GetProductsWireResponse>(key, {
        params: input,
      });
      return readPage(response.data);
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

export const useGetProductsQuery = (input: GetProductsQueryParams | null) => {
  const params = input && Object.fromEntries(Object.entries(input).filter(
    ([, value]) => value !== undefined && value !== null && value !== "",
  ));
  return useSWR(
    params ? [API_ENDPOINTS.PRODUCTS.LIST, params] : null,
    async ([key, params]) => {
      const response = await api.get<GetProductsWireResponse>(key, {
        params,
      });
      return readPage(response.data);
    },
    {
      // Keep the previous page visible while the new page/filter request runs.
      // The clamp effect checks isValidating before using totalPages.
      keepPreviousData: true,
    },
  );
};
