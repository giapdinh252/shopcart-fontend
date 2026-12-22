const vnd = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 2,
});

export function parseAmount(value: unknown): number | undefined {
  if (typeof value === "string" && value.trim()) value = Number(value);
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function formatVND(value: number | string | null | undefined, fallback = "—"): string {
  const amount = parseAmount(value);
  return amount === undefined ? fallback : vnd.format(amount === 0 ? 0 : amount);
}

export function calcLineTotal(price: string | number | null | undefined, quantity: number) {
  const amount = parseAmount(price);
  return amount === undefined || !Number.isFinite(quantity) ? undefined : amount * quantity;
}

export function formatDiscount(value: number | string | null | undefined) {
  const amount = parseAmount(value);
  return formatVND(amount === undefined ? undefined : -amount);
}

export function formatDateVI(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("vi-VN");
}
