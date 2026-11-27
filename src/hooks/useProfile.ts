"use client";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type {
  CreateAddressPayload,
  UpdateProfilePayload,
  UserAddress,
  UserProfile,
} from "@/app/models/UserModel";

function unwrap<T>(raw: unknown): T {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "data" in raw &&
    (raw as { data: unknown }).data !== undefined
  ) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = isHydrated && !!accessToken && !!userId;

  const swr = useSWR<UserProfile>(
    shouldFetch ? API_ENDPOINTS.USERS.PROFILE(userId as string) : null,
    async (key: string) => {
      const res = await api.get(key);
      return unwrap<UserProfile>(res.data);
    },
  );

  return swr;
}

export function useUpdateProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSWRMutation(
    userId ? API_ENDPOINTS.USERS.PROFILE(userId) : "/users/profile",
    async (key: string, { arg }: { arg: UpdateProfilePayload }) => {
      const res = await api.patch(key, arg);
      return unwrap<UserProfile>(res.data);
    },
  );
}

export function useAddAddress() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSWRMutation(
    userId ? API_ENDPOINTS.USERS.ADD_ADDRESS(userId) : "/users/addresses",
    async (key: string, { arg }: { arg: CreateAddressPayload }) => {
      const res = await api.post(key, arg);
      return unwrap<UserAddress>(res.data);
    },
  );
}

export function useRemoveAddress() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSWRMutation(
    "remove-address",
    async (
      _: string,
      { arg }: { arg: { addressId: string } },
    ) => {
      if (!userId) throw new Error("Chưa đăng nhập");
      await api.delete(API_ENDPOINTS.USERS.REMOVE_ADDRESS(userId, arg.addressId));
      return arg.addressId;
    },
  );
}
