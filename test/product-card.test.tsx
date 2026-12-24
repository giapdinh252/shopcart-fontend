import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCard } from "@/components/features/product/components/ProductCard";
import api from "@/lib/axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import type { IProductItem } from "@/app/models/ProductModel";
import { reply, resetAuth, userA } from "./helpers";

const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: navigation.push }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

const variants = [
  {
    id: "v1",
    sku: "IP-256-BLK",
    price: "29990000",
    stock: 5,
    variantAttributes: { color: "Đen", storage: "256GB" },
  },
  {
    id: "v2",
    sku: "IP-512-WHT",
    price: "34990000",
    stock: 0,
    variantAttributes: { color: "Trắng", storage: "512GB" },
  },
];

function product(overrides: Partial<IProductItem> = {}): IProductItem {
  return {
    id: "p1",
    name: "iPhone 16 Pro Max",
    slug: "iphone-16-pro-max",
    basePrice: 29990000,
    thumbnail: "/iphone.webp",
    ratingAvg: 4.8,
    reviewCount: 121,
    cardSummary: {
      offer: {
        variantId: "v1",
        price: 24990000,
        regularPrice: 29990000,
        flashSaleItemId: "flash-1",
        image: null,
      },
      hasPriceRange: true,
      availableVariantCount: 2,
      previewGroups: [
        {
          key: "color",
          label: "Màu sắc",
          displayType: "swatch",
          totalValues: 5,
          values: ["Đen", "Trắng", "Xanh", "Đỏ", "Tím"],
        },
        {
          key: "storage",
          label: "Bộ nhớ",
          displayType: "chip",
          totalValues: 2,
          values: ["256GB", "512GB"],
        },
      ],
    },
    ...overrides,
  };
}

function renderCard(item: IProductItem) {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <ProductCard product={item} />
    </SWRConfig>,
  );
}

function singleVariantProduct(): IProductItem {
  return product({
    cardSummary: {
      offer: {
        variantId: "v1",
        price: 29990000,
        regularPrice: 29990000,
        flashSaleItemId: null,
        image: null,
      },
      hasPriceRange: false,
      availableVariantCount: 1,
      previewGroups: [],
    },
  });
}

