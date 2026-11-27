export type MutationInput<InputModel> = {
  arg: InputModel;
};
export interface PaginationInputModel {
  search?: string;
  page: number;
  limit: number;
  category?: number;
  brand?: number;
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
  message: string;
  success: boolean;
}
export interface ApiDataResponsePagedList<T> extends PaginationResultModel {
  data: T[];
}
