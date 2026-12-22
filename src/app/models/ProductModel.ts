import {
  ApiDataResponsePagedList,
  PaginationInputModel,
  PagedWireResponse,
  ResultDetailResponse,
} from "@/app/models/api";
export interface BestDealsInput {
  limit?: number;
  page?: number;
  categorySlug?: string;
}
export interface GetProductsQueryParams {
  page?: number;
  limit?: number;
  searchText?: string;
  category?: string;
  variantColor?: string;
  variantSize?: string;
  filters?: Record<string, string>;
  categorySlug?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortDesc?: boolean;
}
export type CardDisplayType = "swatch" | "chip" | "text";

export interface CardOffer {
  variantId: string;
  price: number;
  regularPrice: number;
  flashSaleItemId: string | null;
  image: string | null;
}

export interface CardPreviewGroup {
  key: string;
  label: string;
  displayType: CardDisplayType;
  totalValues: number;
  values: string[];
}

export interface CardSummary {
  offer: CardOffer;
  hasPriceRange: boolean;
  availableVariantCount: number;
  previewGroups: CardPreviewGroup[];
}

export interface IProductItem {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  thumbnail: string;
  ratingAvg: number;
  reviewCount: number;
  cardSummary?: CardSummary | null;
}
// 1. Interface cho thuộc tính động của sản phẩm (attributes)
export interface ProductAttributes {
  [key: string]: unknown;
}

// 2. Interface cho Danh mục (Category)
export interface CategoryResponseDto {
  id: string;
  name: string;
  slug: string;
}

// 3. Interface cho Thương hiệu (Brand)
export interface BrandResponseDto {
  id: string;
  name: string;
  slug: string;
}

// 4. Interface cho Thuộc tính của phiên bản (Variant Attributes như màu sắc, kích cỡ)
// Key chuẩn hoá dạng lowercase: color | size | ram | storage | ...
export interface VariantAttributes {
  color?: string;
  size?: string;
  ram?: string;
  storage?: string;
  [key: string]: unknown;
}

// 5. Interface cho Phiên bản sản phẩm (Variant)
export interface ProductVariantResponseDto {
  id: string;
  sku: string;
  price: string;
  originalPrice?: string | null;
  stock: number;
  image?: string | null;
  thumbnail?: string | null;
  images?: string[];
  variantAttributes: VariantAttributes;
}

export interface VariantDetail extends ProductVariantResponseDto {
  product?: { id: string; name: string; slug: string; thumbnail?: string };
}

export interface ProductResponseDto {
  id: string;
  categoryId: string;
  brandId: string;
  name: string;
  slug: string;
  basePrice: string;
  description: string;
  thumbnail: string;
  images: string[];
  attributes: ProductAttributes;
  ratingAvg: string;
  reviewCount: number;
  isPublished: boolean;
  category: CategoryResponseDto;
  brand: BrandResponseDto;
  variants: ProductVariantResponseDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type GetProductsResponse = ApiDataResponsePagedList<IProductItem>;
export type GetProductsWireResponse = PagedWireResponse<IProductItem>;

export type GetProductDetailResponse = ResultDetailResponse<ProductResponseDto>;
export type GetProductInput = PaginationInputModel;