describe("ProductCard and QuickPurchaseModal", () => {
  const cartPosts: unknown[] = [];
  let detailVariants = variants;
  let quotePrice: number | undefined;

  beforeEach(async () => {
    await resetAuth();
    navigation.push.mockClear();
    cartPosts.length = 0;
    detailVariants = variants;
    quotePrice = undefined;
    window.localStorage.clear();
    useAuthModalStore.setState({ isOpen: false, view: "login", returnFocus: null });
    api.defaults.adapter = async (config) => {
      if (config.url === "/products/iphone-16-pro-max") {
        return reply(config, { data: { variants: detailVariants } });
      }
      if (config.url === "/orders/quote") {
        const body = JSON.parse(config.data);
        const variant = variants.find((item) => item.id === body.items[0].variantId) ?? variants[0];
        const price = quotePrice ?? Number(variant.price);
        return reply(config, {
          data: {
            items: [{ ...body.items[0], price, lineTotal: price * body.items[0].quantity, flashSaleItemId: "flash-1" }],
            subTotal: price * body.items[0].quantity,
            shippingFee: 30000,
            discountAmount: 0,
            totalAmount: price * body.items[0].quantity + 30000,
            couponCode: null,
          },
        });
      }
      if (config.url === "/carts/items" && config.method === "post") {
        cartPosts.push(JSON.parse(config.data));
        return reply(config, { data: { id: "ci-1" } });
      }
      if (config.url === "/carts") {
        return reply(config, { data: { items: [] } });
      }
      if (config.url === "/coupons/available") return reply(config, { data: [] });
      return reply(config, { data: [] });
    };
  });

  it("renders the cheapest price, preview groups without labels and a numeric rating", () => {
    renderCard(product());
    expect(screen.getByText("Flash Sale")).toBeTruthy();
    expect(screen.getByText(/Từ/)).toBeTruthy();
    expect(screen.getByText(/24\.990\.000/)).toBeTruthy();
    expect(screen.getByText(/29\.990\.000/)).toBeTruthy();
    expect(screen.getByText("5 màu")).toBeTruthy();
    expect(screen.queryByText("Màu sắc")).toBeNull();
    expect(screen.queryByText("Bộ nhớ")).toBeNull();
    expect(screen.getByText("4,8 (121)")).toBeTruthy();
    expect(screen.getByLabelText("Đỏ")).toBeTruthy();
    const text = document.body.textContent ?? "";
    expect(text.indexOf("256GB")).toBeLessThan(text.indexOf("5 màu"));
  });

  it("renders text-type attributes as chips and keeps the rating row without reviews", () => {
    const item = product({
      ratingAvg: 0,
      reviewCount: 0,
      cardSummary: {
        offer: {
          variantId: "v1",
          price: 199000,
          regularPrice: 199000,
          flashSaleItemId: null,
          image: null,
        },
        hasPriceRange: false,
        availableVariantCount: 2,
        previewGroups: [
          {
            key: "size",
            label: "Kích thước",
            displayType: "text",
            totalValues: 4,
            values: ["S", "M", "L", "XL"],
          },
          {
            key: "color",
            label: "Màu sắc",
            displayType: "swatch",
            totalValues: 4,
            values: ["Đen", "Trắng"],
          },
        ],
      },
    });
    renderCard(item);
    const chip = screen.getByTitle("M");
    expect(chip.className).toContain("rounded-badge");
    expect(screen.getByText("Chưa có đánh giá")).toBeTruthy();
    const text = document.body.textContent ?? "";
    expect(text.indexOf("XL")).toBeLessThan(text.indexOf("4 màu"));
  });

  it("shares a product link and persists bookmarks locally", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    renderCard(product());
    fireEvent.click(screen.getByRole("button", { name: "Chia sẻ sản phẩm" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "http://localhost:3000/products/iphone-16-pro-max",
      ),
    );
    await screen.findByText("Đã sao chép liên kết");

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));
    expect(
      JSON.parse(window.localStorage.getItem("shopcart:bookmarks") ?? "[]"),
    ).toEqual(["p1"]);
    expect(screen.getByRole("button", { name: "Bỏ lưu sản phẩm" })).toBeTruthy();
  });

  it("goes straight to checkout for a single-variant product", () => {
    renderCard(singleVariantProduct());
    fireEvent.click(screen.getByRole("button", { name: "Mua ngay" }));
    expect(navigation.push).toHaveBeenCalledWith(
      "/checkout?variantId=v1&quantity=1",
    );
  });

  it("opens product details from either action on a legacy card", () => {
    renderCard(product({ cardSummary: undefined }));
    fireEvent.click(screen.getByRole("button", { name: "Mua ngay" }));
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào giỏ" }));
    expect(navigation.push.mock.calls).toEqual([
      ["/products/iphone-16-pro-max"],
      ["/products/iphone-16-pro-max"],
    ]);
  });

  it("wraps keyboard focus in quick purchase and restores the opener on Escape", async () => {
    renderCard(product());
    const opener = screen.getByRole("button", { name: "Mua ngay" });
    opener.focus();
    fireEvent.click(opener);
    const modal = within(await screen.findByRole("dialog"));
    const first = modal.getByRole("button", { name: "Đóng" });
    const last = await modal.findByRole("button", { name: "Xem chi tiết sản phẩm" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("selects the advertised SKU even when it is not the first available variant", async () => {
    detailVariants = [{ ...variants[1], stock: 3 }, variants[0]];
    renderCard(product());
    fireEvent.click(screen.getByRole("button", { name: "Mua ngay" }));
    const modal = within(await screen.findByRole("dialog"));
    await modal.findByText("Giá sản phẩm ước tính");
    fireEvent.click(modal.getByRole("button", { name: "Mua ngay" }));
    expect(navigation.push).toHaveBeenCalledWith("/checkout?variantId=v1&quantity=1");
  });

  it("shows a zero-price server quote and strikes through the regular price", async () => {
    quotePrice = 0;
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    renderCard(product());
    fireEvent.click(screen.getByRole("button", { name: "Mua ngay" }));
    const modal = within(await screen.findByRole("dialog"));
    await modal.findByText("Giá sản phẩm đã báo");
    expect(modal.getByText(/^0\s*₫$/)).toBeTruthy();
    expect(modal.getByText(/29\.990\.000/).classList.contains("line-through")).toBe(true);
  });

  it("opens a modal for multiple variants, disables impossible combinations and forwards the choice", async () => {
    renderCard(product());
    fireEvent.click(screen.getByRole("button", { name: "Mua ngay" }));
    const dialog = await screen.findByRole("dialog");
    const modal = within(dialog);
    expect(dialog).toBeTruthy();
    await modal.findByRole("button", { name: "512GB" });
    expect(modal.getByRole("button", { name: "512GB" }).hasAttribute("disabled")).toBe(true);

    fireEvent.click(modal.getByRole("button", { name: "256GB" }));
    await waitFor(() =>
      expect(modal.getByRole("button", { name: "Mua ngay" }).hasAttribute("disabled")).toBe(false),
    );
    fireEvent.click(modal.getByRole("button", { name: "Mua ngay" }));
    await waitFor(() =>
      expect(navigation.push).toHaveBeenCalledWith("/checkout?variantId=v1&quantity=1"),
    );
  });

  it("asks for login before adding to the cart", () => {
    renderCard(singleVariantProduct());
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào giỏ" }));
    expect(useAuthModalStore.getState().isOpen).toBe(true);
    expect(cartPosts).toHaveLength(0);
  });

  it("adds the exact offer variant and confirms only after the server succeeds", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    renderCard(singleVariantProduct());
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào giỏ" }));
    await screen.findByText(/Đã thêm iPhone 16 Pro Max vào giỏ/);
    expect(cartPosts).toEqual([{ variantId: "v1", quantity: 1 }]);
  });

  it("disables both actions when the product has no purchasable variant", () => {
    renderCard(product({ cardSummary: null }));
    expect(screen.getByRole("button", { name: "Hết hàng" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Thêm vào giỏ" }).hasAttribute("disabled")).toBe(true);
  });
});
