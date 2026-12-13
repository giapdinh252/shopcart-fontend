import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import SessionProvider from "@/components/common/SessionProvider";
import OrderDetailView from "@/components/features/orders/views/OrderDetailView";
import api from "@/lib/axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { reply, resetAuth, userA } from "./helpers";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "sandbox-order" }),
  useRouter: () => ({ push: vi.fn() }),
}));

it("reads MoMo status from the server again when reopening an order", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  let status = "PENDING";
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") {
      return reply(config, { success: true, data: {
        method: "MOMO", status, amount: 30000, reference: "sandbox-order",
        expiresAt: "2026-12-05T10:00:00Z", canStart: status === "PENDING",
        gatewayResultCode: status === "PENDING" ? null : 0, orderStatus: "PENDING",
      } });
    }
    return reply(config, { success: true, data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO",
      status: "PENDING", createdAt: "2026-12-05T09:30:00Z", items: [],
      shippingAddress: {}, subTotal: 0, shippingFee: 30000, discountAmount: 0, totalAmount: 30000,
    } });
  };
  const openOrder = () => render(<SessionProvider><OrderDetailView /></SessionProvider>);
  const first = openOrder();
  await screen.findByText("Đang chờ đối soát");
  first.unmount();
  status = "SUCCESS";
  openOrder();
  await screen.findByText("Đối soát test thành công");
  expect(screen.queryByRole("button", { name: "Mở MoMo sandbox" })).toBeNull();
});

it("updates a pending MoMo order to confirmed without a click", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  let paymentReads = 0;
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") {
      expect(config.method).toBe("get");
      const confirmed = ++paymentReads > 1;
      return reply(config, { data: {
        method: "MOMO", status: confirmed ? "SUCCESS" : "PENDING", amount: 30000, reference: "sandbox-order",
        expiresAt: null, canStart: false, gatewayResultCode: confirmed ? 0 : null,
        orderStatus: confirmed ? "CONFIRMED" : "PENDING", transactionId: confirmed ? "98765" : null,
      } });
    }
    return reply(config, { data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO", status: paymentReads > 1 ? "CONFIRMED" : "PENDING",
      createdAt: "2026-12-05T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
    } });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText("Đang chờ đối soát");
  expect(screen.queryByRole("button", { name: "Kiểm tra thanh toán MoMo" })).toBeNull();
  await screen.findByText("Đã xác nhận", {}, { timeout: 8000 });
  expect(screen.getByText("Đối soát test thành công")).toBeTruthy();
  expect(screen.getByText("98765")).toBeTruthy();
}, 10_000);

it("keeps cancellation authoritative when refreshing the cached payment fails", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  let cancelled = false;
  let failedRefreshes = 0;
  const order = {
    id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO", status: "PENDING",
    createdAt: "2026-12-05T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
  };
  api.defaults.adapter = async (config) => {
    if (config.url === "/orders/sandbox-order/cancel") {
      cancelled = true;
      return reply(config, { data: { ...order, status: "CANCELLED" } });
    }
    if (config.url === "/payments/orders/sandbox-order") {
      if (cancelled) {
        failedRefreshes++;
        return reply(config, { message: "Payment temporarily unavailable" }, 503);
      }
      return reply(config, { data: {
        method: "MOMO", status: "PENDING", orderStatus: "PENDING", amount: 30000,
        reference: "sandbox-order", expiresAt: null, canStart: true, gatewayResultCode: null,
      } });
    }
    return reply(config, { data: order });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText("Đang chờ đối soát");
  fireEvent.click(screen.getByRole("button", { name: "Hủy đơn hàng" }));
  fireEvent.click(screen.getByRole("button", { name: "Xác nhận hủy" }));
  await screen.findByText("Đã hủy đơn hàng.");
  await waitFor(() => expect(failedRefreshes).toBeGreaterThan(0));
  expect(screen.getByText("Đã hủy")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Hủy đơn hàng" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Mở MoMo sandbox" })).toBeNull();
});

it("does not replace a newer shipped order with a cached confirmed payment snapshot", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") return reply(config, { data: {
      method: "MOMO", status: "SUCCESS", orderStatus: "CONFIRMED", amount: 30000,
      reference: "sandbox-order", expiresAt: null, canStart: false, gatewayResultCode: 0,
    } });
    return reply(config, { data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO", status: "SHIPPED",
      createdAt: "2026-12-05T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
    } });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText("Đối soát test thành công");
  expect(screen.getByText("Đang giao")).toBeTruthy();
  expect(screen.queryByText("Đã xác nhận")).toBeNull();
});

it("uses provider-neutral wording for a late simulated transfer", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") return reply(config, { data: {
      method: "BANK_TRANSFER_SIM", status: "FAILED", orderStatus: "CANCELLED", amount: 30000,
      reference: "TEST-sandbox-order", expiresAt: null, canStart: false, gatewayResultCode: null,
      hasLateReceipt: true,
    } });
    return reply(config, { data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "BANK_TRANSFER_SIM", status: "CANCELLED",
      createdAt: "2026-12-05T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
    } });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText("Đã ghi nhận thanh toán đến muộn; đơn không được mở lại và cần đối soát.");
  expect(screen.queryByText(/MoMo đã xác nhận/)).toBeNull();
});

it("keeps a paid order visible when the payment-triggered order refresh fails", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  let orderReads = 0;
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") return reply(config, { data: {
      method: "MOMO", status: "SUCCESS", orderStatus: "CONFIRMED", amount: 30000,
      reference: "sandbox-order", expiresAt: null, canStart: false, gatewayResultCode: 0,
    } });
    if (++orderReads > 1) return reply(config, { message: "Temporarily unavailable" }, 503);
    return reply(config, { data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO", status: "PENDING",
      createdAt: "2026-12-05T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
    } });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText(/Không cập nhật được trạng thái đơn/);
  expect(screen.getByText("ORD-TEST")).toBeTruthy();
  expect(screen.getByText("Đối soát test thành công")).toBeTruthy();
  expect(screen.queryByText("Không tìm thấy đơn hàng")).toBeNull();
  expect(screen.queryByRole("button", { name: "Hủy đơn hàng" })).toBeNull();
});

it("shows a verified MoMo cancellation with retry and cancel actions while the order stays unpaid", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  api.defaults.adapter = async (config) => {
    if (config.url === "/payments/orders/sandbox-order") return reply(config, { data: {
      method: "MOMO", status: "PENDING", orderStatus: "PENDING", amount: 30000,
      reference: "sandbox-order", expiresAt: "2026-12-12T10:00:00Z", canStart: true, gatewayResultCode: 1006,
    } });
    return reply(config, { data: {
      id: "sandbox-order", orderCode: "ORD-TEST", paymentMethod: "MOMO", status: "PENDING",
      createdAt: "2026-12-11T09:30:00Z", items: [], shippingAddress: {}, totalAmount: 30000,
    } });
  };
  render(<SessionProvider><OrderDetailView /></SessionProvider>);
  await screen.findByText("Đã hủy thanh toán");
  expect(screen.getByText("Bạn đã hủy giao dịch thanh toán")).toBeTruthy();
  expect(screen.getByText("Chờ thanh toán")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Thanh toán lại" })).toBeTruthy();
  expect(screen.getAllByRole("button", { name: "Hủy đơn hàng" })).toHaveLength(1);
  expect(screen.queryByText("Đang chờ đối soát")).toBeNull();
});
