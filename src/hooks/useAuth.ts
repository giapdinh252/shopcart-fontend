import { useSWRConfig } from "swr";
import api from "@/lib/axios";

import useSWRMutation from "swr/mutation";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  VerifyOtpPayload,
} from "@/app/models/AuthModel";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";


function unwrap<T>(raw: unknown): T {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "data" in raw &&
    typeof (raw as { data: unknown }).data === "object" &&
    (raw as { data: unknown }).data !== null
  ) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

function persistAuthIfPresent(payload: unknown): void {
  const data = payload as Partial<AuthResponse> & { refreshToken?: string };
  if (
    typeof data?.accessToken === "string" &&
    data.accessToken.length > 0 &&
    data?.user &&
    typeof data.user === "object"
  ) {
    useAuthStore
      .getState()
      .setAuth(data.accessToken, data.user, data.refreshToken);
  }
}

const GET_AUTH_KEY = "/auth";
export const useAuthMutations = () => {
  const { mutate } = useSWRConfig();
  const revalidateAuthCache = () => {
    mutate(
      (key) => {
        if (typeof key === "string" && key.startsWith(GET_AUTH_KEY))
          return true;
        if (
          Array.isArray(key) &&
          typeof key[0] === "string" &&
          key[0].startsWith(GET_AUTH_KEY)
        )
          return true;
        return false;
      },
      undefined,
      { revalidate: true },
    );
  };

  const registerMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.REGISTER,
    async (key: string, { arg }: { arg: RegisterPayload }) => {
      const res = await api.post(key, arg);
      // Backend register chỉ trả {message, userId}, chưa có token -> không setAuth ở đây.
      // Giữ unwrap để tương thích khi backend nâng cấp trả token (auto-login).
      const data = unwrap<RegisterResponse>(res.data);
      persistAuthIfPresent(data);
      return data;
    },
    { onSuccess: revalidateAuthCache },
  );

  const loginMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.LOGIN,
    async (key: string, { arg }: { arg: LoginPayload }) => {
      const res = await api.post(key, arg);
      const data = unwrap<AuthResponse>(res.data);
      return data;
    },
    {
      onSuccess: (data) => {
        persistAuthIfPresent(data);
        revalidateAuthCache();
      },
    },
  );

  const sendOTPMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.SEND_OTP,
    async (key: string, { arg }: { arg: string }) => {
      const res = await api.post(key, { email: arg });
      return res.data;
    },
  );
  const verifyOTPCodeMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.VERIFY_OTP,
    async (key: string, { arg }: { arg: VerifyOtpPayload }) => {
      const res = await api.post(key, arg);
      return res.data;
    },
  );

  const logout = () => {
    const refresh =
      typeof window !== "undefined"
        ? localStorage.getItem("my-ecommerce:refresh-token")
        : null;
    if (refresh) {
      api
        .post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken: refresh })
        .catch(() => {});
    }
    useAuthStore.getState().clearAuth();
    revalidateAuthCache();
  };

  return {
    register: registerMutation,
    login: loginMutation,
    sendOTP: sendOTPMutation,
    verifyOTPCode: verifyOTPCodeMutation,
    logout,
  };
};
