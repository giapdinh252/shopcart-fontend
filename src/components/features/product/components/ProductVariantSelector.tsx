"use client";

import { getColorClass } from "@/utils/colorHelper";
import { attributeValues, isValueAvailable } from "@/utils/variant-selection";
import type {
  VariantAttributeConfig,
} from "@/utils/productHelper";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

interface ProductVariantSelectorProps {
  variants: ProductVariantResponseDto[];
  configs: VariantAttributeConfig[];
  selected: Record<string, string>;
  quantity?: number;
  onSelect: (key: string, value: string) => void;
}

export function ProductVariantSelector({
  variants,
  configs,
  selected,
  quantity = 1,
  onSelect,
}: ProductVariantSelectorProps) {
  if (!variants || variants.length === 0) return null;
  if (!configs || configs.length === 0) return null;

  const grouped = attributeValues(variants);

  const isAvailable = (key: string, value: string) =>
    isValueAvailable(variants, key, value, quantity);

  return (
    <div className="space-y-5">
      {configs.map((cfg) => {
        const values = grouped[cfg.key] || [];
        if (values.length === 0) return null;
        const activeValue = selected[cfg.key];

        return (
          <div key={cfg.key} className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-ink">
                {cfg.label}:
              </span>
              <span className="text-sm font-medium text-ink-secondary">
                {activeValue || `Chọn ${cfg.label.toLowerCase()}`}
              </span>
            </div>

            {cfg.type === "color" ? (
              <div className="flex items-center gap-3 flex-wrap">
                {values.map((value) => {
                  const available = isAvailable(cfg.key, value);
                  const isSelected = activeValue === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      title={value}
                      aria-label={value}
                      aria-pressed={isSelected}
                      disabled={!available}
                      onClick={() => onSelect(cfg.key, value)}
                      className={`w-9 h-9 rounded-pill flex items-center justify-center transition-all ${
                        isSelected
                          ? "ring-2 ring-primary ring-offset-2"
                          : "hover:scale-105"
                      } ${!available ? "opacity-30 cursor-not-allowed" : ""}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-pill border border-black/10 ${getColorClass(value)}`}
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 flex-wrap">
                {values.map((value) => {
                  const available = isAvailable(cfg.key, value);
                  const isSelected = activeValue === value;
                  const plain = cfg.type === "text";
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={!available}
                      onClick={() => onSelect(cfg.key, value)}
                      className={`rounded-control border text-sm font-semibold transition-all active:scale-95 ${
                        plain ? "px-2 py-1" : "min-w-14 px-4 py-2"
                      } ${cfg.type === "box" ? "min-w-12 px-3" : ""} ${
                        isSelected
                          ? "border-primary bg-primary text-white shadow-sm"
                          : plain
                            ? "border-transparent bg-transparent text-ink-secondary hover:text-ink"
                            : "border-line-strong bg-surface text-ink hover:border-primary"
                      } ${
                        !available
                          ? "opacity-40 cursor-not-allowed line-through hover:border-line-strong"
                          : ""
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
