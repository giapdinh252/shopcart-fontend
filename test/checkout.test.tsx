import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CheckoutView from "@/components/features/checkout/CheckoutView";
import SessionProvider from "@/components/common/SessionProvider";
import api from "@/lib/axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { buyNowHref } from "@/utils/buy-now";
import type { CreateOrderPayload, OrderQuotePayload, PaymentMethod } from "@/app/models/OrderModel";
import { deferred, reply, resetAuth, userA } from "./helpers";

const navigation = vi.hoisted(() => ({ search: "", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: navigation.push }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const cartVariant = "939b745a-74d1-420c-b1cd-35539c4aef38";
const directVariant = "b335c4b8-9810-449d-a6cd-6a721346a91a";
const shippingAddress = {
  receiverName: "Người nhận", phoneNumber: "0901234567", province: "Tỉnh A",
  district: "Huyện B", ward: "Xã C", detailAddress: "Số 10",
};

function quoteBody(request: OrderQuotePayload, price = 70000) {
  const items = request.items.map((item) => ({
    ...item, sku: item.variantId, productName: item.variantId === directVariant ? "Món mua ngay" : "Món trong giỏ",
    price, lineTotal: price * item.quantity, flashSaleItemId: null,
  }));
  const subTotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const discountAmount = request.couponCode ? 10000 : 0;
  return { data: { items, subTotal, shippingFee: 30000, discountAmount, totalAmount: subTotal + 30000 - discountAmount, couponCode: request.couponCode ?? null } };
}

function showCheckout() {
  return render(<SessionProvider><CheckoutView /></SessionProvider>);
}

function orderButton() {
  return screen.getByRole<HTMLButtonElement>("button", { name: /^Đặt hàng/ });
}

async function readyToOrder() {
  await screen.findByRole("option", { name: /Người nhận/ });
  fireEvent.change(screen.getByLabelText("Địa chỉ đã lưu"), { target: { value: "saved" } });
  await waitFor(() => expect(orderButton().disabled).toBe(false));
}

describe("F3-03 checkout with real data hooks", () => {
  const orders: { body: CreateOrderPayload; key: string }[] = [];
  const quotes: OrderQuotePayload[] = [];
  let clearCount: number;
  let directImage: string | null;
  let productThumbnail: string | null;
  let paymentMethods: PaymentMethod[];

  beforeEach(async () => {
    await resetAuth();
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    navigation.search = "";
    navigation.push.mockClear();
    orders.length = 0;
    quotes.length = 0;
    clearCount = 0;
    directImage = "/selected-variant.webp";
    productThumbnail = "/product-thumbnail.webp";
    paymentMethods = ["COD"];
    api.defaults.adapter = async (config) => {
      if (config.url === "/payments/methods") return reply(config, { data: paymentMethods });
      if (config.url === "/orders/quote") {
        const body = JSON.parse(config.data) as OrderQuotePayload;
        quotes.push(body);
        return reply(config, quoteBody(body));
      }
      if (config.url === "/orders" && config.method === "post") {
        orders.push({ body: JSON.parse(config.data), key: String(config.headers.get("Idempotency-Key")) });
        return reply(config, { data: { id: "new-order" } }, 201);
      }
      if (config.url === "/carts" && config.method === "delete") {
        clearCount++;
        return reply(config, {}, 500);
      }
      if (config.url === "/carts") {
        return reply(config, { data: { items: [{ id: "cart-row", variantId: cartVariant, quantity: 1 }] } });
      }
      if (config.url?.startsWith("/users/profile")) {
        return reply(config, { data: { addresses: [{ id: "saved", ...shippingAddress }] } });
      }
      if (config.url === `/product-variants/${directVariant}`) {
        return reply(config, { data: { image: directImage, product: { thumbnail: productThumbnail } } });
      }
      if (config.url?.startsWith("/product-variants")) return reply(config, { data: {} });
      return reply(config, { data: [] });
    };
  });

  it("shows a placeholder until the server quotes a zero subtotal", async () => {
    const adapter = api.defaults.adapter;
    if (typeof adapter !== "function") throw new Error("Missing checkout adapter");
    const pending = deferred<void>();
    api.defaults.adapter = async config => {
      if (config.url !== "/orders/quote") return adapter(config);
      await pending.promise;
      return reply(config, quoteBody(JSON.parse(config.data), 0));
    };
    showCheckout();
    const subtotal = (await screen.findByText("Tạm tính")).nextElementSibling;
    expect(subtotal?.textContent).toBe("—");
    pending.resolve();
    await waitFor(() => expect(subtotal?.textContent).toMatch(/^0\s₫$/));
  });

  it.each([false, true])("saves the shipping address after success only when opted in: %s", async optIn => {
    const adapter = api.defaults.adapter;
    if (typeof adapter !== "function") throw new Error("Missing checkout adapter");
    const saved: unknown[] = [];
    api.defaults.adapter = async config => {
      if (config.method === "post" && config.url?.startsWith("/users/")) {
        saved.push(JSON.parse(config.data));
        return reply(config, { data: {} });
      }
      return adapter(config);
    };
    showCheckout();
    await waitFor(() => expect(orderButton().disabled).toBe(false));
    fireEvent.click(orderButton());
    const receiver = screen.getByLabelText(/Họ tên người nhận/);
    expect(receiver.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(receiver);
    expect(orders).toHaveLength(0);
    await readyToOrder();
    expect(receiver.hasAttribute("aria-invalid")).toBe(false);
    if (optIn) fireEvent.click(screen.getByRole("checkbox", { name: /Lưu địa chỉ/ }));
    expect(saved).toEqual([]);
    fireEvent.click(orderButton());
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/orders/new-order"));
    expect(saved).toEqual(optIn ? [shippingAddress] : []);
  });

  it("keeps a confirmed order when the optional address write is slow and then fails", async () => {
    const adapter = api.defaults.adapter;
    if (typeof adapter !== "function") throw new Error("Missing checkout adapter");
    const save = deferred<void>();
    let addressWrites = 0;
    api.defaults.adapter = async config => {
      if (config.method === "post" && config.url?.startsWith("/users/")) {
        addressWrites++;
        await save.promise;
        return reply(config, {}, 500);
      }
      return adapter(config);
    };
    showCheckout();
    await readyToOrder();
    fireEvent.click(screen.getByRole("checkbox", { name: /Lưu địa chỉ/ }));
    const submit = orderButton();
    fireEvent.click(submit);
    await waitFor(() => expect(addressWrites).toBe(1));
    expect(submit.disabled).toBe(true);
    expect(navigation.push).not.toHaveBeenCalled();
    await act(async () => save.resolve());
    expect((await screen.findByRole("alert")).textContent).toMatch(/Đơn hàng đã được tạo/);
    expect(screen.getByRole("link", { name: "Xem đơn hàng" }).getAttribute("href")).toBe("/orders/new-order");
    expect(screen.queryByRole("button", { name: /Đặt hàng|Thử lại/ })).toBeNull();
    expect(orders).toHaveLength(1);
  });

  it("sends the enabled simulated transfer as a typed method without changing the note", async () => {
    paymentMethods = ["COD", "BANK_TRANSFER_SIM"];
    showCheckout();
    await readyToOrder();
    fireEvent.click(await screen.findByRole("radio", { name: "Chuyển khoản mô phỏng" }));
    expect(screen.getByText("Mô phỏng – không chuyển tiền thật")).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "MoMo sandbox" })).toBeNull();
    fireEvent.click(orderButton());
    await waitFor(() => expect(orders[0].body.paymentMethod).toBe("BANK_TRANSFER_SIM"));
    expect(orders[0].body.note).toBeUndefined();
  });

  it("loads the selected variant image from a fresh Buy Now URL and falls back if it fails", async () => {
    navigation.search = buyNowHref({ variantId: directVariant, quantity: 1 }).split("?")[1];
    showCheckout();
    const image = await screen.findByRole("img", { name: "Món mua ngay" });
    expect(image.getAttribute("src")).toContain("selected-variant.webp");
    fireEvent.error(image);
    const fallback = screen.getByRole("img", { name: "Món mua ngay" });
    expect(fallback.getAttribute("src")).toContain("product-thumbnail.webp");
    fireEvent.error(fallback);
    expect(screen.getByRole("img", { name: "Món mua ngay chưa có ảnh" })).toBeTruthy();
    await readyToOrder();
  });

  it("shows the product thumbnail when the selected variant has no image", async () => {
    directImage = null;
    navigation.search = buyNowHref({ variantId: directVariant, quantity: 1 }).split("?")[1];
    showCheckout();
    const image = await screen.findByRole("img", { name: "Món mua ngay" });
    expect(image.getAttribute("src")).toContain("product-thumbnail.webp");
  });

  it("buys exactly the selected variant and quantity without clearing an unrelated cart", async () => {
    navigation.search = buyNowHref({ variantId: directVariant, quantity: 2 }).split("?")[1];
    showCheckout();
    await readyToOrder();
    expect(screen.getByText("Món mua ngay")).toBeTruthy();
    expect(screen.queryByText("Món trong giỏ")).toBeNull();
    expect(screen.queryByText(/MoMo|VNPay/)).toBeNull();
    fireEvent.click(orderButton());
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/orders/new-order"));
    expect(quotes[0].items).toEqual([{ variantId: directVariant, quantity: 2 }]);
    expect(orders[0].body).toMatchObject({ items: quotes[0].items, expectedTotalAmount: 170000 });
    expect(clearCount).toBe(0);
  });

  it("blocks ordering on failed quotes and re-quotes edited coupons before enabling confirmation", async () => {
    const adapter = api.defaults.adapter;
    const gate = deferred<void>();
    let fail = true;
    api.defaults.adapter = async (config) => {
      if (config.url === "/orders/quote") {
        if (fail) return reply(config, { message: "Không còn hàng" }, 400);
        if (JSON.parse(config.data).couponCode === "SALE10") await gate.promise;
      }
      if (typeof adapter !== "function") throw new Error("Missing test adapter");
      return adapter(config);
    };
    showCheckout();
    await screen.findByText("Không còn hàng");
    expect(orderButton().disabled).toBe(true);
    fail = false;
    fireEvent.click(screen.getByRole("button", { name: "Tải lại báo giá" }));
    await readyToOrder();
    fireEvent.change(screen.getByPlaceholderText("Nhập mã giảm giá"), { target: { value: "sale10" } });
    expect(orderButton().disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    expect(orderButton().disabled).toBe(true);
    await act(async () => gate.resolve());
    await screen.findByText(/Đã áp dụng SALE10/);
    fireEvent.click(orderButton());
    await waitFor(() => expect(orders[0].body).toMatchObject({ couponCode: "SALE10", expectedTotalAmount: 90000 }));
  });

  it("ignores a late quote for a previous coupon and submits the current total only once", async () => {
    const adapter = api.defaults.adapter;
    if (typeof adapter !== "function") throw new Error("Missing checkout adapter");
    const oldQuote = deferred<void>();
    const order = deferred<void>();
    const started = deferred<void>();
    let submissions = 0;
    api.defaults.adapter = async config => {
      if (config.url === "/orders/quote") {
        const request: OrderQuotePayload = JSON.parse(config.data);
        if (request.couponCode === "OLD") {
          started.resolve();
          await oldQuote.promise;
          return reply(config, quoteBody(request, 20000));
        }
      }
      if (config.url === "/orders" && config.method === "post") {
        submissions++;
        await order.promise;
      }
      return adapter(config);
    };
    showCheckout();
    await readyToOrder();
    const coupon = screen.getByRole("textbox", { name: "Mã giảm giá" });
    const apply = screen.getByRole("button", { name: "Áp dụng" });
    fireEvent.change(coupon, { target: { value: "OLD" } });
    fireEvent.click(apply);
    await started.promise;
    fireEvent.change(coupon, { target: { value: "NEW" } });
    fireEvent.click(apply);
    await screen.findByText(/Đã áp dụng NEW/);
    await act(async () => oldQuote.resolve());
    const submit = orderButton();
    act(() => { submit.click(); submit.click(); });
    await waitFor(() => expect(submissions).toBe(1));
    expect(submit.disabled).toBe(true);
    await act(async () => order.resolve());
    await waitFor(() => expect(orders).toHaveLength(1));
    expect(orders[0].body).toMatchObject({ couponCode: "NEW", expectedTotalAmount: 90000 });
  });

  it("requires a fresh click at the changed total after a price conflict", async () => {
    const adapter = api.defaults.adapter;
    let priceChanged = false;
    api.defaults.adapter = async (config) => {
      if (config.url === "/orders" && !priceChanged) {
        priceChanged = true;
        return reply(config, { code: "ORDER_PRICE_CHANGED" }, 409);
      }
      if (config.url === "/orders/quote" && priceChanged) return reply(config, quoteBody(JSON.parse(config.data), 100000));
      if (typeof adapter !== "function") throw new Error("Missing test adapter");
      return adapter(config);
    };
    showCheckout();
    await readyToOrder();
    fireEvent.click(orderButton());
    await screen.findByText(/Tổng tiền đã thay đổi/);
    const confirm = await screen.findByRole("button", { name: /^Đặt hàng.*130/ });
    expect(navigation.push).not.toHaveBeenCalled();
    expect(orders).toHaveLength(0);
    fireEvent.click(confirm);
    await waitFor(() => expect(orders[0].body.expectedTotalAmount).toBe(130000));
  });

  it("retries the frozen payload and key after timeout, and navigates even when cart cleanup fails", async () => {
    const adapter = api.defaults.adapter;
    api.defaults.adapter = async (config) => {
      if (config.url === "/orders" && orders.length === 0) {
        orders.push({ body: JSON.parse(config.data), key: String(config.headers.get("Idempotency-Key")) });
        throw new Error("test timeout");
      }
      if (typeof adapter !== "function") throw new Error("Missing test adapter");
      return adapter(config);
    };
    showCheckout();
    await readyToOrder();
    await act(async () => {
      const button = orderButton();
      fireEvent.click(button);
      fireEvent.click(button);
    });
    const retry = await screen.findByRole("button", { name: "Thử lại" });
    expect(orders).toHaveLength(1);
    expect(orders[0].key).toMatch(/^[\da-f-]{36}$/);
    fireEvent.click(retry);
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/orders/new-order"));
    expect(orders).toEqual([orders[0], orders[0]]);
    await waitFor(() => expect(clearCount).toBe(1));
  });
});
