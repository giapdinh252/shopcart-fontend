import { beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError } from "axios";
import api from "@/lib/axios";
import { authTransport, logoutSession, refreshSession, SessionChangedError } from "@/lib/refresh-session";
import { readSession, writeSession } from "@/lib/auth-storage";
import { useAuthStore } from "@/stores/useAuthStore";
import { sessionConfig } from "@/lib/private-session";
import { deferred, reply, resetAuth, userA, userB } from "./helpers";

describe("Axios refresh and session races", () => {
  beforeEach(async () => {
    await resetAuth();
    await useAuthStore.getState().setAuth("old-access", userA, "old-refresh");
    api.defaults.adapter = async (config) => reply(config, { ok: true });
    authTransport.defaults.adapter = async () => { throw new Error("Unexpected test auth request"); };
  });

  function snapshot() { return { id: useAuthStore.getState().sessionId!, accessToken: useAuthStore.getState().accessToken! }; }

  it("ten simultaneous 401s use one refresh and retry with the same new token", async () => {
    const refresh = vi.fn(async (config) => reply(config, { data: { accessToken: "new-access", refreshToken: "new-refresh" } }));
    authTransport.defaults.adapter = refresh;
    const requests = vi.fn(async (config) => reply(config, { ok: true }, config.headers.Authorization === "Bearer new-access" ? 200 : 401));
    api.defaults.adapter = requests;
    const results = await Promise.all(Array.from({ length: 10 }, () => api.get("/carts")));
    expect(results.every((res) => res.status === 200)).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(requests).toHaveBeenCalledTimes(20);
    expect(readSession().session).toMatchObject({ accessToken: "new-access", refreshToken: "new-refresh" });
    expect(useAuthStore.getState()).toMatchObject({ accessToken: "new-access", refreshToken: "new-refresh" });
  });

  it("a late 401 retries the updated token without rotating again", async () => {
    const old = snapshot();
    authTransport.defaults.adapter = async (config) => reply(config, { accessToken: "new-access", refreshToken: "new-refresh" });
    await refreshSession(old);
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    expect(await refreshSession(old)).toBe("new-access");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("keeps rotated tokens in memory when storage fills during refresh", async () => {
    const id = useAuthStore.getState().sessionId;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test quota"); });
    const refresh = vi.fn(async (config) => reply(config, { accessToken: "new-access", refreshToken: "new-refresh" }));
    authTransport.defaults.adapter = refresh;
    api.defaults.adapter = async (config) => reply(config, { ok: true }, config.headers.Authorization === "Bearer new-access" ? 200 : 401);
    await expect(api.get("/carts")).resolves.toMatchObject({ status: 200 });
    expect(useAuthStore.getState()).toMatchObject({
      sessionId: id, accessToken: "new-access", refreshToken: "new-refresh", user: userA, isPersistent: false,
    });
    expect(readSession().session).toBeNull();
    // The new access token remains usable; its next expiry requires a fresh login.
    await expect(refreshSession({ id: id!, accessToken: "new-access" })).rejects.toBeInstanceOf(SessionChangedError);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("logout still revokes the rotated token when refresh cannot write storage", async () => {
    const gate = deferred<void>();
    const started = deferred<void>();
    const revoked: string[] = [];
    authTransport.defaults.adapter = async (config) => {
      if (config.url === "/auth/logout") {
        revoked.push(JSON.parse(config.data).refreshToken);
        return reply(config, {});
      }
      started.resolve(); await gate.promise;
      return reply(config, { accessToken: "new-access", refreshToken: "new-refresh" });
    };
    const rotation = refreshSession(snapshot()).catch((error: unknown) => error);
    await started.promise;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test quota"); });
    const logout = logoutSession();
    gate.resolve();
    expect(await rotation).toBeInstanceOf(SessionChangedError);
    await logout;
    expect(revoked).toEqual(["new-refresh"]);
    expect(useAuthStore.getState()).toMatchObject({ user: null, refreshToken: null });
    expect(readSession().session).toBeNull();
  });

  it.each(["/auth/login", "/auth/register", "/auth/sendOtp", "/auth/verifyOtp", "/auth/refresh", "/auth/logout"])("does not refresh or clear the current session for %s errors", async (url) => {
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    api.defaults.adapter = async (config) => reply(config, {}, 401);
    await expect(api.post(url, {})).rejects.toMatchObject({ response: { status: 401 } });
    expect(refresh).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toEqual(userA);
  });

  it("does not refresh or navigate for a guest 401", async () => {
    await useAuthStore.getState().clearAuth();
    api.defaults.adapter = async (config) => reply(config, {}, 401);
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    await expect(api.get("/products")).rejects.toMatchObject({ response: { status: 401 } });
    expect(refresh).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/");
  });

  it("retries at most once when the new access token is also rejected", async () => {
    const requests = vi.fn(async (config) => reply(config, {}, 401));
    const refresh = vi.fn(async (config) => reply(config, { accessToken: "new-access", refreshToken: "new-refresh" }));
    api.defaults.adapter = requests;
    authTransport.defaults.adapter = refresh;
    await expect(api.get("/carts")).rejects.toMatchObject({ response: { status: 401 } });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(requests).toHaveBeenCalledTimes(2);
  });

  it("clears the session when refresh returns 401", async () => {
    api.defaults.adapter = async (config) => reply(config, {}, 401);
    authTransport.defaults.adapter = async (config) => reply(config, {}, 401);
    await expect(api.get("/carts")).rejects.toMatchObject({ response: { status: 401 } });
    expect(useAuthStore.getState().user).toBeNull();
    expect(readSession().session).toBeNull();
  });

  it.each(["network", "timeout", "server"])("preserves the session on refresh %s failure", async (failure) => {
    api.defaults.adapter = async (config) => reply(config, {}, 401);
    authTransport.defaults.adapter = async (config) => {
      if (failure === "server") return reply(config, {}, 503);
      throw new AxiosError("Test connection failure", failure === "timeout" ? AxiosError.ECONNABORTED : AxiosError.ERR_NETWORK, config);
    };
    await expect(api.get("/carts")).rejects.toBeInstanceOf(AxiosError);
    expect(useAuthStore.getState().refreshToken).toBe("old-refresh");
    expect(readSession().session?.user).toEqual(userA);
  });

  it("preserves a session when a successful refresh response is malformed", async () => {
    authTransport.defaults.adapter = async (config) => reply(config, { accessToken: "incomplete" });
    await expect(refreshSession(snapshot())).rejects.toThrow("Phản hồi refresh không hợp lệ");
    expect(useAuthStore.getState().accessToken).toBe("old-access");
  });

  it("a later request can refresh after a temporary outage, without retaining a rejected flight", async () => {
    const old = snapshot();
    authTransport.defaults.adapter = async (config) => reply(config, {}, 503);
    await expect(refreshSession(old)).rejects.toMatchObject({ response: { status: 503 } });
    authTransport.defaults.adapter = async (config) => reply(config, { accessToken: "recovered-access", refreshToken: "recovered-refresh" });
    expect(await refreshSession(old)).toBe("recovered-access");
    expect(useAuthStore.getState().refreshToken).toBe("recovered-refresh");
  });

  it.each(["no-locks", "no-storage"])("requires login on expiry with %s instead of unsafe refresh", async (kind) => {
    if (kind === "no-locks") Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
    else useAuthStore.setState({ isPersistent: false });
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    await expect(refreshSession(snapshot())).rejects.toBeInstanceOf(SessionChangedError);
    expect(refresh).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("also requires fresh login when the browser exposes Web Locks but denies access", async () => {
    Object.defineProperty(navigator, "locks", { configurable: true, value: {
      request: vi.fn().mockRejectedValue(new DOMException("Test locks denied", "SecurityError")),
    } });
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    await expect(refreshSession(snapshot())).rejects.toThrow("Trình duyệt không cho phép");
    expect(refresh).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("does not resurrect a session when logout happens during refresh, and revokes the rotated token", async () => {
    const gate = deferred<void>();
    const started = deferred<void>();
    const revoked: string[] = [];
    authTransport.defaults.adapter = async (config) => {
      if (config.url === "/auth/logout") { revoked.push(JSON.parse(config.data).refreshToken); return reply(config, {}); }
      started.resolve();
      await gate.promise;
      return reply(config, { accessToken: "new-access", refreshToken: "new-refresh" });
    };
    const rotation = refreshSession(snapshot()).catch((error: unknown) => error);
    await started.promise;
    const logout = logoutSession();
    expect(useAuthStore.getState().user).toBeNull();
    gate.resolve();
    expect(await rotation).toBeInstanceOf(SessionChangedError);
    await logout;
    expect(revoked).toEqual(["new-refresh"]);
    expect(readSession().session).toBeNull();
  });

  it("does not let an old refresh failure clear a newer login", async () => {
    const gate = deferred<void>();
    const started = deferred<void>();
    authTransport.defaults.adapter = async (config) => {
      started.resolve(); await gate.promise;
      return reply(config, {}, 401);
    };
    const rotation = refreshSession(snapshot()).catch((error: unknown) => error);
    await started.promise;
    const nextLogin = useAuthStore.getState().setAuth("b-access", userB, "b-refresh");
    gate.resolve();
    await Promise.all([rotation, nextLogin]);
    expect(useAuthStore.getState().user).toEqual(userB);
    expect(readSession().session?.refreshToken).toBe("b-refresh");
  });

  it("rejects a late successful private response after switching accounts", async () => {
    const gate = deferred<void>();
    const started = deferred<void>();
    api.defaults.adapter = async (config) => { started.resolve(); await gate.promise; return reply(config, { private: "A" }); };
    const request = api.get("/orders").catch((error: unknown) => error);
    await started.promise;
    await useAuthStore.getState().setAuth("b-access", userB, "b-refresh");
    gate.resolve();
    expect(await request).toBeInstanceOf(SessionChangedError);
  });

  it("does not send an old mutation under the new account during asynchronous request setup", async () => {
    const config = sessionConfig(useAuthStore.getState().sessionId);
    const adapter = vi.fn();
    api.defaults.adapter = adapter;
    const request = api.post("/orders", {}, config).catch((error: unknown) => error);
    await useAuthStore.getState().clearAuth();
    await useAuthStore.getState().setAuth("b-access", userB, "b-refresh");
    expect(await request).toBeInstanceOf(SessionChangedError);
    expect(adapter).not.toHaveBeenCalled();
  });

  it("checks persisted tokens after taking the cross-tab lock", async () => {
    const old = snapshot();
    const stored = readSession().session!;
    writeSession({ ...stored, accessToken: "tab-access", refreshToken: "tab-refresh" });
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    expect(await refreshSession(old)).toBe("tab-access");
    expect(refresh).not.toHaveBeenCalled();
    expect(useAuthStore.getState().refreshToken).toBe("tab-refresh");
  });
});
