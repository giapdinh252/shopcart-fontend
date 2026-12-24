import { Pagination } from "@/components/common/Pagination";

interface OrdersPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onChange: (next: number) => void;
}

export function OrdersPagination({
  page,
  totalPages,
  totalItems,
  onChange,
}: OrdersPaginationProps) {
  const safeTotal = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(1, page || 1), safeTotal);
  return (
    <div className="space-y-2 text-center">
      <Pagination label="Phân trang đơn hàng" page={safePage} totalPages={safeTotal} onChange={onChange} />
      <p className="text-xs text-ink-muted">Trang {safePage}/{safeTotal} • {totalItems} đơn hàng</p>
    </div>
  );
}
