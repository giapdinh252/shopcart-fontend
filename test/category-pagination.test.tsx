import { fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CategoryDetailView } from "@/components/features/category/CategoryDetailView";
import api from "@/lib/axios";
import { useGetProductsQuery } from "@/hooks/useProduct";
import { categoryQuery } from "@/hooks/useCategory";
import { readPage } from "@/app/models/api";
import { reply } from "./helpers";

const nav = vi.hoisted(() => ({
  search: "",
  pathname: "/categories/ao",
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(nav.search),
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push, replace: nav.replace }),
}));

vi.mock("@/components/category/CategoryBanner", () => ({
  CategoryBanner: () => null,
}));
vi.mock("@/components/category/CategoryFilterBar", () => ({
  CategoryFilterBar: () => null,
}));

const products = Array.from({ length: 12 }, (_, index) => ({
  id: `p-${index}`,
  name: `Áo ${index}`,
  slug: `ao-${index}`,
  basePrice: 100000,
  thumbnail: `/ao-${index}.webp`,
  ratingAvg: 4.5,
  reviewCount: 5,
}));

function renderView() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <CategoryDetailView slug="ao" />
    </SWRConfig>,
  );
}

describe("Category pagination and URL state", () => {
  const productRequests: Array<Record<string, unknown>> = [];

  beforeEach(() => {
    nav.search = "";
    nav.push.mockClear();
    nav.replace.mockClear();
    productRequests.length = 0;
    Element.prototype.scrollIntoView = vi.fn();
    api.defaults.adapter = async (config) => {
      if (config.url === "/categories") {
        return reply(config, { data: [{ id: "uuid-cat", name: "Áo", slug: "ao" }] });
      }
      if (config.url === "/products") {
        const params = (config.params ?? {}) as Record<string, unknown>;
        productRequests.push(params);
        const page = Number(params.page ?? 1);
        return reply(config, {
          success: true,
          data: page <= 5 ? products : [],
          meta: {
            page,
            itemsPerPage: 12,
            totalItems: 60,
            totalPages: 5,
            hasPreviousPage: page > 1,
            hasNextPage: page < 5,
          },
        });
      }
      return reply(config, { data: [] });
    };
  });

  it("reads page and sort from the URL and sends them to the API", async () => {
    nav.search = "page=2&sort=price-asc";
    renderView();
    await waitFor(() => expect(productRequests.length).toBeGreaterThan(0));
    expect(productRequests[0]).toMatchObject({
      page: 2,
      limit: 12,
      sortBy: "basePrice",
      sortDesc: false,
      categorySlug: "ao",
    });
  });

  it("distinguishes UUID and numeric slug without waiting for category metadata", () => {
    const id = "97069572-e8f5-47ac-a721-c686f3977548";
    expect(categoryQuery(id)).toEqual({ category: id });
    expect(categoryQuery("123")).toEqual({ categorySlug: "123" });
  });

  it("accepts both pagination envelopes including an exactly full last page", () => {
    const meta = { page: 2, itemsPerPage: 12, totalItems: 24, totalPages: 2, hasPreviousPage: true, hasNextPage: false };
    const legacy = { data: products, ...meta };
    expect(readPage({ success: true, meta, data: products })).toEqual(legacy);
    expect(readPage(legacy)).toEqual(legacy);
    expect(readPage({ data: products, ...meta, meta: undefined })).toEqual(legacy);
    expect(readPage({ data: products, ...meta, meta: null })).toEqual(legacy);
  });

  it("fetches a distinct page when only the available variant filter changes", async () => {
    const cache = new Map();
    const view = () => <SWRConfig value={{ provider: () => cache }}><CategoryDetailView slug="ao" /></SWRConfig>;
    nav.search = "variantColor=red&variantSize=M";
    const { rerender } = render(view());
    await waitFor(() => expect(productRequests).toContainEqual(expect.objectContaining({ variantColor: "red", variantSize: "M" })));
    nav.search = "variantColor=red&variantSize=L";
    rerender(view());
    await waitFor(() => expect(productRequests).toContainEqual(expect.objectContaining({ variantColor: "red", variantSize: "L" })));
  });

  it("keeps the previous page visible while the next page is loading", async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    api.defaults.adapter = async (config) => {
      if (config.url === "/categories") {
        return reply(config, { data: [{ id: "uuid-cat", name: "Áo", slug: "ao" }] });
      }
      if (config.url === "/products") {
        const params = (config.params ?? {}) as Record<string, unknown>;
        const page = Number(params.page ?? 1);
        productRequests.push(params);
        if (page === 2) await pending;
        return reply(config, {
          success: true,
          data: page === 1 ? products : products.map((product, index) => ({ ...product, name: `Trang 2 Áo ${index}` })),
          meta: {
            page,
            itemsPerPage: 12,
            totalItems: 24,
            totalPages: 2,
            hasPreviousPage: page > 1,
            hasNextPage: page < 2,
          },
        });
      }
      return reply(config, { data: [] });
    };
    const cache = new Map();
    const provider = () => cache;
    const { result, rerender } = renderHook(
      ({ page }: { page: number }) => useGetProductsQuery({ page, limit: 12 }),
      {
        initialProps: { page: 1 },
        wrapper: ({ children }) => (
          <SWRConfig value={{ provider, dedupingInterval: 0 }}>{children}</SWRConfig>
        ),
      },
    );
    await waitFor(() => expect(result.current.data?.page).toBe(1));
    rerender({ page: 2 });
    await waitFor(() => expect(productRequests.some((params) => params.page === 2)).toBe(true));
    expect(result.current.data?.page).toBe(1);
    release();
    await waitFor(() => expect(result.current.data?.page).toBe(2));
  });

  it("pushes a new page while preserving the active sort", async () => {
    nav.search = "page=1&sort=latest";
    renderView();
    await screen.findByRole("button", { name: "Trang 3" });
    fireEvent.click(screen.getByRole("button", { name: "Trang 3" }));
    expect(nav.push).toHaveBeenCalledWith("/categories/ao?page=3&sort=latest");
  });

  it("resets to the first page when the sort changes", async () => {
    nav.search = "page=4&sort=price-desc";
    renderView();
    await screen.findByLabelText("Sắp xếp:");
    fireEvent.change(screen.getByLabelText("Sắp xếp:"), {
      target: { value: "latest" },
    });
    expect(nav.push).toHaveBeenCalledWith("/categories/ao?sort=latest");
  });

  it("clamps an out-of-range page back to the last page", async () => {
    nav.search = "page=99";
    renderView();
    await waitFor(() =>
      expect(nav.replace).toHaveBeenCalledWith("/categories/ao?page=5"),
    );
  });
});
