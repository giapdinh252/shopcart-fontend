"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

const FILTER_OPTIONS = [
  "Headphone Type",
  "Price",
  "Review",
  "Color",
  "Material",
  "Offer",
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
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3F4F6] hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>{filter}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
          </button>
        ))}

        <button
          type="button"
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E5E7EB] hover:bg-gray-300 text-gray-900 text-xs sm:text-sm font-bold transition-colors"
        >
          <span>All Filters</span>
          <SlidersHorizontal className="w-3.5 h-3.5 text-gray-700" />
        </button>
      </div>

      <div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 bg-white hover:border-gray-400 text-gray-800 text-xs sm:text-sm font-semibold transition-colors"
        >
          <span>Sort by</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
