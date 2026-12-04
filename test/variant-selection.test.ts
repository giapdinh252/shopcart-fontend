import { describe, expect, it } from "vitest";
import {
  isValueAvailable,
  resolveSelection,
  variantAttributeMap,
} from "@/utils/variant-selection";
import { buildGalleryImages } from "@/utils/productHelper";
import type { ProductVariantResponseDto } from "@/app/models/ProductModel";

const variants: ProductVariantResponseDto[] = [
  {
    id: "blk1",
    sku: "BLK1",
    price: "6490000",
    stock: 25,
    image: "/cam.avif",
    variantAttributes: { color: "cam", ram: "8GB", storge: "125GB" },
  },
  {
    id: "blk3",
    sku: "BLK3",
    price: "6490000",
    stock: 25,
    image: "/red.jpg",
    variantAttributes: { color: "Đỏ", ram: "16GB", storge: "125GB" },
  },
  {
    id: "blk2",
    sku: "BLK2",
    price: "6490000",
    stock: 25,
    image: "/pink.webp",
    variantAttributes: { color: "Hồng", ram: "16GB", storge: "256GB" },
  },
];

describe("variant selection with sparse matrices", () => {
  it("normalises the legacy storge key to storage", () => {
    expect(variantAttributeMap(variants[0])).toMatchObject({
      color: "cam",
      ram: "8GB",
      storage: "125GB",
    });
  });

  it("allows picking a value that only exists on a different SKU", () => {
    expect(isValueAvailable(variants, "ram", "16GB", 1)).toBe(true);
    expect(isValueAvailable(variants, "color", "Đỏ", 1)).toBe(true);
    expect(isValueAvailable(variants, "storage", "256GB", 1)).toBe(true);
  });

  it("jumps to the SKU that changes the fewest current choices", () => {
    const start = { color: "cam", ram: "8GB", storage: "125GB" };
    expect(resolveSelection(variants, start, "ram", "16GB")).toEqual({
      color: "Đỏ",
      ram: "16GB",
      storage: "125GB",
    });
    expect(resolveSelection(variants, start, "color", "Hồng")).toEqual({
      color: "Hồng",
      ram: "16GB",
      storage: "256GB",
    });
    expect(resolveSelection(variants, start, "storage", "125GB")).toEqual(start);
  });

  it("disables values whose SKUs cannot cover the requested quantity", () => {
    const lowStock = variants.map((variant) => ({ ...variant, stock: 1 }));
    expect(isValueAvailable(lowStock, "color", "Đỏ", 2)).toBe(false);
    const selection = resolveSelection(lowStock, {}, "color", "Đỏ", 2);
    expect(selection.color).toBe("Đỏ");
    expect(selection.ram).toBeUndefined();
  });

  it("includes every variant image in the gallery", () => {
    expect(
      buildGalleryImages([], "/product-thumb.webp", "/cam.avif", [
        "/cam.avif",
        "/red.jpg",
        "/pink.webp",
      ]),
    ).toEqual(["/cam.avif", "/red.jpg", "/pink.webp", "/product-thumb.webp"]);
  });

  it("removes duplicate gallery assets including query-only variants", () => {
    expect(
      buildGalleryImages(
        ["/banana.webp?v=2", " /cam.avif "],
        "/product-thumb.webp",
        "/cam.avif",
        [
          "/cam.avif",
          "/banana.webp?v=1",
          "https://cdn.test/red.jpg?x=1",
          "https://cdn.test/red.jpg?x=2",
          "https://cdn.test/red.jpg",
        ],
      ),
    ).toEqual([
      "/cam.avif",
      "/banana.webp?v=1",
      "https://cdn.test/red.jpg?x=1",
      "/product-thumb.webp",
    ]);
  });
});
