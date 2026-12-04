import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CategoryDetailView } from "@/components/features/category/CategoryDetailView";
import api from "@/lib/axios";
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
