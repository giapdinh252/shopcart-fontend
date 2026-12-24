"use client";

import { useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";

const openDialogs: HTMLDialogElement[] = [];
let originalOverflow = "";

type DialogName = { label: string; labelledBy?: never } | { labelledBy: string; label?: never };

function tabStops(dialog: HTMLElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(
    'button, input:not([type="hidden"]), select, textarea, a[href], [tabindex]',
  )).filter(el => {
    if (el.tabIndex < 0 || el.matches(":disabled") || el.closest("[hidden], [inert]")) return false;
    if (getComputedStyle(el).visibility !== "visible") return false;
    for (let node: HTMLElement | null = el; node && node !== dialog; node = node.parentElement) {
      if (getComputedStyle(node).display === "none") return false;
    }
    return true;
  });
}

export function Dialog({ children, label, labelledBy, onClose, returnFocus, focusKey, overlayClass, panelClass }: {
  children: ReactNode;
  onClose: () => void;
  returnFocus?: HTMLElement | null;
  focusKey?: string;
  overlayClass: string;
  panelClass: string;
} & DialogName) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useEffectEvent(onClose);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = returnFocus ?? document.activeElement;
    if (!openDialogs.length) originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    openDialogs.push(dialog);
    dialog.showModal();

    function keydown(event: KeyboardEvent) {
      if (openDialogs.at(-1) !== dialog || event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab") {
        const items = tabStops(dialog);
        const first = items[0];
        const last = items.at(-1);
        if (!items.some(item => item === document.activeElement) ||
          (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
          event.preventDefault();
          ((event.shiftKey ? last : first) ?? dialog).focus();
        }
      }
    }
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      const wasTop = openDialogs.at(-1) === dialog;
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      dialog.close();
      if (!openDialogs.length) document.body.style.overflow = originalOverflow;
      if (wasTop && opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [returnFocus]);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const items = tabStops(dialog);
    (items.find(el => el.matches("input")) ?? items[0] ?? dialog).focus();
  }, [focusKey]);

  return (
    <dialog ref={ref} aria-modal="true" aria-label={label} aria-labelledby={labelledBy}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.currentTarget === event.target) onClose(); }}
      className={`fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent text-ink open:flex backdrop:bg-black/50 ${overlayClass}`}>
      <div className={panelClass}>{children}</div>
    </dialog>
  );
}
