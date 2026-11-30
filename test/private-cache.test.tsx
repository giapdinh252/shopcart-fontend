import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useEffect, useState } from "react";
import SessionProvider from "@/components/common/SessionProvider";
import { useCart } from "@/hooks/useCart";
import { useMyOrders, useCreateOrder } from "@/hooks/useOrders";
import { useProfile } from "@/hooks/useProfile";
import { useAvailableCoupons, useValidateCoupon } from "@/hooks/useCoupons";
import { useAuthMutations } from "@/hooks/useAuth";
import api from "@/lib/axios";
import { authTransport } from "@/lib/refresh-session";
import { readSession, SESSION_STORAGE_KEY, writeSession } from "@/lib/auth-storage";
import { useAuthStore } from "@/stores/useAuthStore";
import { deferred, reply, resetAuth, userA, userB } from "./helpers";

function PrivatePanel() {
  const cart = useCart();
  const orders = useMyOrders();
  const profile = useProfile();
  const coupons = useAvailableCoupons(100000);
  const [address, setAddress] = useState("");
  const [discount, setDiscount] = useState("");
  return <>
    <div data-testid="cart">{cart.items.map((item) => item.id).join(",")}</div>
    <div data-testid="orders">{orders.data?.data.map((order) => order.id).join(",")}</div>
    <div data-testid="profile">{profile.data?.fullName}</div>
    <div data-testid="coupons">{coupons.data?.map((coupon) => coupon.code).join(",")}</div>
    <input aria-label="address" value={address} onChange={(event) => setAddress(event.target.value)} />
    <input aria-label="discount" value={discount} onChange={(event) => setDiscount(event.target.value)} />
  </>;
}

