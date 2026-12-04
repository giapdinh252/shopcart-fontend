"use client";

import { useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import { Pagination } from "@/components/common/Pagination";
import { useGetBestDealsQuery } from "@/hooks/useProduct";
import { useGetCategoriesQuery } from "@/hooks/useCategory";

const PAGE_SIZE = 8;

export function BestDealsFilterSection() {
  const [activeSlug, setActiveSlug] = useState<string>("");
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const { data: categories } = useGetCategoriesQuery();
  const { data, isLoading, error } = useGetBestDealsQuery({
    limit: PAGE_SIZE,
    page,
    ...(activeSlug ? { categorySlug: activeSlug } : {}),
  });

  const tabs = [
    { slug: "", label: "Tất cả" },
    ...(categories ?? []).slice(0, 7).map((category) => ({
      slug: category.slug,
      label: category.name,
    })),
  ];
  const products = data?.data ?? [];
  const totalPages = data?.totalPages ?? (products.length > 0 ? 1 : 0);

  useEffect(() => {
    const lastPage = Math.max(1, totalPages);
    if (isLoading || error || page <= lastPage) return;
    const timer = setTimeout(() => setPage(lastPage), 0);
    return () => clearTimeout(timer);
  }, [error, isLoading, page, totalPages]);

  const changePage = (next: number) => {
    setPage(next);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section ref={sectionRef} className="w-full bg-white py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-6 md:px-12">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
          Ưu đãi theo danh mục
        </h2>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => {
            const isActive = activeSlug === tab.slug;
            return (
              <button
                key={tab.slug || "all"}
                type="button"
                onClick={() => {
                  setActiveSlug(tab.slug);
                  setPage(1);
                }}
                aria-pressed={isActive}
                className={`whitespace-nowrap rounded-full px-6 py-2 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-[#003d29] text-white shadow-sm"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-gray-400 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(PAGE_SIZE)].map((_, index) => (
              <div
                key={index}
                className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
          >
            Không tải được sản phẩm khuyến mãi. Vui lòng thử lại.
          </p>
        ) : products.length === 0 ? (
          <p className="rounded-2xl border border-gray-200 bg-gray-50 p-10 text-center text-sm text-gray-600">
            Chưa có sản phẩm khuyến mãi trong danh mục này.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              disabled={isLoading}
              onChange={changePage}
            />
          </>
        )}
      </div>
    </section>
  );
}
