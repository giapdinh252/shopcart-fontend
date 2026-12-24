const vnd = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 2,
});

const rating = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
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

export function formatRating(value: number | string | null | undefined, fallback = "—"): string {
  const amount = parseAmount(value);
  return amount === undefined ? fallback : rating.format(amount);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Deterministic Vietnamese display format: dd/MM/yyyy HH:mm in the user's local time. */
export function formatDateVI(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
