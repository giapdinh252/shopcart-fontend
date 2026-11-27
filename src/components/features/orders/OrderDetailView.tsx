"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCancelOrder, useOrderDetail } from "@/hooks/useOrders";
import { useState } from "react";

function formatVND(n: number | string) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

export default function OrderDetailView() {
  const params = useParams();
  const router = useRouter();
  const id = (params?.id as string) ?? "";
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
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Hủy đơn thất bại (chỉ hủy được đơn PENDING).",
      );
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-6 space-y-6">
        <nav className="text-xs text-gray-500 flex gap-2">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <Link href="/orders">Đơn hàng</Link>
          <span>/</span>
          <span className="font-bold text-gray-900">Chi tiết</span>
        </nav>

        {isLoading ? (
          <p className="text-sm text-gray-500">Đang tải chi tiết...</p>
        ) : error || !order ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3">
            <p className="font-bold">Không tìm thấy đơn hàng</p>
            <button onClick={() => router.push("/orders")} className="text-sm underline">
              Về danh sách
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white border rounded-3xl p-6 space-y-2">
              <div className="flex justify-between">
                <h1 className="text-xl font-extrabold">{order.orderCode}</h1>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100">
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Đặt lúc {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
              {msg ? <p className="text-sm text-gray-700">{msg}</p> : null}
              {order.status === "PENDING" ? (
                <button
                  onClick={onCancel}
                  disabled={isMutating}
                  className="text-xs text-red-600 font-bold underline disabled:opacity-40"
                >
                  {isMutating ? "Đang hủy..." : "Hủy đơn hàng"}
                </button>
              ) : null}
            </div>

            <div className="bg-white border rounded-3xl p-6 space-y-3">
              <h2 className="font-extrabold">Sản phẩm</h2>
              {(order.items ?? []).map((it) => (
                <div key={it.id} className="flex justify-between text-sm gap-4">
                  <div className="min-w-0">
                    <p className="font-bold truncate">{it.productName}</p>
                    <p className="text-xs text-gray-500">
                      {it.sku} • SL: {it.quantity}
                    </p>
                  </div>
                  <p className="font-bold shrink-0">
                    {formatVND(Number(it.price) * it.quantity)}
                  </p>
                </div>
              ))}
              <div className="border-t pt-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Tạm tính</span>
                  <span className="font-bold">{formatVND(order.subTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Phí ship</span>
                  <span className="font-bold">{formatVND(order.shippingFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Giảm giá</span>
                  <span className="font-bold">-{formatVND(order.discountAmount)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-base">
                  <span>Tổng</span>
                  <span>{formatVND(order.totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border rounded-3xl p-6 text-sm space-y-1">
              <h2 className="font-extrabold">Giao tới</h2>
              <p className="font-bold">
                {(order.shippingAddress?.receiverName as string) ?? ""} •{" "}
                {(order.shippingAddress?.phoneNumber as string) ?? ""}
              </p>
              <p className="text-gray-600">
                {[
                  order.shippingAddress?.detailAddress,
                  order.shippingAddress?.ward,
                  order.shippingAddress?.district,
                  order.shippingAddress?.province,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {order.note ? <p className="text-gray-500">Ghi chú: {order.note}</p> : null}
              {order.couponCode ? (
                <p className="text-gray-500">Coupon: {order.couponCode}</p>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
