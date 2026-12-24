"use client";

import { useState } from "react";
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
  const sessionId = useAuthStore((s) => s.sessionId);
  const isAuthenticated = !!useAuthStore((s) => s.accessToken && s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);

  const { data: profile, isLoading, mutate } = useProfile();
  const { trigger: updateProfile, isMutating: saving } = useUpdateProfile();
  const { trigger: addAddress, isMutating: adding } = useAddAddress();
  const { trigger: removeAddress } = useRemoveAddress();

  const [infoDraft, setInfo] = useState<{ fullName: string; phoneNumber: string; avatarUrl: string } | null>(null);
  const info = infoDraft ?? {
    fullName: profile?.fullName ?? user?.fullName ?? "",
    phoneNumber: profile?.phoneNumber ?? user?.phoneNumber ?? "",
    avatarUrl: profile?.avatarUrl ?? user?.avatarUrl ?? "",
  };
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [addr, setAddr] = useState<CreateAddressPayload>(emptyAddress);
  const [busyAddr, setBusyAddr] = useState<string | null>(null);

  if (!isHydrated) return <div className="p-10 text-center">Đang tải...</div>;
  if (!isAuthenticated) {
    return (
      <div className="page-container [--page-max:48rem] space-y-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Hồ sơ cá nhân</h1>
        <p className="text-sm text-ink-muted">Vui lòng đăng nhập để xem hồ sơ.</p>
        <button
          onClick={() => openAuthModal("login")}
          className="bg-primary text-white text-sm font-bold px-6 py-3 rounded-pill"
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
      if (updated && sessionId) {
        await useAuthStore.getState().updateUser(sessionId, {
          fullName: updated.fullName, phoneNumber: updated.phoneNumber, avatarUrl: updated.avatarUrl,
        });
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
    <div className="w-full bg-surface-muted min-h-screen py-8">
      <div className="page-container [--page-max:64rem] space-y-6">
        <nav className="flex gap-2 text-xs text-ink-muted">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span className="font-bold text-ink">Hồ sơ cá nhân</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">Hồ sơ cá nhân</h1>
          <Link href="/orders" className="text-sm font-semibold underline">
            Đơn hàng của tôi
          </Link>
        </div>

        {msg ? <p role="status" className="text-sm text-success">{msg}</p> : null}
        {err ? <p role="alert" className="text-sm text-danger">{err}</p> : null}

        <div className="space-y-4 rounded-panel border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-extrabold">Thông tin cơ bản</h2>
          {isLoading ? (
            <p className="text-sm text-ink-muted">Đang tải hồ sơ...</p>
          ) : (
            <>
              <p className="break-all text-xs text-ink-muted">Email: {profile?.email ?? user?.email}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">Họ tên</label>
                  <input
                    value={info.fullName}
                    onChange={(e) => setInfo({ ...info, fullName: e.target.value })}
                    className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">Số điện thoại</label>
                  <input
                    value={info.phoneNumber}
                    onChange={(e) => setInfo({ ...info, phoneNumber: e.target.value })}
                    className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold">Ảnh đại diện (URL)</label>
                <input
                  value={info.avatarUrl}
                  onChange={(e) => setInfo({ ...info, avatarUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
                />
              </div>
              <button
                onClick={saveInfo}
                disabled={saving}
                className="bg-primary text-white text-sm font-bold px-6 py-3 rounded-pill disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </>
          )}
        </div>

        <div className="space-y-4 rounded-panel border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-extrabold">Địa chỉ giao hàng</h2>
          <div className="space-y-3 border-t border-line pt-4">
            {(profile?.addresses ?? []).length === 0 ? (
              <p className="text-sm text-ink-muted">Chưa có địa chỉ nào.</p>
            ) : (
              (profile?.addresses ?? []).map((a) => (
                <div key={a.id} className="flex items-start justify-between gap-4 rounded-card border border-line p-4">
                  <div className="min-w-0 flex-1 break-words text-sm">
                    <p className="font-bold">
                      {a.receiverName} • {a.phoneNumber}
                      {a.isDefault ? " (Mặc định)" : ""}
                    </p>
                    <p className="text-ink-secondary">
                      {a.detailAddress}, {a.ward}, {a.district}, {a.province}
                    </p>
                  </div>
                  <button
                    disabled={busyAddr === a.id}
                    onClick={() => delAddress(a.id)}
                    className="shrink-0 text-xs font-semibold text-danger disabled:opacity-40"
                  >
                    Xóa
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            {(
              [
                ["receiverName", "Người nhận"],
                ["phoneNumber", "Số điện thoại"],
                ["province", "Tỉnh/Thành phố"],
                ["district", "Quận/Huyện"],
                ["ward", "Phường/Xã"],
              ] as const
            ).map(([k, label]) => (
              <input
                key={k}
                value={addr[k] as string}
                onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                placeholder={label}
                className="rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
              />
            ))}
            <input
              value={addr.detailAddress}
              onChange={(e) => setAddr({ ...addr, detailAddress: e.target.value })}
              placeholder="Địa chỉ chi tiết"
              className="rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/20 sm:col-span-2 sm:text-sm"
            />
          </div>
          <button
            onClick={submitAddress}
            disabled={adding}
            className="w-full rounded-pill border border-primary px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-white disabled:opacity-50 sm:w-auto"
          >
            {adding ? "Đang thêm..." : "Thêm địa chỉ"}
          </button>
        </div>
      </div>
    </div>
  );
}
