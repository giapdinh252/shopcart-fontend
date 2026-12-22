import type { VariantDetail } from "@/app/models/ProductModel";
import api from "@/lib/axios";

export async function fetchVariant(url: string): Promise<VariantDetail> {
  const { data } = await api.get<{ data: VariantDetail } | VariantDetail>(url);
  const variant = data && typeof data === "object" && "data" in data ? data.data : data;
  if (!variant || typeof variant !== "object" || Array.isArray(variant)) {
    throw new TypeError("Invalid product variant response");
  }
  return variant;
}
