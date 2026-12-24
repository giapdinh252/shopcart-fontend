import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import SessionProvider from "@/components/common/SessionProvider";
import ProfileView from "@/components/features/profile/ProfileView";
import api from "@/lib/axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { deferred, reply, resetAuth, userA } from "./helpers";

it("announces a profile retry and clears the previous error after removing an address", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  const retry = deferred<void>();
  let failRead = true;
  let deletes = 0;
  api.defaults.adapter = async config => {
    if (config.method === "delete") {
      deletes++;
      return reply(config, {}, deletes === 1 ? 500 : 200);
    }
    if (failRead) return reply(config, {}, 500);
    await retry.promise;
    return reply(config, { data: { addresses: deletes === 2 ? [] : [{ id: "sample", receiverName: "Người nhận" }] } });
  };
  render(<SessionProvider><ProfileView /></SessionProvider>);
  const retryButton = await screen.findByRole("button", { name: "Thử lại" });
  expect(screen.getByRole("alert").contains(retryButton)).toBe(false);
  failRead = false;
  fireEvent.click(retryButton);
  await screen.findByText("Đang thử lại...");
  expect(retryButton.matches(":disabled")).toBe(true);
  await act(async () => retry.resolve());
  fireEvent.click(await screen.findByRole("button", { name: "Xóa" }));
  await screen.findByText("Xóa địa chỉ thất bại.");
  fireEvent.click(screen.getByRole("button", { name: "Xóa" }));
  await screen.findByText("Đã xóa địa chỉ.");
  expect(screen.queryByRole("alert")).toBeNull();
});

it("distinguishes loading from empty addresses and saves a validated address once", async () => {
  await resetAuth();
  await useAuthStore.getState().setAuth("access-a", userA, "refresh-a");
  const load = deferred<void>();
  const save = deferred<void>();
  const writes: unknown[] = [];
  api.defaults.adapter = async config => {
    if (config.method === "post") {
      writes.push(JSON.parse(config.data));
      await save.promise;
    } else {
      await load.promise;
    }
    return reply(config, { data: { addresses: [] } });
  };
  render(<SessionProvider><ProfileView /></SessionProvider>);
  await screen.findByText("Đang tải hồ sơ...");
  expect(screen.queryByText("Chưa có địa chỉ nào.")).toBeNull();
  await act(async () => load.resolve());
  await screen.findByText("Chưa có địa chỉ nào.");
  const add = screen.getByRole("button", { name: "Thêm địa chỉ" });
  fireEvent.click(add);
  const receiver = screen.getByLabelText("Họ tên người nhận*");
  expect(receiver.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(receiver.getAttribute("aria-describedby")!)?.textContent).toMatch(/Vui lòng nhập/);
  const labels = ["Họ tên người nhận*", "Số điện thoại*", "Tỉnh / Thành phố*", "Quận / Huyện*", "Phường / Xã*", "Địa chỉ chi tiết*"];
  for (const label of labels) fireEvent.change(screen.getByLabelText(label), { target: { value: label } });
  act(() => { add.click(); add.click(); });
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(receiver.matches(":disabled")).toBe(true);
  await act(async () => save.resolve());
  await screen.findByText("Thêm địa chỉ thành công.");
  expect((receiver as HTMLInputElement).value).toBe("");
  expect(receiver.hasAttribute("aria-invalid")).toBe(false);
});
