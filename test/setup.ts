import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom does not implement the dialog top layer. Native modality is checked in Chromium.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
}

export function installLocks() {
  let queue: Promise<unknown> = Promise.resolve();
  const request = vi.fn((_name: string, callback: (lock: Lock) => unknown) => {
    const result = queue.then(() => callback({ name: _name, mode: "exclusive" } as Lock));
    queue = result.catch(() => undefined);
    return result;
  });
  Object.defineProperty(navigator, "locks", { configurable: true, value: { request } });
  return request;
}

beforeEach(() => { localStorage.clear(); installLocks(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
