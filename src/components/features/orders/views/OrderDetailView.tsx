"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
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

export default function OrderDetailView() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data: order, isLoading, error, mutate } = useOrderDetail(id || null);
  const { trigger: cancel, isMutating } = useCancelOrder();
  const [msg, setMsg] = useState<string | null>(null);

  const onCancel = async () => {
    if (!id) return;
    setMsg(null);
    try {
      await cancel(id);
      await mutate();
      setMsg("Đã hủy đơn hàng.");
    } catch (e: unknown) {
      setMsg(
        getOrderApiErrorMessage(e, "Hủy đơn thất bại (chỉ hủy được đơn PENDING)."),
      );
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-6 space-y-6">
        <OrdersBreadcrumb
          trail={
            <>
              <Link href="/orders">Đơn hàng</Link>
              <span>/</span>
              <span className="font-bold text-gray-900">Chi tiết</span>
            </>
          }
        />

        {isLoading ? (
          <OrderDetailSkeleton />
        ) : error || !order ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3">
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
            <div className="bg-white border rounded-3xl p-6 space-y-2">
              <div className="flex justify-between">
                <h1 className="text-xl font-extrabold">{order.orderCode}</h1>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="text-xs text-gray-500">
                Đặt lúc {formatDateVI(order.createdAt)}
              </p>
              {msg ? <p className="text-sm text-gray-700">{msg}</p> : null}
              <CancelOrderButton
                status={order.status}
                isMutating={isMutating}
                onConfirm={onCancel}
              />
            </div>

            <OrderItemsSection order={order} />
            <OrderShippingSection order={order} />
          </>
        )}
      </div>
    </div>
  );
}
