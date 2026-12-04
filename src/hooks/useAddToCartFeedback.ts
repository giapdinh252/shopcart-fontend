"use client";

import { useRef, useState } from "react";
import { useCart } from "./useCart";
import { getOrderApiErrorMessage } from "./useOrders";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { flyToCart } from "@/utils/fly-to-cart";

export interface AddToCartInput {
  variantId: string;
  quantity?: number;
  source?: HTMLElement | null;
  image?: string | null;
  name?: string;
}

export type AddToCartResult =
  | { status: "added"; message: string }
  | { status: "auth" }
  | { status: "error"; message: string };

export function useAddToCartFeedback() {
  const { add } = useCart();
  const openAuthModal = useAuthModalStore((state) => state.openModal);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addWithFeedback = async ({
    variantId,
    quantity = 1,
    source,
    image,
    name,
  }: AddToCartInput): Promise<AddToCartResult> => {
    setError(null);
    setMessage(null);
    if (!useAuthStore.getState().accessToken) {
      openAuthModal("login");
      return { status: "auth" };
    }
    setPendingVariantId(variantId);
    try {
      await add(variantId, quantity);
      const text = name ? `Đã thêm ${name} vào giỏ` : "Đã thêm vào giỏ";
      setMessage(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), 2500);
      void flyToCart(source ?? null, image);
      return { status: "added", message: text };
    } catch (caught: unknown) {
      if ((caught as { name?: string })?.name === "SessionChangedError") {
        openAuthModal("login");
        return { status: "auth" };
      }
      const text = getOrderApiErrorMessage(caught, "Không thể thêm vào giỏ.");
      setError(text);
      return { status: "error", message: text };
    } finally {
      setPendingVariantId(null);
    }
  };

  return {
    addWithFeedback,
    pendingVariantId,
    message,
    error,
    clearError: () => setError(null),
  };
}
