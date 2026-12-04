"use client";

import { useMemo, useState } from "react";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";
import {
  attributeConfigs,
  defaultSelection,
  isValueAvailable,
  resolveSelection,
  resolveVariant,
  selectedSummary,
  variantAttributeMap,
  type SelectedAttributes,
} from "@/utils/variant-selection";

export function useVariantSelection(
  variants: ProductVariantResponseDto[] = [],
  quantity = 1,
  preferredVariantId?: string,
) {
  const preferred = variants.find(
    (variant) => variant.id === preferredVariantId && variant.stock > 0,
  );
  const defaults = useMemo(
    () => (preferred ? variantAttributeMap(preferred) : defaultSelection(variants)),
    [preferred, variants],
  );
  const [picked, setPicked] = useState<SelectedAttributes | null>(null);
  const selected = picked ?? defaults;
  const variant = useMemo(
    () => (picked === null && preferred ? preferred : resolveVariant(variants, selected)),
    [picked, preferred, variants, selected],
  );
  const configs = useMemo(() => attributeConfigs(variants), [variants]);
  const safeQuantity = Math.max(1, Math.trunc(quantity) || 1);
  const canConfirm =
    !!variant && (variant.stock ?? 0) >= safeQuantity;

  const isAvailable = (key: string, value: string) =>
    isValueAvailable(variants, key, value, safeQuantity);

  const select = (key: string, value: string) => {
    setPicked(resolveSelection(variants, selected, key, value, safeQuantity));
  };

  const clear = () => setPicked({});

  return {
    selected,
    variant,
    configs,
    canConfirm,
    isAvailable,
    select,
    clear,
    summary: selectedSummary(selected),
  };
}
