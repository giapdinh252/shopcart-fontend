import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductInfo } from "@/components/features/product/components/ProductInfo";
import ProductDetailView from "@/components/features/product/views/ProductDetailView";
import CartView from "@/components/features/cart/CartView";
import { useAuthStore } from "@/stores/useAuthStore";
import { useEnrichedCart } from "@/hooks/useEnrichedCart";
import api from "@/lib/axios";
import { calcLineTotal, formatDiscount, formatVND } from "@/utils/format";
import { reply, resetAuth, userA } from "./helpers";

vi.mock("next/navigation", () => ({ useParams: () => ({ slug: "ao" }), useRouter: () => ({}) }));
vi.mock("@/hooks/useProduct", () => ({
  useGetDetailProductQuery: () => ({ data: { data: { name: "Áo", basePrice: 0 } } }),
}));
vi.mock("@/hooks/useVariantSelection", () => ({
  useVariantSelection: () => ({ selected: {}, variant: { price: null, stock: 1 } }),
}));

vi.mock("@/hooks/useCart", () => ({
  useCart: () => ({ items: [
    { id: "1", variantId: "free", quantity: 2 },
    { id: "2", variantId: "paid", quantity: 3 },
    { id: "3", variantId: "missing", quantity: 1 },
  ] }),
}));

describe("VND amounts", () => {
  it.each([null, undefined, "", "  ", "invalid", Infinity, NaN])("keeps %j unavailable", value => {
    expect(formatVND(value)).toBe("—");
    expect(formatDiscount(value)).toBe("—");
    expect(calcLineTotal(value, 2)).toBeUndefined();
  });

  it("preserves zero, decimal prices and discount signs", () => {
    expect(formatVND("0.00")).toMatch(/^0\s₫$/);
    expect(formatVND("12000.50")).toMatch(/^12\.000,5\s₫$/);
    expect(formatDiscount(0)).toBe(formatVND(0));
    expect(formatDiscount("5000")).toBe(formatVND(-5000));
  });

  it("shows the PDP fallback only when the price is missing", () => {
    const props = { name: "Áo", description: "", rating: 0, reviewsCount: 0, discountPercent: 0 };
    const { rerender } = render(<ProductInfo {...props} price={undefined} />);
    expect(screen.getByText("Liên hệ")).toBeTruthy();
    rerender(<ProductInfo {...props} price={0} />);
    expect(screen.getByText(/^0\s₫$/)).toBeTruthy();
  });

  it("does not substitute a zero base price for a missing selected variant price", () => {
    render(<ProductDetailView />);
    expect(screen.getByText("Liên hệ")).toBeTruthy();
  });

  it("does not show a partial cart subtotal when one price is unavailable", async () => {
    api.defaults.adapter = async config => {
      const price = config.url?.endsWith("free") ? "0" : config.url?.endsWith("paid") ? "100" : null;
      return reply(config, config.url === "/product-variants/paid" ? { price } : { data: { price } });
    };
    const { result } = renderHook(() => useEnrichedCart());
    await waitFor(() => expect(result.current.enriched.map(i => i.lineTotal)).toEqual([0, 300, undefined]));
    expect(result.current.subTotal).toBeUndefined();
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    useAuthStore.setState({ isHydrated: true });
    render(<CartView />);
    await screen.findByText(/^300\s₫$/);
    expect(screen.getAllByText(/^0\s₫$/)).toHaveLength(2);
    expect(screen.getByText("Tạm tính").nextElementSibling?.textContent).toBe("—");
    await resetAuth();
  });
});
