import { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/useAuthStore";

export const userA = { id: "user-a", email: "a@example.test", fullName: "User A", role: "user" };
export const userB = { id: "user-b", email: "b@example.test", fullName: "User B", role: "user" };

export async function resetAuth() {
  await useAuthStore.getState().clearAuth();
  useAuthStore.setState({ isHydrated: false, isPersistent: false });
}

export function reply(config: InternalAxiosRequestConfig, data: unknown, status = 200) {
  const response = { config, data, status, statusText: String(status), headers: {} };
  if (status >= 400) throw new AxiosError("Test HTTP failure", AxiosError.ERR_BAD_REQUEST, config, undefined, response);
  return response;
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
