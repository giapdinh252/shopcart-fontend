// src/utils/productHelper.ts
import { getColorClass } from "./colorHelper";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

export type VariantAttributeKey = string;

export interface VariantAttributeConfig {
  key: string;
  label: string;
  type: "color" | "pill" | "box";
}

const ATTRIBUTE_LABELS: Record<string, string> = {
  color: "Màu sắc",
  size: "Kích thước",
  ram: "RAM",
  storage: "Bộ nhớ",
  material: "Chất liệu",
  version: "Phiên bản",
};

// Chuẩn hoá key: "Color" / "MÀU" / "bo-nho" -> "color" / "storage"
export const normalizeAttributeKey = (rawKey: string): string => {
  const k = rawKey.trim().toLowerCase();
  const aliases: Record<string, string> = {
    mau: "color",
    màu: "color",
    colour: "color",
    kichthuoc: "size",
    "kích thước": "size",
    kich_thuoc: "size",
    "bộ nhớ": "storage",
    "bo-nho": "storage",
    bonho: "storage",
    rom: "storage",
    "dung-luong": "storage",
  };
  const noSpace = k.replace(/[\s_-]+/g, "");
  return aliases[k] || aliases[noSpace] || noSpace;
};

export const normalizeAttributes = (
  attrs: Record<string, unknown> = {},
): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [rawKey, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === "") continue;
    const key = normalizeAttributeKey(rawKey);
    out[key] = String(value).trim();
  }
  return out;
};

export const getAttributeLabel = (key: string): string => {
  return ATTRIBUTE_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1);
};

const CATEGORY_ATTRIBUTE_OVERRIDES: Array<{
  match: string[];
  attributes: VariantAttributeConfig[];
}> = [
  {
    match: ["dien-thoai", "phone", "smartphone", "mobile", "tablet", "laptop"],
    attributes: [
      { key: "color", label: "Màu sắc", type: "color" },
      { key: "storage", label: "Bộ nhớ", type: "pill" },
      { key: "ram", label: "RAM", type: "pill" },
    ],
  },
  {
    match: [
      "quan-ao",
      "thoi-trang",
      "fashion",
      "clothes",
      "clothing",
      "ao-",
      "giay",
      "shoe",
    ],
    attributes: [
      { key: "color", label: "Màu sắc", type: "color" },
      { key: "size", label: "Kích thước", type: "box" },
    ],
  },
];

/**
 * Hybrid: ưu tiên config cứng theo category, còn key lạ thì auto thêm dạng pill.
 * Luôn giữ thứ tự: config trước, key động sau.
 */
export const getVariantAttributesConfig = (
  variants: ProductVariantResponseDto[] = [],
  categorySlug?: string,
): VariantAttributeConfig[] => {
  const slug = (categorySlug || "").toLowerCase();
  const override = CATEGORY_ATTRIBUTE_OVERRIDES.find((c) =>
    c.match.some((m) => slug.includes(m)),
  );

  // Mọi key thực tế có trong variants
  const existingKeys = new Set<string>();
  for (const v of variants) {
    const normalized = normalizeAttributes(v.variantAttributes || {});
    for (const key of Object.keys(normalized)) existingKeys.add(key);
  }

  if (existingKeys.size === 0) return override?.attributes || [];

  if (!override) {
    // Auto hoàn toàn: color trước, còn lại pill
    const sorted = [...existingKeys].sort((a, b) =>
      a === "color" ? -1 : b === "color" ? 1 : a.localeCompare(b),
    );
    return sorted.map((key) => ({
      key,
      label: getAttributeLabel(key),
      type: key === "color" ? "color" : key === "size" ? "box" : "pill",
    }));
  }

  const configs: VariantAttributeConfig[] = [];
  for (const cfg of override.attributes) {
    if (existingKeys.has(cfg.key)) configs.push(cfg);
  }
  for (const key of existingKeys) {
    if (!configs.some((c) => c.key === key)) {
      configs.push({
        key,
        label: getAttributeLabel(key),
        type: key === "color" ? "color" : key === "size" ? "box" : "pill",
      });
    }
  }
  return configs;
};

