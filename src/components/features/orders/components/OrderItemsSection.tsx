import type { OrderResponse } from "@/app/models/OrderModel";
import { formatVND } from "@/utils/format";
import { calcLineTotal } from "@/utils/orderHelper";

export function OrderItemsSection({ order }: { order: OrderResponse }) {
  return (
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
            {formatVND(calcLineTotal(it.price, it.quantity))}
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
  );
}
