import Link from "next/link";

export function OrdersEmptyState() {
  return (
    <div className="bg-surface rounded-panel p-10 text-center">
      <p className="font-bold">Chưa có đơn hàng nào</p>
      <Link href="/" className="text-sm underline">
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}
