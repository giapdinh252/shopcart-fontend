import { fireEvent, render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCarouselSection } from "@/components/home/ProductCarouselSection";
import type { IProductItem } from "@/app/models/ProductModel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

const items: IProductItem[] = ["a", "b", "c"].map((id) => ({
  id,
  name: `Sản phẩm ${id}`,
  slug: `san-pham-${id}`,
  basePrice: 100000,
  thumbnail: `/${id}.webp`,
  ratingAvg: 4.5,
  reviewCount: 10,
  cardSummary: null,
}));

function renderCarousel() {
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <ProductCarouselSection title="Sản phẩm nổi bật" products={items} />
    </SWRConfig>,
  );
}

describe("ProductCarouselSection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("uses a native horizontal scrollbar without arrow buttons", () => {
    renderCarousel();
    const region = screen.getByRole("region", { name: "Sản phẩm nổi bật" });
    expect(region.className).toContain("overflow-x-auto");
    expect(region.className).toContain("[&::-webkit-scrollbar]:h-2");
    expect(region.className).not.toContain("scrollbar-hide");
    expect(screen.queryByRole("button", { name: /sản phẩm tiếp theo/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /sản phẩm trước/ })).toBeNull();
  });

  it("still scrolls with the keyboard", () => {
    renderCarousel();
    const region = screen.getByRole("region", { name: "Sản phẩm nổi bật" });
    expect(region.getAttribute("tabindex")).toBe("0");
    const scrollBy = vi.fn();
    region.scrollBy = scrollBy;
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(scrollBy).toHaveBeenCalledWith({
      left: expect.any(Number),
      behavior: "smooth",
    });
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(scrollBy).toHaveBeenCalledTimes(2);
  });
});
