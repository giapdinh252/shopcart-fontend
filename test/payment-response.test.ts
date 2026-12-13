import { describe, expect, it } from "vitest";
import { parseMomoSessionResponse, parseOrderPaymentResponse, parsePaymentMethodsResponse } from "@/utils/paymentHelper";

const valid = {
  method: "MOMO", status: "PENDING", amount: 120000, reference: "test-order",
  expiresAt: "2026-12-11T10:00:00Z", canStart: true, orderStatus: "PENDING",
  gatewayResultCode: null,
};

describe("payment API boundaries", () => {
  it("accepts supported methods and rejects unknown or malformed methods", () => {
    expect(parsePaymentMethodsResponse({ data: ["COD", "MOMO"] })).toEqual(["COD", "MOMO"]);
    for (const body of [null, {}, { data: ["COD", "UNKNOWN"] }, { data: "COD" }]) {
      expect(() => parsePaymentMethodsResponse(body)).toThrow();
    }
  });

  it("accepts legacy null payments and a correctly typed checkout payment", () => {
    expect(parseOrderPaymentResponse({ data: null })).toBeNull();
    expect(parseOrderPaymentResponse({ data: valid })).toMatchObject(valid);
  });

  it.each([
    { method: "UNKNOWN" }, { status: "PAID" }, { amount: "120000" }, { amount: -1 },
    { amount: Infinity }, { reference: "" }, { expiresAt: "not-a-date" },
    { canStart: "true" }, { orderStatus: "UNKNOWN" }, { gatewayResultCode: "0" },
    { hasLateReceipt: 1 }, { transactionId: {} },
  ])("rejects malformed payment fields: %j", (patch) => {
    expect(() => parseOrderPaymentResponse({ data: { ...valid, ...patch } })).toThrow();
  });

  it("only navigates to a well-formed sandbox payment URL", () => {
    expect(parseMomoSessionResponse({ data: { payUrl: "https://test-payment.momo.vn/session" } })).toBe("https://test-payment.momo.vn/session");
    for (const payUrl of ["javascript:alert(1)", "https://example.test/session", "https://user@test-payment.momo.vn/session", "invalid"]) {
      expect(() => parseMomoSessionResponse({ data: { payUrl } })).toThrow();
    }
  });
});
