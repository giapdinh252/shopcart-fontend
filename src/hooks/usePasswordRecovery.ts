import useSWRMutation from "swr/mutation";
import { authTransport } from "@/lib/refresh-session";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import { readSession } from "@/lib/auth-storage";
import { withSessionLock } from "@/lib/session-lock";

export interface ResetResult {
  message: string;
  receipt: string;
  confirmationExpiresIn: number;
}
export interface RecoveryChallenge {
  message: string;
  challengeId: string;
  expiresIn: number;
  resendAfter: number;
}
function body(raw: unknown): unknown {
  return raw && typeof raw === "object" && "data" in raw ? raw.data : raw;
}
function record(raw: unknown): Record<string, unknown> {
  const value = body(raw);
  if (!value || typeof value !== "object")
    throw new Error("Phản hồi khôi phục không hợp lệ.");
  return value as Record<string, unknown>;
}

export function usePasswordRecovery() {
  const forgot = useSWRMutation(
    API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
    async (key: string, { arg }: { arg: string }) => {
      const response = await authTransport.post(key, { email: arg });
      const data = record(response.data);
      if (
        typeof data.message !== "string" ||
        typeof data.challengeId !== "string" ||
        !/^[A-Za-z0-9_-]{43}$/.test(data.challengeId) ||
        typeof data.expiresIn !== "number" ||
        data.expiresIn <= 0 ||
        typeof data.resendAfter !== "number" ||
        data.resendAfter < 0
      )
        throw new Error("Phản hồi OTP không hợp lệ.");
      return data as unknown as RecoveryChallenge;
    },
  );
  const verify = useSWRMutation(
    API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP,
    async (
      key: string,
      { arg }: { arg: { challengeId: string; otp: string } },
    ) => {
      const response = await authTransport.post(key, arg);
      const data = record(response.data);
      if (
        typeof data.token !== "string" ||
        !/^[a-f0-9]{64}\.[A-Za-z0-9_-]{43}$/.test(data.token) ||
        typeof data.expiresIn !== "number" ||
        data.expiresIn <= 0
      )
        throw new Error("Phản hồi xác minh OTP không hợp lệ.");
      return { token: data.token, expiresIn: data.expiresIn };
    },
  );
  const reset = useSWRMutation(
    API_ENDPOINTS.AUTH.RESET_PASSWORD,
    async (
      key: string,
      { arg }: { arg: { token: string; password: string } },
    ) => {
      const response = await authTransport.post(key, arg);
      const data = record(response.data);
      if (
        typeof data.receipt !== "string" ||
        !/^[A-Za-z0-9_-]{43}$/.test(data.receipt) ||
        typeof data.message !== "string" ||
        typeof data.confirmationExpiresIn !== "number"
      )
        throw new Error("Phản hồi đặt mật khẩu không hợp lệ.");
      return data as unknown as ResetResult;
    },
  );
  const revoke = useSWRMutation(
    API_ENDPOINTS.AUTH.RESET_REVOKE_OTHERS,
    async (key: string, { arg }: { arg: string }) => {
      // Coordinate with refresh/logout in this browser; never send one account's
      // tokens under another session or replace session state from this response.
      await useAuthStore.getState().hydrate();
      return withSessionLock(async () => {
        const state = useAuthStore.getState();
        const stored = readSession();
        const current =
          state.isPersistent && stored.available ? stored.session : state;
        const response = await authTransport.post(key, {
          receipt: arg,
          ...(current?.accessToken
            ? { currentAccessToken: current.accessToken }
            : {}),
          ...(current?.refreshToken
            ? { currentRefreshToken: current.refreshToken }
            : {}),
        });
        const data = record(response.data);
        if (
          typeof data.message !== "string" ||
          typeof data.keptCurrentSession !== "boolean"
        )
          throw new Error("Chưa xác nhận được việc thu hồi phiên.");
        return {
          message: data.message,
          keptCurrentSession: data.keptCurrentSession,
        };
      });
    },
  );
  return { forgot, verify, reset, revoke };
}
