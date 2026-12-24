"use client";

import { useRef, useState } from "react";
import { AddressFields, focusMissingAddressField } from "@/components/common/AddressFields";
import { Button, TextField } from "@/components/common/FormControls";
import { AsyncMessage, RetryMessage } from "@/components/common/AsyncMessage";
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

  const { data: profile, isLoading, isValidating, error, mutate } = useProfile();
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

  const [showErrors, setShowErrors] = useState(false);
  const operation = useRef(false);
  const [working, setWorking] = useState(false);
  const runExclusiveMutation = async (action: () => Promise<void>) => {
    if (operation.current) return;
    operation.current = true;
    setWorking(true);
    setErr(null);
    setMsg(null);
    try { await action(); } finally { operation.current = false; setWorking(false); }
  };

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
    try {
      await addAddress(addr);
      setAddr(emptyAddress);
      setShowErrors(false);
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
      setMsg("Đã xóa địa chỉ.");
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
          {error && <RetryMessage message="Không tải được hồ sơ." retrying={isValidating} onRetry={() => mutate()} />}
          {!error && isLoading && !profile ? <AsyncMessage state="loading">Đang tải hồ sơ...</AsyncMessage> : profile ? (
            <fieldset disabled={working} className="space-y-4">
              {!error && isValidating && <AsyncMessage state="refreshing">Đang cập nhật hồ sơ...</AsyncMessage>}
              <p className="break-all text-xs text-ink-muted">Email: {profile?.email ?? user?.email}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <TextField label="Họ tên" value={info.fullName} onChange={e => setInfo({ ...info, fullName: e.target.value })} />
                <TextField label="Số điện thoại" type="tel" value={info.phoneNumber} onChange={e => setInfo({ ...info, phoneNumber: e.target.value })} />
              </div>
              <TextField label="Ảnh đại diện (URL)" value={info.avatarUrl} placeholder="https://..." onChange={e => setInfo({ ...info, avatarUrl: e.target.value })} />
              <Button onClick={() => void runExclusiveMutation(saveInfo)} busy={saving}>{saving ? "Đang lưu..." : "Lưu thay đổi"}</Button>
            </fieldset>
          ) : null}
        </div>

        <div className="space-y-4 rounded-panel border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-extrabold">Địa chỉ giao hàng</h2>
          <div className="space-y-3 border-t border-line pt-4">
            {!profile ? null : (profile.addresses ?? []).length === 0 ? (
              <AsyncMessage state="empty">Chưa có địa chỉ nào.</AsyncMessage>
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
                    disabled={working}
                    aria-busy={busyAddr === a.id}
                    onClick={() => void runExclusiveMutation(() => delAddress(a.id))}
                    className="shrink-0 text-xs font-semibold text-danger disabled:opacity-40"
                  >
                    Xóa
                  </button>
                </div>
              ))
            )}
          </div>

          <form noValidate onSubmit={event => {
            event.preventDefault();
            if (focusMissingAddressField("profile", addr)) {
              setShowErrors(true);
              setMsg(null);
              setErr("Vui lòng nhập đầy đủ địa chỉ.");
              return;
            }
            void runExclusiveMutation(submitAddress);
          }}>
            <fieldset disabled={working || !profile} className="space-y-4 border-t border-line pt-4">
              <legend className="sr-only">Thêm địa chỉ giao hàng</legend>
              <AddressFields prefix="profile" value={addr} showErrors={showErrors}
                onChange={(key, value) => setAddr(current => ({ ...current, [key]: value }))} />
              <Button type="submit" busy={adding}>{adding ? "Đang thêm..." : "Thêm địa chỉ"}</Button>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  );
}
