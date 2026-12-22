"use client";

import { useCallback, useEffect, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "@/app/models/api";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryBanner } from "@/components/category/CategoryBanner";
import { CategoryFilterBar } from "@/components/category/CategoryFilterBar";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import { Pagination } from "@/components/common/Pagination";
import { useGetProductsQuery } from "@/hooks/useProduct";
import { categoryQuery, useGetCategoriesQuery } from "@/hooks/useCategory";
import type { GetProductsQueryParams } from "@/app/models/ProductModel";

interface CategoryDetailViewProps {
  slug: string;
}

const PAGE_SIZE = 12;
const SORT_VALUES = new Set(["", "latest", "price-asc", "price-desc"]);

const prettifySlug = (slug: string) =>
  decodeURIComponent(slug)
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");

export function CategoryDetailView({ slug }: CategoryDetailViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sortParam = searchParams.get("sort") ?? "";
  const sort = SORT_VALUES.has(sortParam) ? sortParam : "";
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const applyQuery = useCallback(
    (next: { page?: number; sort?: string }, mode: "push" | "replace" = "push") => {
      const params = new URLSearchParams(searchParams.toString());
      if (next.sort !== undefined) {
        if (next.sort) params.set("sort", next.sort);
        else params.delete("sort");
      }
      if (next.page !== undefined) {
        if (next.page > 1) params.set("page", String(next.page));
        else params.delete("page");
      }
      const query = params.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      if (mode === "push") {
        router.push(url);
        document
          .getElementById("products")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        router.replace(url);
      }
    },
    [pathname, router, searchParams],
  );

  const { data: categories } = useGetCategoriesQuery();
  const category = useMemo(
    () => categories?.find((c) => c.slug === slug || c.id === slug),
    [categories, slug],
  );

  const variantColor = searchParams.get("variantColor") || undefined;
  const variantSize = searchParams.get("variantSize") || undefined;

  const queryInput = useMemo(() => {
    const base: GetProductsQueryParams = {
      ...categoryQuery(slug),
      variantColor,
      variantSize,
      page,
      limit: PAGE_SIZE,
    };
    if (sort === "price-asc") {
      base.sortBy = "basePrice";
      base.sortDesc = false;
    } else if (sort === "price-desc") {
      base.sortBy = "basePrice";
      base.sortDesc = true;
    } else if (sort === "latest") {
      base.sortBy = "createdAt";
      base.sortDesc = true;
    }
    return base;
  }, [slug, page, sort, variantColor, variantSize]);

  const { data, isLoading, isValidating, error } = useGetProductsQuery(queryInput);
  const products = data?.data || [];

  useEffect(() => {
    if (isLoading || isValidating || error || data?.totalPages === undefined) return;
    const lastPage = Math.max(1, data.totalPages);
    if (page > lastPage) {
      applyQuery({ page: lastPage }, "replace");
    }
  }, [applyQuery, data?.totalPages, error, isLoading, isValidating, page]);

  const title = category?.name || `${prettifySlug(slug)} For You!`;
  const bannerTitle =
    category?.name || slug
      ? `Grab Upto 50% Off On Selected ${category?.name || prettifySlug(slug)}`
      : undefined;

  return (
    <div className="w-full bg-white py-6 md:py-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        <CategoryBanner title={bannerTitle} />

        <div className="space-y-2">
          <CategoryFilterBar />
          <div className="flex items-center justify-end gap-2">
            <label
              htmlFor="category-sort"
              className="text-xs sm:text-sm font-semibold text-gray-600"
            >
              Sắp xếp:
            </label>
            <div className="relative">
              <select
                id="category-sort"
                value={sort}
                onChange={(e) => {
                  applyQuery({ sort: e.target.value, page: 1 });
                }}
                className="appearance-none pl-4 pr-9 py-2 rounded-full border border-gray-300 bg-white text-xs sm:text-sm font-semibold text-gray-800 hover:border-gray-400 transition-colors"
              >
                <option value="">Mặc định</option>
                <option value="latest">Mới nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        <section id="products" className="space-y-6 pt-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
            {title}
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-square rounded-2xl bg-gray-100" />
                  <div className="h-4 rounded bg-gray-100 w-3/4" />
                  <div className="h-4 rounded bg-gray-100 w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-2">
              <p className="font-bold text-red-700">
                Không tải được sản phẩm, vui lòng thử lại.
              </p>
              <p className="text-xs text-red-500">
                {(isAxiosError<ApiErrorResponse>(error) && error.response?.data?.message) ||
                  (error instanceof Error ? error.message : "Lỗi không xác định")}
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-10 text-center">
              <p className="font-bold text-gray-900">
                Chưa có sản phẩm trong danh mục này
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Hãy thử danh mục khác hoặc quay lại sau.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination
                page={data?.page ?? page}
                totalPages={data?.totalPages ?? 1}
                disabled={isLoading}
                onChange={(next) => applyQuery({ page: next })}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
