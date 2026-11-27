"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { CategoryBanner } from "@/components/category/CategoryBanner";
import { CategoryFilterBar } from "@/components/category/CategoryFilterBar";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import { useGetProductsQuery } from "@/hooks/useProduct";
import { resolveCategoryId, useGetCategoriesQuery } from "@/hooks/useCategory";

interface CategoryDetailViewProps {
  slug: string;
}

const PAGE_SIZE = 12;

const prettifySlug = (slug: string) =>
  decodeURIComponent(slug)
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");

export function CategoryDetailView({ slug }: CategoryDetailViewProps) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>("");

  const { data: categories } = useGetCategoriesQuery();
  const category = useMemo(
    () => (categories || []).find((c) => c.slug === slug),
    [categories, slug],
  );

  const categoryId = useMemo(
    () => resolveCategoryId(categories || [], slug),
    [categories, slug],
  );

  const queryInput = useMemo(() => {
    const base: Record<string, unknown> = {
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
    // Ưu tiên lọc theo ID number, fallback sang slug khi chưa resolve được ID
    if (categoryId !== null) base.category = categoryId;
    else base.categorySlug = slug;
    return base as Parameters<typeof useGetProductsQuery>[0];
  }, [categoryId, slug, page, sort]);

  const { data, isLoading, error } = useGetProductsQuery(queryInput);
  const products = data?.data || [];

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
                  setSort(e.target.value);
                  setPage(1);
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
                {(error as Error)?.message || "Lỗi không xác định"}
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

              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-5 py-2 rounded-full border border-gray-300 text-sm font-semibold disabled:opacity-40 hover:border-gray-500 transition-colors"
                >
                  Trước
                </button>
                <span className="text-sm font-semibold text-gray-700">
                  Trang {data?.page || page}
                  {data?.totalPages ? ` / ${data.totalPages}` : ""}
                </span>
                <button
                  type="button"
                  disabled={
                    isLoading ||
                    (typeof data?.hasNextPage === "boolean"
                      ? !data.hasNextPage
                      : products.length < PAGE_SIZE)
                  }
                  onClick={() => setPage((p) => p + 1)}
                  className="px-5 py-2 rounded-full bg-gray-900 text-white text-sm font-semibold disabled:opacity-40 hover:bg-black transition-colors"
                >
                  Tiếp
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
