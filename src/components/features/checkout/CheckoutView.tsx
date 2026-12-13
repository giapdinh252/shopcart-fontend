"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEnrichedCart } from "@/hooks/useEnrichedCart";
import { getOrderApiErrorMessage, useCreateOrder, useOrderQuote } from "@/hooks/useOrders";
import { useAvailableCoupons } from "@/hooks/useCoupons";
import { useAddAddress, useProfile } from "@/hooks/useProfile";
import { useProductVariant } from "@/hooks/useProduct";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { paymentMethodLabels, type PaymentMethod, type CreateOrderPayload } from "@/app/models/OrderModel";
import { usePaymentMethods } from "@/hooks/usePayments";
import { createSessionId } from "@/lib/session-id";
import { readBuyNow } from "@/utils/buy-now";
import { getVariantImage } from "@/utils/productHelper";
import CheckoutItemImage from "./CheckoutItemImage";

const formatVND = new Intl.NumberFormat("vi-VN", {
  style: "currency", currency: "VND", maximumFractionDigits: 2,
}).format;

type Attempt = {
  request: CreateOrderPayload & { idempotencyKey: string };
  fromCart: boolean;
  saveAddress: boolean;
};

export default function CheckoutView() {
  const router = useRouter();
  const buyNow = readBuyNow(useSearchParams());
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);
  const fromCart = buyNow === null;
  const { data: directVariant } = useProductVariant(isAuthenticated && buyNow ? buyNow.variantId : undefined);
  const directProduct = buyNow ? directVariant?.product : undefined;

  const { enriched, items: cartItems, isLoading, error: cartError, clear, mutate: reloadCart } = useEnrichedCart(fromCart);
  const { data: profile } = useProfile();
  const { trigger: createOrder } = useCreateOrder();
  const { trigger: saveAddress } = useAddAddress();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [shouldSaveAddress, setShouldSaveAddress] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [pending, setPending] = useState<Attempt | null>(null);
  const [chosenMethod, setChosenMethod] = useState<PaymentMethod>("COD");
  const { data: enabledMethods, error: methodsError } = usePaymentMethods();
  const paymentMethods: PaymentMethod[] = !methodsError && enabledMethods?.includes("COD") ? enabledMethods : ["COD"];
  const methodUnavailable = !paymentMethods.includes(chosenMethod);
  const submitting = useRef(false);

  const items = fromCart
    ? cartItems.map(({ variantId, quantity }) => ({ variantId, quantity }))
    : buyNow ? [buyNow] : [];
  const cartUnavailable = fromCart && !!cartError;
  const { data: quote, error: quoteError, isValidating, mutate: reloadQuote } = useOrderQuote(
    isAuthenticated && items.length && !cartUnavailable
      ? { items, couponCode: appliedCode || undefined }
      : null,
  );
  const readyQuote = !quoteError && !isValidating ? quote : undefined;
  const { data: availableCoupons } = useAvailableCoupons(readyQuote?.subTotal, !!readyQuote);
  const couponEdited = couponCode.trim() !== appliedCode;
  const locked = placing || !!pending;
  const displayLines = items.map(({ variantId, quantity }) => {
    const line = readyQuote?.items.find((item) => item.variantId === variantId.toLowerCase());
    const cartLine = fromCart ? enriched.find((item) => item.variantId === variantId) : undefined;
    return {
      variantId, quantity, name: line?.productName ?? cartLine?.name ?? "Sản phẩm đã chọn",
      label: cartLine?.variantLabel || line?.sku || cartLine?.sku,
      image: fromCart ? cartLine?.image : getVariantImage(directVariant),
      fallbackImage: fromCart ? undefined : directVariant?.product?.thumbnail,
      total: line?.lineTotal,
    };
  });

  const applyCoupon = (code: string) => {
    setCouponCode(code);
    setAppliedCode(code);
    setFormError(null);
    if (code === appliedCode) void reloadQuote().catch(() => undefined);
  };

  const [form, setForm] = useState({
    receiverName: "",
    phoneNumber: "",
    province: "",
    district: "",
    ward: "",
    detailAddress: "",
    note: "",
  });

  const savedAddresses = profile?.addresses ?? [];

  const set = (k: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [k]: value }));

  const fillFromSaved = (id: string) => {
    const a = savedAddresses.find((x) => x.id === id);
    if (!a) return;
    setForm((p) => ({
      ...p,
      receiverName: a.receiverName,
      phoneNumber: a.phoneNumber,
      province: a.province,
      district: a.district,
      ward: a.ward,
      detailAddress: a.detailAddress,
    }));
  };

  const submit = async () => {
    if (submitting.current) return;
    setFormError(null);
    let attempt = pending;
    if (!attempt) {
      if (!readyQuote || couponEdited || cartUnavailable || methodUnavailable) return;
      const shippingAddress = {
        receiverName: form.receiverName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        province: form.province.trim(),
        district: form.district.trim(),
        ward: form.ward.trim(),
        detailAddress: form.detailAddress.trim(),
      };
      if (Object.values(shippingAddress).some((value) => !value)) {
        setFormError("Vui lòng nhập đầy đủ họ tên, SĐT và địa chỉ (Tỉnh/Huyện/Xã + chi tiết).");
        return;
      }
      attempt = {
        fromCart,
        saveAddress: shouldSaveAddress,
        request: {
          idempotencyKey: createSessionId(),
          items,
          couponCode: readyQuote.couponCode ?? undefined,
          expectedTotalAmount: readyQuote.totalAmount,
          paymentMethod: chosenMethod,
          shippingAddress,
          note: form.note.trim() || undefined,
        },
      };
    }
    submitting.current = true;
    setPlacing(true);
    try {
      const order = await createOrder(attempt.request);
      if (attempt.saveAddress) void saveAddress(attempt.request.shippingAddress).catch(() => undefined);
      if (attempt.fromCart) void clear().catch(() => undefined);
      router.push(`/orders/${order.id}`);
    } catch (error: unknown) {
      const response = (error as { response?: { status?: number; data?: { code?: string } } })?.response;
      if (!response?.status || response.status >= 500 || response.status === 408 || (pending && response.status === 429)) {
        setPending(attempt);
        setFormError("Chưa xác nhận được kết quả đặt hàng. Bấm Thử lại để kiểm tra cùng đơn.");
      } else {
        setPending(null);
        if (response.status === 409 && response.data?.code === "ORDER_PRICE_CHANGED") {
          setFormError("Tổng tiền đã thay đổi. Vui lòng kiểm tra báo giá mới và xác nhận lại.");
        } else {
          setFormError(getOrderApiErrorMessage(error, "Đặt hàng thất bại. Vui lòng thử lại."));
        }
        if ([400, 404, 409].includes(response.status)) await reloadQuote().catch(() => undefined);
      }
      submitting.current = false;
      setPlacing(false);
    }
  };

  if (!isHydrated) return <div className="p-10 text-center">Đang tải...</div>;
  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Thanh toán</h1>
        <p className="text-sm text-gray-500">Vui lòng đăng nhập để đặt hàng.</p>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <nav aria-label="Đường dẫn thanh toán" className="text-xs text-gray-500 font-medium mb-6 flex items-center gap-2">
          <Link href="/" className="shrink-0 hover:text-gray-800">Trang chủ</Link>
          {fromCart ? (
            <>
              <span aria-hidden="true">/</span>
              <Link href="/cart" className="shrink-0 hover:text-gray-800">Giỏ hàng</Link>
            </>
          ) : directProduct?.slug ? (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/products/${encodeURIComponent(directProduct.slug)}`}
                aria-label={directProduct.name || "Sản phẩm"}
                className="min-w-0 truncate hover:text-gray-800"
              >
                <span className="sm:hidden">Sản phẩm</span>
                <span className="hidden sm:inline">{directProduct.name || "Sản phẩm"}</span>
              </Link>
            </>
          ) : null}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="shrink-0 text-gray-900 font-bold">Thanh toán</span>
        </nav>

        {fromCart && isLoading && !locked ? (
          <p className="text-sm text-gray-500">Đang tải giỏ hàng...</p>
        ) : cartUnavailable && !locked ? (
          <div role="alert" className="bg-white rounded-3xl p-10 text-center space-y-3">
            <p>Không tải được giỏ hàng.</p>
            <button type="button" className="underline" onClick={() => void reloadCart().catch(() => undefined)}>Tải lại giỏ hàng</button>
          </div>
        ) : items.length === 0 && !locked ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3">
            <p className="font-bold">{buyNow === false ? "Liên kết mua ngay không hợp lệ." : "Không có sản phẩm để thanh toán"}</p>
            <Link href="/cart" className="inline-block bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full">
              Về giỏ hàng
            </Link>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
                Sản phẩm ({displayLines.length})
              </h2>
              <div className="space-y-4">
                {displayLines.map((item) => (
                  <div key={item.variantId} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <CheckoutItemImage name={item.name} image={item.image} fallback={item.fallbackImage} />
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold truncate">{item.name}</h3>
                         <p className="text-xs text-gray-500">{item.label}</p>
                        <p className="text-xs text-gray-500">SL: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold shrink-0">
                      {item.total === undefined ? "—" : formatVND(item.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <fieldset disabled={locked} className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-4 min-w-0">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold">Thông tin giao hàng</h2>
                {savedAddresses.length > 0 ? (
                  <select
                    aria-label="Địa chỉ đã lưu"
                    onChange={(e) => fillFromSaved(e.target.value)}
                    defaultValue=""
                    className="text-xs border rounded-full px-3 py-2"
                  >
                    <option value="">Chọn địa chỉ đã lưu</option>
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.receiverName} — {a.detailAddress}, {a.ward}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    ["receiverName", "Họ tên người nhận*"],
                    ["phoneNumber", "Số điện thoại*"],
                    ["province", "Tỉnh / Thành phố*"],
                    ["district", "Quận / Huyện*"],
                    ["ward", "Phường / Xã*"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1.5">
                    <label htmlFor={`checkout-${key}`} className="text-xs font-bold block">{label}</label>
                    <input
                      id={`checkout-${key}`}
                      value={form[key]}
                      onChange={(e) => set(key)(e.target.value)}
                      placeholder="Nhập..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#003d29]"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="checkout-detail" className="text-xs font-bold block">Địa chỉ chi tiết*</label>
                <input
                  id="checkout-detail"
                  value={form.detailAddress}
                  onChange={(e) => set("detailAddress")(e.target.value)}
                  placeholder="Số nhà, tên đường..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#003d29]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="checkout-note" className="text-xs font-bold block">Ghi chú</label>
                <input
                  id="checkout-note"
                  value={form.note}
                  onChange={(e) => set("note")(e.target.value)}
                  placeholder="Ghi chú cho người bán..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#003d29]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={shouldSaveAddress}
                  onChange={(e) => setShouldSaveAddress(e.target.checked)}
                  className="w-4 h-4"
                />
                Lưu địa chỉ này vào hồ sơ
              </label>
            </fieldset>
          </div>

          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-6">
            <fieldset disabled={locked} className="space-y-3 min-w-0">
              <h2 className="text-xl font-extrabold">Mã giảm giá</h2>
              <div className="flex items-center bg-[#F3F4F6] rounded-full p-1.5 pl-5">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Nhập mã coupon"
                  className="bg-transparent w-full text-xs focus:outline-none uppercase"
                />
                <button
                  onClick={() => applyCoupon(couponCode.trim())}
                  className="bg-[#003d29] text-white text-xs font-bold px-5 py-2.5 rounded-full shrink-0 disabled:opacity-50"
                >
                  Áp dụng
                </button>
              </div>
              {couponEdited ? <p className="text-xs text-gray-600">Bấm Áp dụng để cập nhật báo giá.</p> : null}
              {!couponEdited && readyQuote?.couponCode ? (
                <p className="text-xs text-gray-600">Đã áp dụng {readyQuote.couponCode}: giảm {formatVND(readyQuote.discountAmount)}</p>
              ) : null}
              {appliedCode ? <button type="button" className="text-xs underline" onClick={() => applyCoupon("")}>Bỏ mã giảm giá</button> : null}
              {availableCoupons && availableCoupons.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {availableCoupons.slice(0, 5).map((c) => (
                    <button
                      key={c.id}
                      onClick={() => applyCoupon(c.code)}
                      className="text-xs font-bold border border-dashed border-gray-300 rounded-full px-3 py-1.5 hover:border-[#003d29]"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              ) : null}
            </fieldset>

            <fieldset className="space-y-3" disabled={locked}>
              <legend className="font-extrabold">Phương thức thanh toán</legend>
              {paymentMethods.map((method) => (
                <label key={method} className="flex items-center gap-2 text-sm font-semibold">
                  <input type="radio" name="payment-method" checked={chosenMethod === method} onChange={() => setChosenMethod(method)} />
                  {paymentMethodLabels[method]}
                </label>
              ))}
              {methodUnavailable ? <p role="alert">Phương thức đã chọn không còn khả dụng. Vui lòng chọn lại.</p> : null}
              {chosenMethod === "BANK_TRANSFER_SIM" && !methodUnavailable ? <p className="text-sm text-amber-800">Mô phỏng – không chuyển tiền thật</p> : null}
            </fieldset>

            <div className="space-y-2 text-sm border-t pt-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Tạm tính</span>
                <span className="font-bold">{readyQuote ? formatVND(readyQuote.subTotal) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phí vận chuyển</span>
                <span className="font-bold">{readyQuote ? formatVND(readyQuote.shippingFee) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Giảm giá</span>
                <span className="font-bold text-green-700">{readyQuote ? formatVND(-readyQuote.discountAmount) : "—"}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold">
                <span>Tổng cộng</span>
                <span>{readyQuote ? formatVND(readyQuote.totalAmount) : "—"}</span>
              </div>
            </div>

            {isValidating ? <p role="status" className="text-xs">Đang cập nhật báo giá...</p> : null}
            {quoteError && !isValidating ? (
              <div className="space-y-1 text-xs text-red-600">
                <p role="alert">{getOrderApiErrorMessage(quoteError, "Không tải được báo giá. Vui lòng thử lại.")}</p>
                <button type="button" className="underline" disabled={locked} onClick={() => void reloadQuote().catch(() => undefined)}>Tải lại báo giá</button>
              </div>
            ) : null}
            {formError ? <p role="alert" className="text-xs text-red-600">{formError}</p> : null}

            <button
              onClick={submit}
              disabled={placing || (!pending && (!readyQuote || couponEdited || cartUnavailable || methodUnavailable))}
              className="w-full bg-[#003d29] text-white font-bold py-4 rounded-full text-sm disabled:opacity-50"
            >
              {placing ? "Đang đặt hàng..." : pending ? "Thử lại" : readyQuote ? `Đặt hàng • ${formatVND(readyQuote.totalAmount)}` : "Đặt hàng"}
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
