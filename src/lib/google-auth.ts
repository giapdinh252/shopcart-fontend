import { authTransport } from "@/lib/refresh-session";
import { useAuthStore } from "@/stores/useAuthStore";
import type { LoginAttempt } from "@/stores/useAuthStore";
import { isAuthUser, readSession } from "@/lib/auth-storage";
import { API_ENDPOINTS } from "@/constants/endpoints";
import type { AuthResponse } from "@/app/models/AuthModel";

const FLOW_KEY = "my-ecommerce:google-flow";
interface GoogleFlow {
  verifier: string;
  baselineId: string | null;
  storageAvailable: boolean;
  createdAt: number;
}
interface CallbackContext {
  code: string;
  flow: GoogleFlow;
}
type ExchangeResponse =
  | { status: "link_required" }
  | (AuthResponse & { status: "authenticated" });
let callback: CallbackContext | null = null;
let exchange: Promise<ExchangeResponse> | null = null;

function unwrap<T>(raw: { data?: T } | T): T {
  return raw && typeof raw === "object" && "data" in raw
    ? (raw.data as T)
    : (raw as T);
}
function exchangeResponse(raw: unknown): ExchangeResponse {
  const value = unwrap<unknown>(raw);
  if (value && typeof value === "object" && "status" in value) {
    if (value.status === "link_required") return { status: "link_required" };
    const data = value as Partial<AuthResponse>;
    if (
      value.status === "authenticated" &&
      typeof data.accessToken === "string" &&
      data.accessToken &&
      typeof data.refreshToken === "string" &&
      data.refreshToken &&
      isAuthUser(data.user)
    ) {
      return {
        status: "authenticated",
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      };
    }
  }
  throw new Error("Phản hồi đăng nhập Google không hợp lệ.");
}

export async function beginGoogleSignIn(): Promise<void> {
  callback = null;
  exchange = null;
  const response = await authTransport.get(API_ENDPOINTS.AUTH.GOOGLE_STATUS);
  if (!unwrap<{ enabled: boolean }>(response.data).enabled)
    throw new Error("Đăng nhập Google chưa được cấu hình.");
  await useAuthStore.getState().hydrate();
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const verifier = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  const challenge = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const stored = readSession();
  const flow: GoogleFlow = {
    verifier,
    baselineId: stored.session?.id ?? null,
    storageAvailable: stored.available,
    createdAt: Date.now(),
  };
  sessionStorage.setItem(FLOW_KEY, JSON.stringify(flow));
  const url = `${authTransport.defaults.baseURL}${API_ENDPOINTS.AUTH.GOOGLE_START}?challenge=${challenge}`;
  // Full navigation to the backend OAuth endpoint (a different origin).
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(url);
}

function callbackContext(): CallbackContext {
  if (callback) return callback;
  const params = new URLSearchParams(window.location.hash.slice(1));
  // Remove authorization codes from the visible address/history immediately.
  window.history.replaceState(null, "", window.location.pathname);
  const code = params.get("code");
  const raw = sessionStorage.getItem(FLOW_KEY);
  if (params.has("error") || !code || !/^[A-Za-z0-9_-]{43}$/.test(code) || !raw)
    throw new Error("Không thể hoàn tất đăng nhập Google. Vui lòng thử lại.");
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object")
    throw new Error("Phiên Google không hợp lệ.");
  const flow = value as GoogleFlow;
  if (
    typeof flow.verifier !== "string" ||
    !/^[A-Za-z0-9_-]{43}$/.test(flow.verifier) ||
    typeof flow.createdAt !== "number" ||
    Date.now() - flow.createdAt > 600000 ||
    flow.createdAt > Date.now() ||
    typeof flow.storageAvailable !== "boolean" ||
    (flow.baselineId !== null && typeof flow.baselineId !== "string")
  )
    throw new Error("Phiên Google đã hết hạn.");
  callback = { code, flow };
  return callback;
}

async function saveGoogleSession(
  data: ExchangeResponse,
  flow: GoogleFlow,
  attempt: LoginAttempt,
): Promise<void> {
  if (data.status !== "authenticated") return;
  try {
    await useAuthStore
      .getState()
      .setAuth(data.accessToken, data.user, data.refreshToken, {
        ...attempt,
        persistedId: flow.baselineId,
        storageAvailable: flow.storageAvailable,
      });
  } catch (error) {
    // Do not leave a new server session orphaned when another tab won login.
    try {
      await authTransport.post(API_ENDPOINTS.AUTH.LOGOUT, {
        refreshToken: data.refreshToken,
      });
    } catch {
      /* best-effort cleanup */
    }
    throw error;
  }
  sessionStorage.removeItem(FLOW_KEY);
}

export function finishGoogleSignIn(): Promise<ExchangeResponse> {
  if (!exchange)
    exchange = (async () => {
      const { code, flow } = callbackContext();
      await useAuthStore.getState().hydrate();
      const attempt = useAuthStore.getState().beginLogin();
      const response = await authTransport.post(
        API_ENDPOINTS.AUTH.GOOGLE_EXCHANGE,
        { code, verifier: flow.verifier },
      );
      const data = exchangeResponse(response.data);
      await saveGoogleSession(data, flow, attempt);
      return data;
    })();
  return exchange;
}

export async function linkGoogleSignIn(password: string): Promise<void> {
  const { code, flow } = callbackContext();
  await useAuthStore.getState().hydrate();
  const attempt = useAuthStore.getState().beginLogin();
  const response = await authTransport.post(API_ENDPOINTS.AUTH.GOOGLE_LINK, {
    code,
    verifier: flow.verifier,
    password,
  });
  const data = exchangeResponse(response.data);
  if (data.status !== "authenticated")
    throw new Error("Chưa xác nhận được liên kết Google.");
  await saveGoogleSession(data, flow, attempt);
}
