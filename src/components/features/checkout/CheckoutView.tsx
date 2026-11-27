"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEnrichedCart } from "@/hooks/useEnrichedCart";
import { useCreateOrder } from "@/hooks/useOrders";
import { useAvailableCoupons, useValidateCoupon } from "@/hooks/useCoupons";
import { useAddAddress, useProfile } from "@/hooks/useProfile";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import type { PaymentMethod } from "@/app/models/OrderModel";

const SHIPPING_FEE = 30000;

function formatVND(n: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n || 0);
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; hint?: string }[] = [
  { id: "cod", label: "Thanh toán khi nhận hàng (COD)" },
  { id: "vnpay", label: "VNPay", hint: "Sắp ra mắt — đơn sẽ tạo dạng COD" },
  { id: "momo", label: "MoMo", hint: "Sắp ra mắt — đơn sẽ tạo dạng COD" },
  { id: "card", label: "Thẻ tín dụng / ghi nợ", hint: "Sắp ra mắt — đơn sẽ tạo dạng COD" },
];

export default function CheckoutView() {
  const router = useRouter();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);

  const { enriched, subTotal, isLoading, clear } = useEnrichedCart();
  const { data: profile } = useProfile();
  const { trigger: createOrder, isMutating: placing } = useCreateOrder();
  const { trigger: validateCoupon, isMutating: validating } = useValidateCoupon();
  const { trigger: saveAddress } = useAddAddress();
  const { data: availableCoupons } = useAvailableCoupons(subTotal);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [shouldSaveAddress, setShouldSaveAddress] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    receiverName: "",
    phoneNumber: "",
    province: "",
    district: "",
    ward: "",
    detailAddress: "",
    note: "",
  });

  const savedAddresses = useMemo(() => profile?.addresses ?? [], [profile]);

  const set = (k: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [k]: value }));

  const total = Math.max(subTotal + SHIPPING_FEE - discount, 0);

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

  const applyCoupon = async () => {
    setCouponMsg(null);
    if (!couponCode.trim()) {
      setDiscount(0);
      return;
    }
    try {
      const res = await validateCoupon({ code: couponCode, orderTotal: subTotal });
      setDiscount(res?.discountAmount ?? 0);
      setCouponMsg(
        res?.discountAmount
          ? `Áp dụng ${res.code}: giảm ${formatVND(res.discountAmount)}`
          : (res?.message ?? "Mã không hợp lệ"),
      );
    } catch (e: unknown) {
      setDiscount(0);
      setCouponMsg(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Mã giảm giá không hợp lệ.",
      );
    }
  };

  const submit = async () => {
    setFormError(null);
    if (!form.receiverName.trim() || !form.phoneNumber.trim() || !form.province.trim() || !form.district.trim() || !form.ward.trim() || !form.detailAddress.trim()) {
      setFormError("Vui lòng nhập đầy đủ họ tên, SĐT và địa chỉ (Tỉnh/Huyện/Xã + chi tiết).");
      return;
    }
    if (!enriched.length) {
      setFormError("Giỏ hàng trống.");
      return;
    }
    try {
      if (shouldSaveAddress && isAuthenticated) {
        try {
          await saveAddress({
            receiverName: form.receiverName.trim(),
            phoneNumber: form.phoneNumber.trim(),
            province: form.province.trim(),
            district: form.district.trim(),
            ward: form.ward.trim(),
            detailAddress: form.detailAddress.trim(),
          });
        } catch {
          // Không chặn đặt hàng nếu lưu địa chỉ lỗi
        }
      }
      const order = await createOrder({
        couponCode: couponCode.trim() ? couponCode.trim().toUpperCase() : undefined,
        shippingAddress: {
          receiverName: form.receiverName.trim(),
          phoneNumber: form.phoneNumber.trim(),
          province: form.province.trim(),
          district: form.district.trim(),
          ward: form.ward.trim(),
          detailAddress: form.detailAddress.trim(),
        },
        note: [
          form.note.trim(),
          paymentMethod !== "cod" ? `payment:${paymentMethod}` : "",
        ]
          .filter(Boolean)
          .join(" | ") || undefined,
        items: enriched.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        paymentMethod,
      });
      await clear();
      router.push(`/orders/${order.id}`);
    } catch (e: unknown) {
      setFormError(
        (e as { response?: { data?: { message?: string | string[] } } })?.response
          ?.data?.message?.toString() ?? "Đặt hàng thất bại. Vui lòng thử lại.",
      );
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
        <nav className="text-xs text-gray-500 font-medium mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-gray-800">Trang chủ</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-gray-800">Giỏ hàng</Link>
          <span>/</span>
          <span className="text-gray-900 font-bold">Thanh toán</span>
        </nav>

        {isLoading ? (
          <p className="text-sm text-gray-500">Đang tải giỏ hàng...</p>
        ) : enriched.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3">
            <p className="font-bold">Không có sản phẩm để thanh toán</p>
            <Link href="/cart" className="inline-block bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full">
              Về giỏ hàng
            </Link>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
                Sản phẩm ({enriched.length})
              </h2>
              <div className="space-y-4">
                {enriched.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-16 h-16 bg-[#F7F7F7] rounded-2xl overflow-hidden shrink-0">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold truncate">{item.name}</h3>
                        <p className="text-xs text-gray-500">{item.variantLabel || item.sku}</p>
                        <p className="text-xs text-gray-500">SL: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold shrink-0">
                      {formatVND(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold">Thông tin giao hàng</h2>
                {savedAddresses.length > 0 ? (
                  <select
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
                    <label className="text-xs font-bold block">{label}</label>
                    <input
                      value={form[key]}
                      onChange={(e) => set(key)(e.target.value)}
                      placeholder="Nhập..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#003d29]"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold block">Địa chỉ chi tiết*</label>
                <input
                  value={form.detailAddress}
                  onChange={(e) => set("detailAddress")(e.target.value)}
                  placeholder="Số nhà, tên đường..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#003d29]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold block">Ghi chú</label>
                <input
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
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="space-y-3">
              <h2 className="text-xl font-extrabold">Mã giảm giá</h2>
              <div className="flex items-center bg-[#F3F4F6] rounded-full p-1.5 pl-5">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Nhập mã coupon"
                  className="bg-transparent w-full text-xs focus:outline-none uppercase"
                />
                <button
                  onClick={applyCoupon}
                  disabled={validating}
                  className="bg-[#003d29] text-white text-xs font-bold px-5 py-2.5 rounded-full shrink-0 disabled:opacity-50"
                >
                  {validating ? "..." : "Áp dụng"}
                </button>
              </div>
              {couponMsg ? <p className="text-xs text-gray-600">{couponMsg}</p> : null}
              {availableCoupons && availableCoupons.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {availableCoupons.slice(0, 5).map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCouponCode(c.code)}
                      className="text-xs font-bold border border-dashed border-gray-300 rounded-full px-3 py-1.5 hover:border-[#003d29]"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-3">
              <h3 className="font-extrabold">Phương thức thanh toán</h3>
              {PAYMENT_OPTIONS.map((o) => (
                <label key={o.id} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === o.id}
                    onChange={() => setPaymentMethod(o.id)}
                    className="mt-1"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{o.label}</span>
                    {o.hint && o.id !== "cod" ? (
                      <span className="block text-xs text-amber-600">{o.hint}</span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>

            <div className="space-y-2 text-sm border-t pt-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Tạm tính</span>
                <span className="font-bold">{formatVND(subTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phí vận chuyển</span>
                <span className="font-bold">{formatVND(SHIPPING_FEE)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Giảm giá</span>
                <span className="font-bold text-green-700">-{formatVND(discount)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold">
                <span>Tổng cộng</span>
                <span>{formatVND(total)}</span>
              </div>
            </div>

            {formError ? <p className="text-xs text-red-600">{formError}</p> : null}

            <button
              onClick={submit}
              disabled={placing}
              className="w-full bg-[#003d29] text-white font-bold py-4 rounded-full text-sm disabled:opacity-50"
            >
              {placing ? "Đang đặt hàng..." : `Đặt hàng • ${formatVND(total)}`}
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
