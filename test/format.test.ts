import { describe, expect, it } from "vitest";
import { formatDateVI, formatRating } from "@/utils/format";

describe("Vietnamese display formatting", () => {
  it("formats ratings with one decimal and a Vietnamese decimal separator", () => {
    expect(formatRating(4.8)).toBe("4,8");
    expect(formatRating("4.80")).toBe("4,8");
    expect(formatRating(0)).toBe("0,0");
  });

  it("keeps a fallback for unavailable ratings", () => {
    expect(formatRating(null)).toBe("—");
    expect(formatRating(undefined)).toBe("—");
    expect(formatRating(Number.NaN)).toBe("—");
  });

  it("formats dates as dd/MM/yyyy HH:mm without seconds", () => {
    const localDate = new Date(2026, 11, 5, 9, 30, 45);
    expect(formatDateVI(localDate.toISOString())).toBe("05/12/2026 09:30");

    const singleDigits = new Date(2026, 0, 2, 3, 4, 5);
    expect(formatDateVI(singleDigits.toISOString())).toBe("02/01/2026 03:04");
  });

  it("returns an empty string for missing or invalid dates", () => {
    expect(formatDateVI(null)).toBe("");
    expect(formatDateVI("")).toBe("");
    expect(formatDateVI("not-a-date")).toBe("");
  });
});
