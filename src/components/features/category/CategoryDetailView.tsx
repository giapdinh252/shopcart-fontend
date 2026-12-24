"use client";
import { AsyncMessage, RetryMessage } from "@/components/common/AsyncMessage";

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

  const { data, isLoading, isValidating, error, mutate } = useGetProductsQuery(queryInput);
  const products = data?.data || [];

  useEffect(() => {
    if (isLoading || isValidating || error || data?.totalPages === undefined) return;
    const lastPage = Math.max(1, data.totalPages);
    if (page > lastPage) {
      applyQuery({ page: lastPage }, "replace");
    }
  }, [applyQuery, data?.totalPages, error, isLoading, isValidating, page]);

  const title = category?.name || prettifySlug(slug);
  const bannerTitle = title;

  return (
    <div className="w-full bg-surface py-6 md:py-8">
      <div className="page-container space-y-8">
        <CategoryBanner title={bannerTitle} />

        <div className="space-y-2">
          <CategoryFilterBar />
          <div className="flex items-center justify-end gap-2">
            <label
              htmlFor="category-sort"
              className="text-xs font-semibold text-ink-secondary sm:text-sm"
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
                className="appearance-none rounded-pill border border-line-control bg-surface py-2 pl-4 pr-9 text-base font-semibold text-ink transition-colors hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
              >
                <option value="">Mặc định</option>
                <option value="latest">Mới nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary" />
            </div>
          </div>
        </div>

        <section id="products" className="space-y-6 pt-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
            {title}
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <span role="status" className="sr-only">Đang tải sản phẩm...</span>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-square rounded-card bg-surface-inset" />
                  <div className="h-4 w-3/4 rounded-control bg-surface-inset" />
                  <div className="h-4 w-1/2 rounded-control bg-surface-inset" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="space-y-2 rounded-card border border-danger-line bg-danger-surface p-8 text-center">
              <RetryMessage message="Không tải được sản phẩm, vui lòng thử lại." retrying={isValidating} onRetry={() => mutate()} />
              <p className="break-words text-xs text-danger">
                {(isAxiosError<ApiErrorResponse>(error) && error.response?.data?.message) ||
                  (error instanceof Error ? error.message : "Lỗi không xác định")}
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-card border border-line bg-surface-muted p-10 text-center">
              <AsyncMessage state="empty">
                Chưa có sản phẩm trong danh mục này
              </AsyncMessage>
              <p className="mt-1 text-sm text-ink-muted">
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
