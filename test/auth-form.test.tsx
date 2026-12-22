import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginForm from "@/components/features/auth/LoginForm";
import RegisterForm from "@/components/features/auth/RegisterForm";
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

  it.each(["login", "register"])("displays API validation messages in %s", async (form) => {
    api.defaults.adapter = async config => reply(config, { message: ["Lỗi A", "Lỗi B"] }, 400);
    render(form === "login" ? <LoginForm /> : <RegisterForm />);
    if (form === "login") submit();
    else {
      fireEvent.change(screen.getByPlaceholderText("name@example.com"), { target: { value: "a@example.test" } });
      fireEvent.click(screen.getByRole("button", { name: "Gửi mã xác thực" }));
    }
    await screen.findByText("Lỗi A, Lỗi B");
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it("uses the login fallback on a network failure", async () => {
    api.defaults.adapter = async () => { throw new Error("Network Error"); };
    render(<LoginForm />);
    submit();
    await screen.findByText("Email hoặc mật khẩu không chính xác.");
  });

  it("keeps internal SWR errors out of the registration form", async () => {
    api.defaults.adapter = async () => { throw new Error("SWRMutation failed"); };
    render(<RegisterForm />);
    fireEvent.change(screen.getByPlaceholderText("name@example.com"), { target: { value: "a@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi mã xác thực" }));
    await screen.findByText("Không gửi được mã xác thực. Vui lòng thử lại.");
  });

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
