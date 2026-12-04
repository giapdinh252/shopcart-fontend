"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type PageItem = number | "gap";

function buildPages(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const selected = new Set(
    [1, totalPages, page - 1, page, page + 1].filter(
      (value) => value >= 1 && value <= totalPages,
    ),
  );
  const sorted = [...selected].sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((value, index) => {
    if (index > 0) {
      const gap = value - sorted[index - 1];
      if (gap === 2) items.push(sorted[index - 1] + 1);
      else if (gap > 2) items.push("gap");
    }
    items.push(value);
  });
  return items;
}

export function Pagination({
  page,
  totalPages,
  disabled = false,
  onChange,
}: {
  page: number;
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const current = Math.min(Math.max(page, 1), totalPages);
  const items = buildPages(current, totalPages);

  const base =
    "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const idle = "border border-gray-300 text-gray-700 hover:border-gray-900";
  const active = "bg-[#003d29] text-white";

  return (
    <nav
      aria-label="Phân trang sản phẩm"
      className="flex items-center justify-center gap-2 pt-4"
    >
      <button
        type="button"
        onClick={() => onChange(current - 1)}
        disabled={disabled || current <= 1}
        aria-label="Trang trước"
        className={`${base} ${idle}`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {items.map((item, index) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            disabled={disabled}
            aria-current={item === current ? "page" : undefined}
            aria-label={`Trang ${item}`}
            className={`${base} ${item === current ? active : idle}`}
          >
            {item}
          </button>
        ) : (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="px-1 text-sm text-gray-500"
          >
            …
          </span>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(current + 1)}
        disabled={disabled || current >= totalPages}
        aria-label="Trang sau"
        className={`${base} ${idle}`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
