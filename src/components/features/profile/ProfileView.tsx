"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAddAddress, useProfile, useRemoveAddress, useUpdateProfile } from "@/hooks/useProfile";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import type { CreateAddressPayload } from "@/app/models/UserModel";

const emptyAddress: CreateAddressPayload = {
  receiverName: "",
  phoneNumber: "",
  province: "",
  district: "",
  ward: "",
  detailAddress: "",
  isDefault: false,
};

export default function ProfileView() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = !!useAuthStore((s) => s.accessToken && s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);

  const { data: profile, isLoading, mutate } = useProfile();
  const { trigger: updateProfile, isMutating: saving } = useUpdateProfile();
  const { trigger: addAddress, isMutating: adding } = useAddAddress();
  const { trigger: removeAddress } = useRemoveAddress();

  const [info, setInfo] = useState({ fullName: "", phoneNumber: "", avatarUrl: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [addr, setAddr] = useState<CreateAddressPayload>(emptyAddress);
  const [busyAddr, setBusyAddr] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setInfo({
        fullName: profile.fullName ?? "",
        phoneNumber: profile.phoneNumber ?? "",
        avatarUrl: profile.avatarUrl ?? "",
      });
    } else if (user) {
      setInfo({
        fullName: user.fullName ?? "",
        phoneNumber: user.phoneNumber ?? "",
        avatarUrl: user.avatarUrl ?? "",
      });
    }
  }, [profile, user]);

  if (!isHydrated) return <div className="p-10 text-center">Đang tải...</div>;
  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Hồ sơ cá nhân</h1>
        <p className="text-sm text-gray-500">Vui lòng đăng nhập để xem hồ sơ.</p>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  const saveInfo = async () => {
    setErr(null);
    setMsg(null);
    try {
      const updated = await updateProfile({
        fullName: info.fullName.trim() || undefined,
        phoneNumber: info.phoneNumber.trim() || undefined,
        avatarUrl: info.avatarUrl.trim() || undefined,
      });
      await mutate();
      // Đồng bộ zustand để Header/Dropdown hiện tên mới ngay
      if (updated) {
        useAuthStore.setState((s) => ({
          user: s.user ? { ...s.user, fullName: updated.fullName ?? s.user.fullName } : s.user,
        }));
      }
      setMsg("Cập nhật hồ sơ thành công.");
    } catch (e: unknown) {
      setErr(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Cập nhật thất bại.",
      );
    }
  };

  const submitAddress = async () => {
    setErr(null);
    setMsg(null);
    if (!addr.receiverName.trim() || !addr.phoneNumber.trim() || !addr.province.trim() || !addr.district.trim() || !addr.ward.trim() || !addr.detailAddress.trim()) {
      setErr("Vui lòng nhập đầy đủ địa chỉ.");
      return;
    }
    try {
      await addAddress(addr);
      setAddr(emptyAddress);
      await mutate();
      setMsg("Thêm địa chỉ thành công.");
    } catch (e: unknown) {
      setErr(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Thêm địa chỉ thất bại.",
      );
    }
  };

  const delAddress = async (id: string) => {
    setBusyAddr(id);
    try {
      await removeAddress({ addressId: id });
      await mutate();
    } catch (e: unknown) {
      setErr(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Xóa địa chỉ thất bại.",
      );
    } finally {
      setBusyAddr(null);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-6 space-y-6">
        <nav className="text-xs text-gray-500 flex gap-2">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span className="font-bold text-gray-900">Hồ sơ cá nhân</span>
        </nav>

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Hồ sơ cá nhân</h1>
          <Link href="/orders" className="text-sm font-semibold underline">
            Đơn hàng của tôi
          </Link>
        </div>

        {msg ? <p className="text-sm text-green-700">{msg}</p> : null}
        {err ? <p className="text-sm text-red-600">{err}</p> : null}

        <div className="bg-white rounded-3xl border p-6 space-y-4">
          <h2 className="font-extrabold">Thông tin cơ bản</h2>
          {isLoading ? (
            <p className="text-sm text-gray-500">Đang tải hồ sơ...</p>
          ) : (
            <>
              <p className="text-xs text-gray-500">Email: {profile?.email ?? user?.email}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">Họ tên</label>
                  <input
                    value={info.fullName}
                    onChange={(e) => setInfo({ ...info, fullName: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">Số điện thoại</label>
                  <input
                    value={info.phoneNumber}
                    onChange={(e) => setInfo({ ...info, phoneNumber: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold">Avatar URL</label>
                <input
                  value={info.avatarUrl}
                  onChange={(e) => setInfo({ ...info, avatarUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full border rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <button
                onClick={saveInfo}
                disabled={saving}
                className="bg-[#003d29] text-white text-sm font-bold px-6 py-3 rounded-full disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </>
          )}
        </div>

        <div className="bg-white rounded-3xl border p-6 space-y-4">
          <h2 className="font-extrabold">Địa chỉ giao hàng</h2>
          <div className="space-y-3">
            {(profile?.addresses ?? []).length === 0 ? (
              <p className="text-sm text-gray-500">Chưa có địa chỉ nào.</p>
            ) : (
              (profile?.addresses ?? []).map((a) => (
                <div key={a.id} className="border rounded-2xl p-4 flex justify-between gap-4">
                  <div className="text-sm">
                    <p className="font-bold">
                      {a.receiverName} • {a.phoneNumber}
                      {a.isDefault ? " (Mặc định)" : ""}
                    </p>
                    <p className="text-gray-600">
                      {a.detailAddress}, {a.ward}, {a.district}, {a.province}
                    </p>
                  </div>
                  <button
                    disabled={busyAddr === a.id}
                    onClick={() => delAddress(a.id)}
                    className="text-xs text-red-600 font-semibold disabled:opacity-40"
                  >
                    Xóa
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 border-t pt-4">
            {(
              [
                ["receiverName", "Người nhận"],
                ["phoneNumber", "SĐT"],
                ["province", "Tỉnh/TP"],
                ["district", "Quận/Huyện"],
                ["ward", "Phường/Xã"],
              ] as const
            ).map(([k, label]) => (
              <input
                key={k}
                value={addr[k] as string}
                onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                placeholder={label}
                className="border rounded-xl px-4 py-3 text-sm"
              />
            ))}
            <input
              value={addr.detailAddress}
              onChange={(e) => setAddr({ ...addr, detailAddress: e.target.value })}
              placeholder="Địa chỉ chi tiết"
              className="border rounded-xl px-4 py-3 text-sm sm:col-span-2"
            />
          </div>
          <button
            onClick={submitAddress}
            disabled={adding}
            className="border border-[#003d29] text-[#003d29] text-sm font-bold px-6 py-3 rounded-full disabled:opacity-50"
          >
            {adding ? "Đang thêm..." : "Thêm địa chỉ"}
          </button>
        </div>
      </div>
    </div>
  );
}
