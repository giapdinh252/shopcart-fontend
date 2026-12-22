export type MutationInput<InputModel> = {
  arg: InputModel;
};
export interface PaginationInputModel {
  search?: string;
  page: number;
  limit: number;
  category?: string;
  brand?: string;
  slug?: string;
  minPrice?: number;
  maxPrice?: number;
  filters?: Record<string, string | string[] | number>;
  sortBy?: string;
  sortDesc?: boolean;
}

export interface PaginationResultModel {
  page: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
export interface ResultDetailResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
export interface ApiDataResponsePagedList<T> extends PaginationResultModel {
  data: T[];
}

export type PagedWireResponse<T> = {
  data: T[];
  success?: boolean;
  meta?: PaginationResultModel | null;
} & Partial<PaginationResultModel>;

export function readPage<T>(response: PagedWireResponse<T>): ApiDataResponsePagedList<T> {
  const { data, meta, ...rest } = response;
  if (meta) return { ...meta, data };
  return { ...rest, data } as ApiDataResponsePagedList<T>;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: string[];
  code?: string;
  retryAfter?: number;
}
