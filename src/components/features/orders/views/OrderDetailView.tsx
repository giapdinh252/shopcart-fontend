"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getOrderApiErrorMessage,
  useCancelOrder,
  useOrderDetail,
} from "@/hooks/useOrders";
import { formatDateVI } from "@/utils/format";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { OrderItemsSection } from "../components/OrderItemsSection";
import { OrderShippingSection } from "../components/OrderShippingSection";
import { CancelOrderButton } from "../components/CancelOrderButton";
import { OrdersBreadcrumb } from "../components/OrdersBreadcrumb";
import { OrderDetailSkeleton } from "../skeletons/OrderDetailSkeleton";
import { useOrderPayment } from "@/hooks/usePayments";
import { OrderPaymentSection } from "../components/OrderPaymentSection";

export default function OrderDetailView() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data: order, isLoading, error, mutate } = useOrderDetail(id || null);
  const {
    data: payment,
    error: paymentError,
    mutate: refreshPayment,
  } = useOrderPayment(order?.paymentMethod ? id : null);
  // Payment polling is a signal to reload the authoritative order, not a
  // second source of truth for its status after payment polling has stopped.
  const paymentOrderStatus = payment?.orderStatus;
  useEffect(() => {
    if (paymentOrderStatus && paymentOrderStatus !== "PENDING") {
      void mutate().catch(() => undefined);
    }
  }, [paymentOrderStatus, mutate]);
  const refresh = () => {
    void Promise.allSettled([mutate(), refreshPayment()]);
  };
  const { trigger: cancel, isMutating } = useCancelOrder();
  const [msg, setMsg] = useState<string | null>(null);

  const onCancel = async () => {
    if (!id) return;
    setMsg(null);
    try {
      const cancelled = await cancel(id);
      await mutate(cancelled, { revalidate: false });
      void refreshPayment().catch(() => undefined);
      setMsg("Đã hủy đơn hàng.");
    } catch (e: unknown) {
      setMsg(
        getOrderApiErrorMessage(
          e,
          "Hủy đơn thất bại (chỉ hủy được đơn PENDING).",
        ),
      );
    }
  };

  return (
    <div className="w-full bg-surface-muted min-h-screen py-8">
      <div className="page-container [--page-max:56rem] space-y-6">
        <OrdersBreadcrumb
          trail={
            <>
              <Link href="/orders">Đơn hàng</Link>
              <span>/</span>
              <span className="font-bold text-ink">Chi tiết</span>
            </>
          }
        />

        {isLoading ? (
          <OrderDetailSkeleton embedded />
        ) : !order ? (
          <div className="bg-surface rounded-panel p-10 text-center space-y-3">
            <p className="font-bold">Không tìm thấy đơn hàng</p>
            <button
              onClick={() => router.push("/orders")}
              className="text-sm underline"
            >
              Về danh sách
            </button>
          </div>
        ) : (
          <>
            {error ? (
              <p role="alert">
                Không cập nhật được trạng thái đơn. Đang hiển thị dữ liệu đã tải.{' '}
                <button type="button" onClick={refresh} className="underline">Thử lại</button>
              </p>
            ) : null}
            <div className="space-y-2 rounded-panel border border-line bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h1 className="min-w-0 break-words text-xl font-extrabold">{order.orderCode}</h1>
                {order.status === "PENDING" && order.paymentMethod === "MOMO" && payment?.status !== "SUCCESS" ? (
                  <span className="shrink-0 rounded-pill bg-warning-surface px-3 py-1 text-xs font-bold text-warning">Chờ thanh toán</span>
                ) : <OrderStatusBadge
                  status={order.status}
                />}
              </div>
              <p className="text-xs text-ink-muted">
                Đặt lúc {formatDateVI(order.createdAt)}
              </p>
              {msg ? <p className="text-sm text-ink-secondary">{msg}</p> : null}
              {payment?.status !== "SUCCESS" && (order.paymentMethod !== "MOMO" || !payment || paymentError) ? (
                <CancelOrderButton
                  status={order.status}
                  isMutating={isMutating}
                  onConfirm={onCancel}
                />
              ) : null}
            {paymentError ? (
              <p role="alert">
                Không tải được trạng thái thanh toán.{" "}
                <button type="button" onClick={refresh} className="underline">
                  Thử lại
                </button>
              </p>
            ) : payment ? (
              <OrderPaymentSection
                orderId={id}
                payment={{ ...payment, canStart: payment.canStart && order.status === "PENDING" }}
                refresh={refresh}
                cancelAction={payment.method === "MOMO" ? <CancelOrderButton status={order.status} isMutating={isMutating} onConfirm={onCancel} /> : undefined}
              />
            ) : null}
            </div>
            <OrderItemsSection order={order} />
            <OrderShippingSection order={order} />
          </>
        )}
      </div>
    </div>
  );
}
