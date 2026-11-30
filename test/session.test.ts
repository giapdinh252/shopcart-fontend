import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores/useAuthStore";
import { SESSION_STORAGE_KEY, readSession, writeSession } from "@/lib/auth-storage";
import { resetAuth, userA, userB } from "./helpers";

describe("Session persistence and identity", () => {
  beforeEach(resetAuth);

  it("stores one complete session and restores the same tokens after reload", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const session = readSession().session!;
    expect(session).toMatchObject({ accessToken: "access-a", refreshToken: "refresh-a", user: userA });
    expect(localStorage.length).toBe(1);
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, sessionId: null, isHydrated: false });
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState()).toMatchObject({ accessToken: "access-a", refreshToken: "refresh-a", sessionId: session.id });
  });

  it("creates a new scope for every login, including the same account", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const id = useAuthStore.getState().sessionId;
    await useAuthStore.getState().setAuth("access-a2", userA, "refresh-a2");
    expect(useAuthStore.getState().sessionId).not.toBe(id);
  });

  it("login works without native randomUUID or Web Locks using secure random bytes", async () => {
    const getRandomValues = crypto.getRandomValues.bind(crypto);
    vi.stubGlobal("crypto", { getRandomValues });
    Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
    try {
      await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
      const first = useAuthStore.getState().sessionId;
      expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      await useAuthStore.getState().setAuth("access-b", userB, "refresh-b");
      expect(useAuthStore.getState().sessionId).not.toBe(first);
      expect(readSession().session?.user).toEqual(userB);
    } finally { vi.unstubAllGlobals(); }
  });

  it("migrates a legacy session without native randomUUID", async () => {
    localStorage.setItem("my-ecommerce:auth-store", JSON.stringify({ state: { accessToken: "access-a", refreshToken: "refresh-a", user: userA } }));
    const getRandomValues = crypto.getRandomValues.bind(crypto);
    vi.stubGlobal("crypto", { getRandomValues });
    try {
      await useAuthStore.getState().hydrate();
      expect(readSession().session).toMatchObject({ accessToken: "access-a", user: userA });
      expect(localStorage.getItem("my-ecommerce:auth-store")).toBeNull();
    } finally { vi.unstubAllGlobals(); }
  });

  it("does not preserve the preceding account's refresh token when it is absent", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    await useAuthStore.getState().setAuth("access-b", userB);
    expect(useAuthStore.getState().refreshToken).toBeNull();
    expect(readSession().session?.refreshToken).toBeNull();
  });

  it("migrates matching legacy records once and removes all legacy keys", async () => {
    const old = { accessToken: "access-a", refreshToken: "refresh-a", user: userA };
    localStorage.setItem("my-ecommerce:auth-store", JSON.stringify({ state: old, version: 0 }));
    localStorage.setItem("my-ecommerce:access-token", old.accessToken);
    localStorage.setItem("my-ecommerce:refresh-token", old.refreshToken);
    localStorage.setItem("my-ecommerce:auth-user", JSON.stringify(userA));
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState().user).toEqual(userA);
    expect(localStorage.length).toBe(1);
    expect(localStorage.key(0)).toBe(SESSION_STORAGE_KEY);
  });

  it("requires a new login instead of combining conflicting legacy token copies", async () => {
    localStorage.setItem("my-ecommerce:auth-store", JSON.stringify({ state: { accessToken: "stale", refreshToken: "stale-refresh", user: userA } }));
    localStorage.setItem("my-ecommerce:access-token", "rotated");
    localStorage.setItem("my-ecommerce:refresh-token", "rotated-refresh");
    localStorage.setItem("my-ecommerce:auth-user", JSON.stringify(userA));
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it.each(["not-json", JSON.stringify({ version: 1, id: "partial", accessToken: "a" })])("does not restore malformed/partial persisted state (%s)", async (raw) => {
    localStorage.setItem(SESSION_STORAGE_KEY, raw);
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: null, isHydrated: true });
  });

  it("keeps a usable memory-only login when storage writes are denied", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test storage denied"); });
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    expect(useAuthStore.getState()).toMatchObject({ accessToken: "access-a", user: userA, isPersistent: false });
  });

  it("profile updates keep a memory-only session logged in without touching another tab", async () => {
    const denied = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test quota"); });
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const id = useAuthStore.getState().sessionId!;
    denied.mockRestore();
    writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    await useAuthStore.getState().updateUser(id, { fullName: "Memory A" });
    expect(useAuthStore.getState()).toMatchObject({ user: { id: userA.id, fullName: "Memory A" }, accessToken: "access-a" });
    expect(readSession().session?.user).toEqual(userB);
  });

  it("logout of a memory-only session cannot delete or revoke another tab's persisted login", async () => {
    const denied = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test quota"); });
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    denied.mockRestore();
    writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    const result = await useAuthStore.getState().clearAuth();
    expect(result).toEqual({ cleared: true, refreshToken: "refresh-a" });
    expect(useAuthStore.getState().user).toBeNull();
    expect(readSession().session?.refreshToken).toBe("refresh-b");
  });

  it.each(["phoneNumber", "avatarUrl"])("rejects malformed optional user field %s at the storage boundary", async (field) => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      version: 1, id: "malformed-user", accessToken: "a", refreshToken: "r", user: { ...userA, [field]: {} },
    }));
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState().user).toBeNull();
    await expect(useAuthStore.getState().setAuth("a", { ...userA, [field]: {} }, "r")).rejects.toThrow("Phản hồi đăng nhập không hợp lệ");
  });

  it("an automatic revocation cannot cancel a newer explicit login waiting for its lock", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const old = useAuthStore.getState().sessionId!;
    const login = useAuthStore.getState().setAuth("access-b", userB, "refresh-b");
    expect((await useAuthStore.getState().clearAuth(old)).cleared).toBe(false);
    await login;
    expect(useAuthStore.getState().user).toEqual(userB);
  });

  it("a late login from memory-only state cannot overwrite a newer persisted tab login", async () => {
    const denied = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Test quota"); });
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const attempt = useAuthStore.getState().beginLogin();
    denied.mockRestore();
    writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    // No storage event is delivered before the old login response arrives.
    await expect(useAuthStore.getState().setAuth("late-a", userA, "late-r", attempt)).rejects.toThrow("Phiên đăng nhập đã thay đổi");
    expect(readSession().session?.id).toBe("tab-b");
    expect(useAuthStore.getState().user).toEqual(userB);
  });

  it("does not overwrite unknown persisted data when reads are denied but writes are allowed", async () => {
    writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    const denied = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Test read denied"); });
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    expect(useAuthStore.getState()).toMatchObject({ user: userA, isPersistent: false });
    expect(await useAuthStore.getState().clearAuth()).toEqual({ cleared: true, refreshToken: "refresh-a" });
    denied.mockRestore();
    expect(readSession().session?.id).toBe("tab-b");
  });

  it("a storage read outage degrades an active login to memory-only rather than clearing it", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Test read denied"); });
    useAuthStore.getState().syncFromStorage();
    expect(useAuthStore.getState()).toMatchObject({ user: userA, accessToken: "access-a", isPersistent: false });
  });

  it("adopts the current stored session and logout from another tab", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    writeSession({ version: 1, id: "other-tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    useAuthStore.getState().syncFromStorage();
    expect(useAuthStore.getState()).toMatchObject({ sessionId: "other-tab-b", user: userB });
    writeSession(null);
    useAuthStore.getState().syncFromStorage();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("an old revocation cannot remove a newer account", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const old = useAuthStore.getState().sessionId!;
    await useAuthStore.getState().setAuth("access-b", userB, "refresh-b");
    expect((await useAuthStore.getState().clearAuth(old)).cleared).toBe(false);
    expect(useAuthStore.getState().user).toEqual(userB);
  });

  it("an old logout adopts rather than overwrites a newer persisted tab login", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    writeSession({ version: 1, id: "tab-b", accessToken: "access-b", refreshToken: "refresh-b", user: userB });
    const result = await useAuthStore.getState().clearAuth();
    expect(result.cleared).toBe(false);
    expect(useAuthStore.getState().user).toEqual(userB);
  });

  it("profile updates preserve tokens rotated by another tab and persist the new name", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    const session = readSession().session!;
    writeSession({ ...session, accessToken: "new-access", refreshToken: "new-refresh" });
    await useAuthStore.getState().updateUser(session.id, { fullName: "New name", phoneNumber: undefined });
    expect(readSession().session).toMatchObject({ accessToken: "new-access", refreshToken: "new-refresh", user: { fullName: "New name" } });
    expect(useAuthStore.getState().accessToken).toBe("new-access");
  });
});
