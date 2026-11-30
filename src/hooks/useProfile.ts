"use client";

import useSWR from "swr";
import { useSessionMutation } from "@/hooks/useSessionMutation";
import api from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import { assertSession, privateKey, sessionConfig } from "@/lib/private-session";
import type { PrivateKey } from "@/lib/private-session";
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
  const sessionId = useAuthStore((s) => s.sessionId);
  const userId = useAuthStore((s) => s.user?.id);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const shouldFetch = isHydrated && !!accessToken && !!userId;

  const swr = useSWR<UserProfile>(
    shouldFetch ? privateKey(sessionId, API_ENDPOINTS.USERS.PROFILE(userId as string)) : null,
    async ([, expected, key]: PrivateKey) => {
      assertSession(expected);
      const res = await api.get(key, sessionConfig(expected));
      return unwrap<UserProfile>(res.data);
    },
  );

  return swr;
}

export function useUpdateProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSessionMutation(
    userId ? API_ENDPOINTS.USERS.PROFILE(userId) : null,
    async (key, arg: UpdateProfilePayload, expected) => {
      const res = await api.patch(key, arg, sessionConfig(expected));
      return unwrap<UserProfile>(res.data);
    },
  );
}

export function useAddAddress() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSessionMutation(
    userId ? API_ENDPOINTS.USERS.ADD_ADDRESS(userId) : null,
    async (key, arg: CreateAddressPayload, expected) => {
      const res = await api.post(key, arg, sessionConfig(expected));
      return unwrap<UserAddress>(res.data);
    },
  );
}

export function useRemoveAddress() {
  const userId = useAuthStore((s) => s.user?.id);
  return useSessionMutation(
    "remove-address",
    async (
      _key, arg: { addressId: string }, expected,
    ) => {
      if (!userId) throw new Error("Chưa đăng nhập");
      await api.delete(API_ENDPOINTS.USERS.REMOVE_ADDRESS(userId, arg.addressId), sessionConfig(expected));
      return arg.addressId;
    },
  );
}
