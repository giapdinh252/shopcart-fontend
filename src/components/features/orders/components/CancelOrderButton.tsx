"use client";

import { useState } from "react";
import { canCancelOrder } from "@/utils/orderHelper";
import type { OrderStatus } from "@/app/models/OrderModel";

interface CancelOrderButtonProps {
  status: OrderStatus;
  isMutating: boolean;
  onConfirm: () => Promise<void>;
}

export function CancelOrderButton({
  status,
  isMutating,
  onConfirm,
}: CancelOrderButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!canCancelOrder(status)) return null;

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="text-xs text-danger font-bold underline"
      >
        Hủy đơn hàng
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-ink-secondary">Xác nhận hủy đơn này?</span>
      <button
        onClick={async () => {
          try {
            await onConfirm();
            setConfirming(false);
          } catch {
            // Giữ trạng thái xác nhận để cho phép bấm thử lại.
          }
        }}
        disabled={isMutating}
        className="text-xs font-bold text-white bg-danger-solid rounded-pill px-4 py-1.5 disabled:opacity-40"
      >
        {isMutating ? "Đang hủy..." : "Xác nhận hủy"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        disabled={isMutating}
        className="rounded-pill border border-line-strong bg-surface px-4 py-1.5 text-xs font-bold disabled:opacity-40"
      >
        Giữ đơn
      </button>
    </div>
  );
}
