"use client";

import { useEffect, useRef } from "react";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";

const focusableSelector =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export default function AuthModal() {
  const { isOpen, closeModal, view, setView, returnFocus } =
    useAuthModalStore();
  const overlay = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen || !dialog.current || !overlay.current) return;
    const previousFocus = returnFocus;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const hidden: {
      element: HTMLElement;
      inert: boolean;
      aria: string | null;
    }[] = [];
    let node: HTMLElement = overlay.current;
    while (node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (
          sibling !== node &&
          sibling instanceof HTMLElement &&
          !["SCRIPT", "STYLE", "LINK"].includes(sibling.tagName)
        ) {
          hidden.push({
            element: sibling,
            inert: sibling.inert,
            aria: sibling.getAttribute("aria-hidden"),
          });
          sibling.inert = true;
          sibling.setAttribute("aria-hidden", "true");
        }
      }
      if (node.parentElement === document.body) break;
      node = node.parentElement;
    }
    const focusFirst = () =>
      (
        dialog.current?.querySelector<HTMLElement>("input:not([disabled])") ??
        dialog.current
      )?.focus();
    focusFirst();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;
      const items = Array.from(
        dialog.current.querySelectorAll<HTMLElement>(focusableSelector),
      );
      const first = items[0],
        last = items.at(-1);
      if (!first) {
        event.preventDefault();
        dialog.current.focus();
        return;
      }
      if (!dialog.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialog.current)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const focusin = (event: FocusEvent) => {
      if (
        event.target instanceof Node &&
        !dialog.current?.contains(event.target)
      )
        focusFirst();
    };
    document.addEventListener("keydown", keydown);
    document.addEventListener("focusin", focusin);
    return () => {
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("focusin", focusin);
      document.body.style.overflow = overflow;
      for (const item of hidden) {
        item.element.inert = item.inert;
        if (item.aria === null) item.element.removeAttribute("aria-hidden");
        else item.element.setAttribute("aria-hidden", item.aria);
      }
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isOpen, closeModal, returnFocus]);
  useEffect(() => {
    if (isOpen)
      (
        dialog.current?.querySelector<HTMLElement>("input:not([disabled])") ??
        dialog.current
      )?.focus();
  }, [isOpen, view]);

  if (!isOpen) return null;
  const title =
    view === "login"
      ? "Chào mừng bạn quay lại!"
      : view === "register"
        ? "Tạo tài khoản mới"
        : "Khôi phục mật khẩu";
  return (
    <div
      ref={overlay}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        tabIndex={-1}
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-card bg-surface p-6 shadow-xl sm:p-8"
      >
        <button
          type="button"
          aria-label="Đóng hộp thoại"
          onClick={closeModal}
          className="absolute top-3 right-3 text-ink-muted hover:text-ink text-xl cursor-pointer p-1"
        >
          ✕
        </button>
        <h2
          id="auth-modal-title"
          className="text-2xl font-bold text-center mb-6 pr-4"
        >
          {title}
        </h2>
        {view === "login" && (
          <LoginForm
            onSuccess={closeModal}
            onSwitchToRegister={() => setView("register")}
          />
        )}
        {view === "register" && (
          <RegisterForm
            onSuccess={closeModal}
            onSwitchToLogin={() => setView("login")}
          />
        )}
        {view === "forgot-password" && (
          <ForgotPasswordForm onBackToLogin={() => setView("login")} />
        )}
      </div>
    </div>
  );
}
