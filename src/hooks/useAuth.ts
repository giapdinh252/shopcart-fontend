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
import type { LoginAttempt } from "@/stores/useAuthStore";
import { logoutSession } from "@/lib/refresh-session";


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

async function persistAuthIfPresent(payload: unknown, expected?: LoginAttempt): Promise<void> {
  const data = payload as Partial<AuthResponse> & { refreshToken?: string };
  if (
    typeof data?.accessToken === "string" &&
    data.accessToken.length > 0 &&
    data?.user &&
    typeof data.user === "object"
  ) {
    await useAuthStore
      .getState()
      .setAuth(data.accessToken, data.user, data.refreshToken, expected);
  }
}

export const useAuthMutations = () => {
  const registerMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.REGISTER,
    async (key: string, { arg }: { arg: RegisterPayload }) => {
      const res = await api.post(key, arg);
      // Backend register chỉ trả {message, userId}, chưa có token -> không setAuth ở đây.
      // Giữ unwrap để tương thích khi backend nâng cấp trả token (auto-login).
      const data = unwrap<RegisterResponse>(res.data);
      await persistAuthIfPresent(data);
      return data;
    },
  );

  const loginMutation = useSWRMutation(
    API_ENDPOINTS.AUTH.LOGIN,
    async (key: string, { arg }: { arg: LoginPayload }) => {
      const attempt = useAuthStore.getState().beginLogin();
      const res = await api.post(key, arg);
      const data = unwrap<AuthResponse>(res.data);
      await persistAuthIfPresent(data, attempt);
      return data;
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

  const logout = () => { void logoutSession(); };

  return {
    register: registerMutation,
    login: loginMutation,
    sendOTP: sendOTPMutation,
    verifyOTPCode: verifyOTPCodeMutation,
    logout,
  };
};
