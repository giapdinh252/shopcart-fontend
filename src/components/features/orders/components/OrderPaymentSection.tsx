import { useState, type ReactNode } from "react";
import { CircleX } from "lucide-react";
import {
  paymentMethodLabels,
  type OrderPayment,
} from "@/app/models/OrderModel";
import { useStartMomo } from "@/hooks/usePayments";
import { getOrderApiErrorMessage } from "@/hooks/useOrders";
import { formatDateVI, formatVND } from "@/utils/format";

export function OrderPaymentSection({
  orderId,
  payment,
  refresh,
  cancelAction,
}: {
  orderId: string;
  payment: OrderPayment;
  refresh: () => void;
  cancelAction?: ReactNode;
}) {
  const { trigger, isMutating } = useStartMomo();
  const [error, setError] = useState<string>();
  const status =
    payment.status === "SUCCESS"
      ? payment.method === "COD"
        ? "Đã thu tiền"
        : "Đối soát test thành công"
      : payment.status === "FAILED"
        ? "Đã đóng thanh toán"
        : payment.status === "REFUNDED"
          ? "Đã hoàn tiền"
          : payment.method === "COD"
            ? "Chưa thu"
            : "Đang chờ đối soát";

  const openMomo = async () => {
    setError(undefined);
    try {
      const url = await trigger(orderId);
      window.location.assign(url);
    } catch (cause) {
      setError(
        getOrderApiErrorMessage(
          cause,
          "Không mở được MoMo sandbox. Vui lòng thử lại.",
        ),
      );
      refresh();
    }
  };

  if (payment.method === "MOMO") {
    const cancelled = payment.status === "PENDING" && payment.gatewayResultCode === 1006;
    const pending = payment.status === "PENDING" && !payment.hasLateReceipt;
    return (
      <section className="mt-6 space-y-5 border-t border-line pt-6" aria-label="Thanh toán MoMo">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold">Thanh toán MoMo</h2>
          {cancelled ? <span role="status" className="rounded-pill bg-danger-surface px-3 py-1 text-xs font-bold text-danger">Đã hủy thanh toán</span> : <span role="status">{status}</span>}
        </div>
        {cancelled ? (
          <>
            <p className="flex items-center gap-2 font-semibold text-danger"><CircleX size={20} aria-hidden="true" />Bạn đã hủy giao dịch thanh toán</p>
            <p className="text-sm text-ink-secondary">{payment.canStart ? "Bạn có thể thanh toán lại trước khi đơn hàng hết hạn." : "Hiện không thể mở lại thanh toán cho đơn này."}</p>
          </>
        ) : pending && payment.gatewayResultCode ? (
          <p className="text-sm text-danger">MoMo chưa hoàn tất thanh toán (mã {payment.gatewayResultCode}).</p>
        ) : null}
        {payment.hasLateReceipt ? <p>Đã ghi nhận thanh toán đến muộn; đơn không được mở lại và cần đối soát.</p> : null}
        {payment.hasAdditionalReceipt ? <p className="text-sm text-warning">Có giao dịch thanh toán bổ sung cần đối soát; đơn chỉ được xác nhận một lần.</p> : null}
        {payment.transactionId ? <p className="break-all text-sm">Mã giao dịch: <code>{payment.transactionId}</code></p> : null}
        <dl className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2"><dt className="text-ink-muted">Số tiền</dt><dd className="text-right font-bold">{formatVND(payment.amount)}</dd></div>
          {payment.expiresAt && pending ? <div className="flex flex-wrap items-center justify-between gap-2"><dt className="text-ink-muted">Hạn thanh toán</dt><dd className="text-right font-bold">{formatDateVI(payment.expiresAt)}</dd></div> : null}
        </dl>
        {pending ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {payment.canStart ? <button type="button" disabled={isMutating} onClick={() => void openMomo()} className="min-h-12 flex-1 rounded-pill bg-primary px-6 py-3 font-bold text-white transition-colors enabled:hover:bg-primary-hover disabled:opacity-50">{isMutating ? "Đang mở..." : cancelled ? "Thanh toán lại" : "Mở MoMo sandbox"}</button> : null}
            {cancelAction ? <div className="rounded-card border border-danger-line px-4 py-3 text-center">{cancelAction}</div> : null}
          </div>
        ) : null}
        {pending ? <p className="text-sm text-ink-muted">Đơn hàng sẽ tự động xác nhận sau khi thanh toán thành công.</p> : null}
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      </section>
    );
  }

  return (
    <section
      className="mt-6 space-y-2 border-t border-line pt-6"
      aria-label="Thanh toán"
    >
      <h2 className="font-extrabold">{paymentMethodLabels[payment.method]}</h2>
      {payment.method === "BANK_TRANSFER_SIM" ? (
        <p className="font-semibold text-warning">
          Mô phỏng – không chuyển tiền thật
        </p>
      ) : null}
      <p role="status">{status}</p>
      {payment.hasLateReceipt ? <p>Đã ghi nhận thanh toán đến muộn; đơn không được mở lại và cần đối soát.</p> : null}
      {payment.transactionId ? <p className="break-all">Mã giao dịch: <code>{payment.transactionId}</code></p> : null}
      <p>Số tiền: {formatVND(payment.amount)}</p>
      {payment.method === "BANK_TRANSFER_SIM" ? (
        <p className="break-all">
          Mã tham chiếu test: <code>{payment.reference}</code>
        </p>
      ) : null}
      {payment.expiresAt && payment.status === "PENDING" ? (
        <p>Hạn thanh toán: {formatDateVI(payment.expiresAt)}</p>
      ) : null}
      {payment.status === "PENDING" ? (
        <button type="button" onClick={refresh} className="block underline">
          Cập nhật trạng thái thanh toán
        </button>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </section>
  );
}
