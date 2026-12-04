import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BestDealsFilterSection } from "@/components/home/BestDealsFilterSection";
import api from "@/lib/axios";
import { reply } from "./helpers";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

function pageItems(page: number) {
  return Array.from({ length: 8 }, (_, index) => ({
    id: `p-${page}-${index}`,
    name: `Sản phẩm ${page}-${index}`,
    slug: `san-pham-${page}-${index}`,
    basePrice: 100000,
    thumbnail: `/p-${page}-${index}.webp`,
    ratingAvg: 4.5,
    reviewCount: 3,
  }));
}

function renderSection() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <BestDealsFilterSection />
    </SWRConfig>,
  );
}

describe("BestDealsFilterSection pagination", () => {
  const requests: Array<Record<string, unknown>> = [];
  let clampPageTwo = false;

  beforeEach(() => {
    requests.length = 0;
    clampPageTwo = false;
    Element.prototype.scrollIntoView = vi.fn();
    api.defaults.adapter = async (config) => {
      if (config.url === "/categories") {
        return reply(config, {
          data: [
            { id: "c1", name: "Phone", slug: "phone" },
            { id: "c2", name: "Shirt", slug: "shirt" },
          ],
        });
      }
      if (config.url === "/products/best-deals") {
        const params = (config.params ?? {}) as Record<string, unknown>;
        requests.push(params);
        const page = Number(params.page ?? 1);
        const totalPages = clampPageTwo && page === 2 ? 1 : 3;
        return reply(config, {
          success: true,
          data: pageItems(page),
          meta: {
            page,
            itemsPerPage: 8,
            totalItems: 20,
            totalPages,
            hasPreviousPage: page > 1,
            hasNextPage: page < totalPages,
          },
        });
      }
      return reply(config, { data: [] });
    };
  });

  it("loads eight cards per page with server pagination metadata", async () => {
    renderSection();
    await waitFor(() => expect(requests.length).toBeGreaterThan(0));
    expect(requests[0]).toMatchObject({ page: 1, limit: 8 });
    expect(screen.getAllByRole("link", { name: /Sản phẩm 1-/ })).toHaveLength(8);
    expect(screen.getByRole("button", { name: "Trang 2" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Trang 4" })).toBeNull();
  });

  it("requests the next page and resets to page 1 when switching category", async () => {
    renderSection();
    await screen.findByRole("button", { name: "Trang 2" });
    fireEvent.click(screen.getByRole("button", { name: "Trang 2" }));
    await waitFor(() =>
      expect(requests[requests.length - 1]).toMatchObject({ page: 2, limit: 8 }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Phone" }));
    await waitFor(() =>
      expect(requests[requests.length - 1]).toMatchObject({
        page: 1,
        limit: 8,
        categorySlug: "phone",
      }),
    );
  });

  it("clamps a page that exceeds the server total", async () => {
    renderSection();
    await screen.findByRole("button", { name: "Trang 2" });
    clampPageTwo = true;
    fireEvent.click(screen.getByRole("button", { name: "Trang 2" }));
    await waitFor(() =>
      expect(requests[requests.length - 1]).toMatchObject({ page: 1 }),
    );
  });
});