/** Gom mọi giá trị unique cho từng attribute key. */
export const groupVariantsByAttribute = (
  variants: ProductVariantResponseDto[] = [],
): Record<string, string[]> => {
  const grouped: Record<string, Set<string>> = {};
  for (const v of variants) {
    const normalized = normalizeAttributes(v.variantAttributes || {});
    for (const [key, value] of Object.entries(normalized)) {
      if (!grouped[key]) grouped[key] = new Set();
      grouped[key].add(value);
    }
  }
  const out: Record<string, string[]> = {};
  for (const [key, set] of Object.entries(grouped)) out[key] = [...set];
  return out;
};

/** Tìm variant khớp hoàn toàn với các thuộc tính đã chọn. */
export const findMatchingVariant = (
  variants: ProductVariantResponseDto[] = [],
  selected: Record<string, string>,
): ProductVariantResponseDto | null => {
  const selectedEntries = Object.entries(selected).filter(([, v]) => v);
  if (selectedEntries.length === 0) return null;
  for (const v of variants) {
    const normalized = normalizeAttributes(v.variantAttributes || {});
    const matched = selectedEntries.every(([k, val]) => normalized[k] === val);
    if (matched) return v;
  }
  return null;
};

/** Kiểm tra 1 giá trị attribute còn hàng ở ít nhất 1 variant tương thích với selection hiện tại. */
export const isAttributeValueAvailable = (
  variants: ProductVariantResponseDto[] = [],
  key: string,
  value: string,
  currentSelected: Record<string, string>,
): boolean => {
  const trial = { ...currentSelected, [key]: value };
  return variants.some((v) => {
    if ((v.stock ?? 0) <= 0) return false;
    const normalized = normalizeAttributes(v.variantAttributes || {});
    // Chỉ xét các key đã chọn (kể cả key đang thử)
    return Object.entries(trial)
      .filter(([, val]) => val)
      .every(
        ([k, val]) => normalized[k] === undefined || normalized[k] === val,
      );
  });
};

export const getVariantImage = (
  variant?: ProductVariantResponseDto | null,
  fallback?: string,
): string => {
  if (!variant) return fallback || "";
  return (
    variant.image || variant.thumbnail || variant.images?.[0] || fallback || ""
  );
};

/** Gộp ảnh variant đang chọn + ảnh chung, loại trùng. */
export const buildGalleryImages = (
  productImages: string[] = [],
  thumbnail: string = "",
  activeVariantImage?: string,
): string[] => {
  const list: string[] = [];
  if (activeVariantImage) list.push(activeVariantImage);
  if (thumbnail) list.push(thumbnail);
  for (const img of productImages) if (img) list.push(img);
  return [...new Set(list)].filter(Boolean);
};

// Giữ backward-compat cho các chỗ cũ dùng productOptions (ProductCard, OrderForm cũ)
export const parseProductVariants = (
  variants: ProductVariantResponseDto[],
  productThumbnail?: string,
) => {
  if (!variants || variants.length === 0) return [];

  return variants.map((variant, index) => {
    const attrs = normalizeAttributes(variant.variantAttributes || {});

    const parts: string[] = [];
    if (attrs.color) parts.push(attrs.color);
    if (attrs.storage) parts.push(attrs.storage);
    if (attrs.ram) parts.push(`RAM ${attrs.ram}`);
    if (attrs.size) parts.push(`Size ${attrs.size}`);
    // Các key động khác
    for (const [k, v] of Object.entries(attrs)) {
      if (["color", "storage", "ram", "size"].includes(k)) continue;
      parts.push(`${getAttributeLabel(k)}: ${v}`);
    }

    return {
      id: variant.id,
      name: parts.length > 0 ? parts.join(" - ") : `Phiên bản ${index + 1}`,
      color: attrs.color,
      size: attrs.size,
      ram: attrs.ram,
      storage: attrs.storage,
      attributes: attrs,
      bgClass: attrs.color ? getColorClass(attrs.color) : "bg-gray-200",
      price: variant.price,
      originalPrice: variant.originalPrice,
      stock: variant.stock,
      sku: variant.sku,
      image: getVariantImage(variant, productThumbnail),
      raw: variant,
    };
  });
};

export type ParsedProductOption = ReturnType<
  typeof parseProductVariants
>[number];
