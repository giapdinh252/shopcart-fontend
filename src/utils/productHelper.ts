// src/utils/productHelper.ts
import { getColorClass } from "./colorHelper";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

export type VariantAttributeKey = string;

export interface VariantAttributeConfig {
  key: string;
  label: string;
  type: "color" | "pill" | "box" | "text";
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
    storge: "storage",
    storages: "storage",
    "dung-luong": "storage",
    "dung lượng": "storage",
    dungluong: "storage",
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

const ATTRIBUTE_ORDER = ["color", "size"];

/**
 * Derives selector configuration only from the variants a product actually
 * sells. Display labels come from the shared attribute dictionary; no
 * category-slug hardcoding here.
 */
export const getVariantAttributesConfig = (
  variants: ProductVariantResponseDto[] = [],
): VariantAttributeConfig[] => {
  const existingKeys = new Set<string>();
  for (const variant of variants) {
    const normalized = normalizeAttributes(variant.variantAttributes || {});
    for (const key of Object.keys(normalized)) existingKeys.add(key);
  }
  const rank = (key: string) => {
    const index = ATTRIBUTE_ORDER.indexOf(key);
    return index === -1 ? ATTRIBUTE_ORDER.length : index;
  };
  return [...existingKeys]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((key) => ({
      key,
      label: getAttributeLabel(key),
      type: key === "color" ? "color" : key === "size" ? "box" : "pill",
    }));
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

/**
 * Identity of an image asset: ignores query/hash and trailing slashes so the
 * same Cloudinary asset with different transforms is only shown once.
 */
export const imageIdentity = (src: string): string => {
  const trimmed = src.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed, "http://local.invalid");
    return `${url.host}${url.pathname}`.replace(/\/+$/, "");
  } catch {
    return trimmed.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  }
};

/** Keeps the first occurrence, preserving order. */
export function dedupeImages<T extends string | { src: string }>(
  images: T[] = [],
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const image of images) {
    const raw = typeof image === "string" ? image : image?.src;
    const key = imageIdentity(raw ?? "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(image);
  }
  return out;
}

/** Gộp ảnh variant đang chọn + ảnh các variant + ảnh chung, loại trùng. */
export const buildGalleryImages = (
  productImages: string[] = [],
  thumbnail: string = "",
  activeVariantImage?: string,
  variantImages: string[] = [],
): string[] => {
  const list: string[] = [];
  if (activeVariantImage) list.push(activeVariantImage);
  for (const img of variantImages) if (img) list.push(img);
  if (thumbnail) list.push(thumbnail);
  for (const img of productImages) if (img) list.push(img);
  return dedupeImages(list);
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
