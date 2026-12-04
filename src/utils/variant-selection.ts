import {
  normalizeAttributes,
  getAttributeLabel,
  type VariantAttributeConfig,
} from "@/utils/productHelper";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

export type SelectedAttributes = Record<string, string>;

export function variantAttributeMap(
  variant?: ProductVariantResponseDto | null,
): SelectedAttributes {
  return normalizeAttributes(variant?.variantAttributes ?? {});
}

/** Unique values per attribute key, in the order the variants expose them. */
export function attributeValues(
  variants: ProductVariantResponseDto[] = [],
): Record<string, string[]> {
  const grouped: Record<string, Set<string>> = {};
  for (const variant of variants) {
    for (const [key, value] of Object.entries(variantAttributeMap(variant))) {
      (grouped[key] ??= new Set()).add(value);
    }
  }
  return Object.fromEntries(
    Object.entries(grouped).map(([key, values]) => [key, [...values]]),
  );
}

export function attributeConfigs(
  variants: ProductVariantResponseDto[] = [],
): VariantAttributeConfig[] {
  return Object.keys(attributeValues(variants)).map((key) => ({
    key,
    label: getAttributeLabel(key),
    type: key === "color" ? "color" : key === "size" ? "box" : "pill",
  }));
}

/**
 * A value is selectable when at least one SKU with enough stock carries it.
 * Cross-attribute conflicts are resolved by `resolveSelection` instead of
 * disabling the control, because sparse variant matrices otherwise trap the
 * user on the first SKU.
 */
export function isValueAvailable(
  variants: ProductVariantResponseDto[] = [],
  key: string,
  value: string,
  quantity = 1,
): boolean {
  if (!value) return false;
  return variants.some(
    (variant) =>
      (variant.stock ?? 0) >= Math.max(quantity, 1) &&
      variantAttributeMap(variant)[key] === value,
  );
}

/**
 * Picks the in-stock SKU for `key=value` that changes the fewest current
 * choices, then returns its full attribute map. This keeps the other
 * selections when possible and still lets the user switch to a sparse SKU.
 */
export function resolveSelection(
  variants: ProductVariantResponseDto[] = [],
  selected: SelectedAttributes,
  key: string,
  value: string,
  quantity = 1,
): SelectedAttributes {
  const candidates = variants.filter(
    (variant) =>
      (variant.stock ?? 0) >= Math.max(quantity, 1) &&
      variantAttributeMap(variant)[key] === value,
  );
  if (candidates.length === 0) return { ...selected, [key]: value };

  let best:
    | { attributes: SelectedAttributes; differences: number; id: string }
    | undefined;
  for (const variant of candidates) {
    const attributes = variantAttributeMap(variant);
    let differences = 0;
    for (const [selectedKey, selectedValue] of Object.entries(selected)) {
      if (selectedValue && attributes[selectedKey] !== selectedValue)
        differences++;
    }
    if (
      !best ||
      differences < best.differences ||
      (differences === best.differences && variant.id < best.id)
    ) {
      best = { attributes, differences, id: variant.id };
    }
  }
  return best?.attributes ?? { ...selected, [key]: value };
}

/** Resolves exactly one SKU; partial or ambiguous selections resolve to null. */
export function resolveVariant(
  variants: ProductVariantResponseDto[] = [],
  selected: SelectedAttributes,
): ProductVariantResponseDto | null {
  const entries = Object.entries(selected).filter(([, value]) => value);
  if (entries.length === 0) return null;
  const matchesList = variants.filter((variant) => {
    const attributes = variantAttributeMap(variant);
    return entries.every(([key, value]) => attributes[key] === value);
  });
  return matchesList.length === 1 ? matchesList[0] : null;
}

/** Defaults to the first in-stock SKU, then the first SKU, with all attributes. */
export function defaultSelection(
  variants: ProductVariantResponseDto[] = [],
): SelectedAttributes {
  if (variants.length === 0) return {};
  const preferred =
    variants.find((variant) => (variant.stock ?? 0) > 0) ?? variants[0];
  return variantAttributeMap(preferred);
}

export function selectedSummary(selected: SelectedAttributes): string {
  return Object.values(selected).filter(Boolean).join(" / ");
}
