import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginForm from "@/components/features/auth/LoginForm";
import SessionProvider from "@/components/common/SessionProvider";
import api from "@/lib/axios";
import { authTransport } from "@/lib/refresh-session";
import { readSession } from "@/lib/auth-storage";
import { useAuthStore } from "@/stores/useAuthStore";
import { reply, resetAuth, userA } from "./helpers";

const navigation = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));

describe("Login form session behavior", () => {
  beforeEach(async () => {
    await resetAuth();
    navigation.push.mockClear();
    navigation.refresh.mockClear();
  });

  function submit() {
    fireEvent.change(screen.getByPlaceholderText("name@example.com"), { target: { value: "a@example.test" } });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), { target: { value: "test-only-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
  }

  it("wrong credentials show an error without refresh, logout or redirect", async () => {
    await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
    api.defaults.adapter = async (config) => reply(config, { message: "Sai thông tin đăng nhập test" }, 401);
    const refresh = vi.fn();
    authTransport.defaults.adapter = refresh;
    render(<SessionProvider><LoginForm /></SessionProvider>);
    submit();
    await screen.findByText("Sai thông tin đăng nhập test");
    expect(refresh).not.toHaveBeenCalled();
    expect(navigation.push).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toEqual(userA);
  });

  it("successful login persists both tokens before reporting success", async () => {
    api.defaults.adapter = async (config) => reply(config, { data: { accessToken: "access-a", refreshToken: "refresh-a", user: userA } });
    const success = vi.fn(() => {
      expect(readSession().session).toMatchObject({ accessToken: "access-a", refreshToken: "refresh-a", user: userA });
    });
    render(<SessionProvider><LoginForm onSuccess={success} /></SessionProvider>);
    submit();
    await waitFor(() => expect(success).toHaveBeenCalledTimes(1));
    expect(useAuthStore.getState().refreshToken).toBe("refresh-a");
  });
});
