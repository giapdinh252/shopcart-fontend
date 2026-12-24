import type { OrderResponse } from "@/app/models/OrderModel";
import { calcLineTotal, formatDiscount, formatVND } from "@/utils/format";

export function OrderItemsSection({ order }: { order: OrderResponse }) {
  return (
    <div className="space-y-3 rounded-panel border border-line bg-surface p-5 sm:p-6">
      <h2 className="font-extrabold">Sản phẩm</h2>
      {(order.items ?? []).map((it) => (
        <div key={it.id} className="flex justify-between gap-4 text-sm">
          <div className="min-w-0">
            <p className="line-clamp-2 font-bold">{it.productName}</p>
            <p className="break-words text-xs text-ink-muted">
              {it.sku} • Số lượng: {it.quantity}
            </p>
          </div>
          <p className="shrink-0 text-right font-bold">
            {formatVND(calcLineTotal(it.price, it.quantity))}
          </p>
        </div>
      ))}
      <div className="space-y-1 border-t border-line pt-3 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Tạm tính</span>
          <span className="text-right font-bold">{formatVND(order.subTotal)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Phí vận chuyển</span>
          <span className="text-right font-bold">{formatVND(order.shippingFee)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Giảm giá</span>
          <span className="text-right font-bold">{formatDiscount(order.discountAmount)}</span>
        </div>
        <div className="flex justify-between gap-4 text-base font-extrabold">
          <span>Tổng cộng</span>
          <span className="text-right">{formatVND(order.totalAmount)}</span>
        </div>
      </div>
    </div>
  );
}
