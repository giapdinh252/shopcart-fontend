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
  const pages = Array.from({ length: Math.min(safeTotal, 5) }, (_, i) => {
    if (safeTotal <= 5) return i + 1;
    if (safePage <= 3) return i + 1;
    if (safePage >= safeTotal - 2) return safeTotal - 4 + i;
    return safePage - 2 + i;
  });

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <button
        disabled={safePage <= 1}
        onClick={() => onChange(Math.max(1, safePage - 1))}
        className="rounded-pill border border-line-strong bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-primary disabled:opacity-40"
      >
        Trước
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === safePage ? "page" : undefined}
          className={
            p === safePage
              ? "rounded-pill bg-primary px-4 py-2 text-sm font-bold text-white"
              : "rounded-pill border border-line-strong bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-primary"
          }
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onChange(safePage + 1)}
        disabled={safePage >= safeTotal}
        className="rounded-pill border border-line-strong bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-primary disabled:opacity-40"
      >
        Sau
      </button>
      <span className="text-xs text-ink-muted ml-1">
        Trang {safePage}/{safeTotal} • {totalItems} đơn hàng
      </span>
    </div>
  );
}
