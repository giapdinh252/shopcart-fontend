import { describe, expect, it, vi } from "vitest";
import { reply, userA, userB, deferred } from "./helpers";

// Separate module graphs model independent JS state in two tabs. Only storage and
// the origin-wide Web Locks test implementation are shared; HTTP is an adapter.
async function tab() {
  vi.resetModules();
  const { useAuthStore } = await import("@/stores/useAuthStore");
  const { refreshSession, authTransport, logoutSession } = await import("@/lib/refresh-session");
  await useAuthStore.getState().hydrate();
  return { store: useAuthStore, refresh: refreshSession, transport: authTransport, logout: logoutSession };
}

describe("Cross-tab session coordination", () => {
  it("two independent tab states consume the same refresh token only once", async () => {
    const a = await tab();
    await a.store.getState().setAuth("old-access", userA, "old-refresh");
    const b = await tab();
    expect(a.store).not.toBe(b.store);
    const request = { id: a.store.getState().sessionId!, accessToken: "old-access" };
    const calls: string[] = [];
    const adapter: typeof a.transport.defaults.adapter = async (config) => {
      calls.push(JSON.parse(config.data).refreshToken);
      await Promise.resolve();
      return reply(config, { data: { accessToken: "new-access", refreshToken: "new-refresh" } });
    };
    a.transport.defaults.adapter = adapter;
    b.transport.defaults.adapter = adapter;
    expect(await Promise.all([a.refresh(request), b.refresh(request)])).toEqual(["new-access", "new-access"]);
    expect(calls).toEqual(["old-refresh"]);
    expect(b.store.getState().refreshToken).toBe("new-refresh");
  });

  it("logout in a waiting tab revokes the refresh token rotated by the other tab", async () => {
    const a = await tab();
    await a.store.getState().setAuth("old-access", userA, "old-refresh");
    const b = await tab();
    const gate = deferred<void>();
    const started = deferred<void>();
    a.transport.defaults.adapter = async (config) => {
      started.resolve(); await gate.promise;
      return reply(config, { accessToken: "new-access", refreshToken: "new-refresh" });
    };
    const revoked: string[] = [];
    b.transport.defaults.adapter = async (config) => {
      revoked.push(JSON.parse(config.data).refreshToken);
      return reply(config, {});
    };
    const rotation = a.refresh({ id: a.store.getState().sessionId!, accessToken: "old-access" });
    await started.promise;
    const logout = b.logout();
    expect(b.store.getState().user).toBeNull();
    gate.resolve();
    await Promise.all([rotation, logout]);
    a.store.getState().syncFromStorage();
    expect(revoked).toEqual(["new-refresh"]);
    expect(a.store.getState().user).toBeNull();
  });

  it("an old request cannot send or render private data after another tab changes account", async () => {
    const a = await tab();
    await a.store.getState().setAuth("a-access", userA, "a-refresh");
    const { default: apiA } = await import("@/lib/axios");
    const gate = deferred<void>();
    const started = deferred<void>();
    apiA.defaults.adapter = async (config) => {
      started.resolve(); await gate.promise; return reply(config, { private: "A" });
    };
    const result = apiA.get("/orders").catch((error: unknown) => error);
    await started.promise;
    const b = await tab();
    await b.store.getState().setAuth("b-access", userB, "b-refresh");
    // Deliberately do not deliver a storage event to A: the response guard must read storage.
    gate.resolve();
    expect(await result).toMatchObject({ name: "SessionChangedError" });
    expect(a.store.getState().user).toEqual(userB);
  });
});
