"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

const FILTER_OPTIONS = [
  "Loại tai nghe",
  "Giá",
  "Đánh giá",
  "Màu sắc",
  "Chất liệu",
  "Ưu đãi",
];

export function CategoryFilterBar() {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const toggleFilter = (filter: string) => {
    setActiveFilter((prev) => (prev === filter ? null : filter));
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4">
      {/* Cụm Filter bên trái */}
      <div className="flex flex-wrap items-center gap-2.5">
        {FILTER_OPTIONS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => toggleFilter(filter)}
            className="flex items-center gap-1.5 rounded-pill bg-surface-inset px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-line sm:text-sm"
          >
            <span>{filter}</span>
            <ChevronDown className="w-3.5 h-3.5 text-ink-secondary" />
          </button>
        ))}

        <button
          type="button"
          className="flex items-center gap-1.5 rounded-pill bg-line px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-line-strong sm:text-sm"
        >
          <span>Tất cả bộ lọc</span>
          <SlidersHorizontal className="w-3.5 h-3.5 text-ink-secondary" />
        </button>
      </div>

      <div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-control sm:text-sm"
        >
          <span>Sắp xếp</span>
          <ChevronDown className="w-3.5 h-3.5 text-ink-secondary" />
        </button>
      </div>
    </div>
  );
}