describe("Private cache and view state isolation", () => {
  beforeEach(async () => {
    await resetAuth();
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    api.defaults.adapter = async (config) => {
      const owner = config.headers.Authorization === "Bearer access-a" ? "A" : "B";
      if (config.url === "/carts") return reply(config, { data: { items: [{ id: `cart-${owner}`, quantity: 1 }] } });
      if (config.url === "/orders") return reply(config, { data: [{ id: `order-${owner}` }], meta: { page: 1, itemsPerPage: 10, totalItems: 1, totalPages: 1 } });
      if (config.url?.startsWith("/users/profile")) return reply(config, { data: { fullName: `Profile ${owner}` } });
      return reply(config, { data: [{ code: `COUPON-${owner}` }] });
    };
    authTransport.defaults.adapter = async () => { throw new Error("Unexpected test auth request"); };
  });

  it("switching accounts hides old cart/orders/profile/coupons immediately and resets forms", async () => {
    const next = deferred<void>();
    render(<SessionProvider><PrivatePanel /></SessionProvider>);
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-A"));
    expect(screen.getByTestId("orders").textContent).toBe("order-A");
    expect(screen.getByTestId("profile").textContent).toBe("Profile A");
    fireEvent.change(screen.getByLabelText("address"), { target: { value: "Private address A" } });
    fireEvent.change(screen.getByLabelText("discount"), { target: { value: "COUPON-A" } });
    const adapter = api.defaults.adapter;
    api.defaults.adapter = async (config) => {
      await next.promise;
      if (typeof adapter !== "function") throw new Error("Missing test adapter");
      return adapter(config);
    };
    await act(async () => { await useAuthStore.getState().setAuth("access-b", userB, "refresh-b"); });
    for (const id of ["cart", "orders", "profile", "coupons"]) expect(screen.getByTestId(id).textContent).toBe("");
    expect((screen.getByLabelText("address") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("discount") as HTMLInputElement).value).toBe("");
    await act(async () => { next.resolve(); });
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-B"));
    expect(screen.getByTestId("coupons").textContent).toBe("COUPON-B");
  });

  it("logout removes displayed private data and login again cannot reuse old cache", async () => {
    render(<SessionProvider><PrivatePanel /></SessionProvider>);
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-A"));
    const original = readSession().session!.id;
    await act(async () => { await useAuthStore.getState().clearAuth(); });
    for (const id of ["cart", "orders", "profile", "coupons"]) expect(screen.getByTestId(id).textContent).toBe("");
    await act(async () => { await useAuthStore.getState().setAuth("access-a", userA, "refresh-a2"); });
    expect(readSession().session!.id).not.toBe(original);
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-A"));
  });

  it("storage events update the mounted UI from the latest stored value, not a stale event payload", async () => {
    render(<SessionProvider><PrivatePanel /></SessionProvider>);
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-A"));
    await act(async () => {
      writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
      window.dispatchEvent(new StorageEvent("storage", { key: SESSION_STORAGE_KEY, newValue: "stale-event" }));
    });
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-B"));
    await act(async () => {
      localStorage.clear();
      window.dispatchEvent(new StorageEvent("storage", { key: null }));
    });
    expect(screen.getByTestId("profile").textContent).toBe("");
  });

  it("late responses from the preceding session never populate the current cache", async () => {
    const gate = deferred<void>();
    const started = deferred<void>();
    const adapter = api.defaults.adapter;
    api.defaults.adapter = async (config) => {
      if (config.headers.Authorization === "Bearer access-a") { started.resolve(); await gate.promise; }
      if (typeof adapter !== "function") throw new Error("Missing test adapter");
      return adapter(config);
    };
    render(<SessionProvider><PrivatePanel /></SessionProvider>);
    await started.promise;
    await act(async () => { await useAuthStore.getState().setAuth("access-b", userB, "refresh-b"); });
    await waitFor(() => expect(screen.getByTestId("cart").textContent).toBe("cart-B"));
    await act(async () => { gate.resolve(); });
    expect(screen.getByTestId("cart").textContent).toBe("cart-B");
    expect(screen.getByTestId("orders").textContent).toBe("order-B");
  });

  it("an old mutation closure cannot create an order under a new account", async () => {
    let create: ReturnType<typeof useCreateOrder>["trigger"];
    function MutationPanel() {
      const trigger = useCreateOrder().trigger;
      useEffect(() => { create = trigger; }, [trigger]);
      return null;
    }
    render(<SessionProvider><MutationPanel /></SessionProvider>);
    const old = create!;
    await act(async () => { await useAuthStore.getState().setAuth("access-b", userB, "refresh-b"); });
    await expect(old({ shippingAddress: { receiverName: "Test", phoneNumber: "test", province: "test", district: "test", ward: "test", detailAddress: "test" }, items: [] }))
      .rejects.toMatchObject({ name: "SessionChangedError" });
  });

  it("coupon mutation results are removed when the account changes", async () => {
    let validate: ReturnType<typeof useValidateCoupon>["trigger"];
    function CouponPanel() {
      const mutation = useValidateCoupon();
      useEffect(() => { validate = mutation.trigger; }, [mutation.trigger]);
      return <div data-testid="validated">{mutation.data?.code}</div>;
    }
    api.defaults.adapter = async (config) => reply(config, { data: { code: "PRIVATE-A", discountAmount: 1000 } });
    render(<SessionProvider><CouponPanel /></SessionProvider>);
    await act(async () => { await validate!({ code: "PRIVATE-A", orderTotal: 100000 }); });
    expect(screen.getByTestId("validated").textContent).toBe("PRIVATE-A");
    await act(async () => { await useAuthStore.getState().setAuth("access-b", userB, "refresh-b"); });
    expect(screen.getByTestId("validated").textContent).toBe("");
  });

  it("an in-flight coupon mutation cannot expose its old result after account switching", async () => {
    let validate: ReturnType<typeof useValidateCoupon>["trigger"];
    function CouponPanel() {
      const mutation = useValidateCoupon();
      useEffect(() => { validate = mutation.trigger; }, [mutation.trigger]);
      return <div data-testid="validated">{mutation.data?.code}</div>;
    }
    const gate = deferred<void>();
    const started = deferred<void>();
    api.defaults.adapter = async (config) => {
      started.resolve(); await gate.promise;
      return reply(config, { data: { code: "LATE-PRIVATE-A", discountAmount: 1000 } });
    };
    render(<SessionProvider><CouponPanel /></SessionProvider>);
    const request = validate!({ code: "A", orderTotal: 100000 }).catch((error: unknown) => error);
    await started.promise;
    await act(async () => { await useAuthStore.getState().setAuth("access-b", userB, "refresh-b"); });
    await act(async () => { gate.resolve(); await request; });
    expect(await request).toMatchObject({ name: "SessionChangedError" });
    expect(screen.getByTestId("validated").textContent).toBe("");
  });

  it("a login response arriving after logout cannot sign the user back in", async () => {
    let login: ReturnType<typeof useAuthMutations>["login"]["trigger"];
    function LoginPanel() {
      const trigger = useAuthMutations().login.trigger;
      useEffect(() => { login = trigger; }, [trigger]);
      return null;
    }
    await useAuthStore.getState().clearAuth();
    const gate = deferred<void>();
    const started = deferred<void>();
    api.defaults.adapter = async (config) => { started.resolve(); await gate.promise; return reply(config, { data: { accessToken: "access-a", refreshToken: "refresh-a", user: userA } }); };
    render(<SessionProvider><LoginPanel /></SessionProvider>);
    const request = login!({ email: userA.email, password: "test-only" }).catch((error: unknown) => error);
    await started.promise;
    await act(async () => { await useAuthStore.getState().clearAuth(); });
    gate.resolve();
    expect(await request).toBeInstanceOf(Error);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
