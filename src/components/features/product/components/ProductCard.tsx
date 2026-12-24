"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ImageOff, Share2, ShoppingCart, Star } from "lucide-react";
import type { IProductItem } from "@/app/models/ProductModel";
import { useAddToCartFeedback } from "@/hooks/useAddToCartFeedback";
import { buyNowHref } from "@/utils/buy-now";
import {
  bookmarkSnapshot,
  subscribeBookmarks,
  toggleBookmark,
} from "@/utils/product-bookmarks";
import { VariantPreviewGroups } from "./VariantPreviewGroups";
import { QuickPurchaseModal } from "./QuickPurchaseModal";

import { formatRating, formatVND } from "@/utils/format";

export function ProductCard({
  product,
  appearance = "light",
}: {
  product: IProductItem;
  appearance?: "light" | "flash";
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [modalIntent, setModalIntent] = useState<"buy" | "cart" | null>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addWithFeedback, pendingVariantId, message, error } =
    useAddToCartFeedback();
  const bookmarkState = useSyncExternalStore(
    subscribeBookmarks,
    bookmarkSnapshot,
    () => "[]",
  );
  const saved = useMemo(() => {
    try {
      const ids: unknown = JSON.parse(bookmarkState);
      return Array.isArray(ids) && ids.includes(product.id);
    } catch {
      return false;
    }
  }, [bookmarkState, product.id]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );

  const flashNotice = (text: string) => {
    setNotice(text);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 2500);
  };

  const hasSummary = product.cardSummary !== undefined;
  const summary = product.cardSummary ?? null;
  const offer = summary?.offer ?? null;
  const outOfStock = hasSummary && summary === null;
  const multiple = (summary?.availableVariantCount ?? 0) > 1;
  const flash =
    !!offer && !!offer.flashSaleItemId && offer.price < offer.regularPrice;
  const image = offer?.image || product.thumbnail;
  const imageOk = image && image !== failedImage;
  const price = offer?.price ?? product.basePrice;
  const showFrom = !!summary?.hasPriceRange;
  const busy = !!offer && pendingVariantId === offer.variantId;
  const detailHref = `/products/${product.slug}`;

  const flashTheme = appearance === "flash";
  const surface = flashTheme
    ? "bg-surface-flash text-white border-white/10"
    : "bg-surface text-ink border-line";
  const muted = flashTheme ? "text-white/60" : "text-ink-muted";
  const primary = flashTheme
    ? "bg-danger-solid hover:bg-danger text-white"
    : "bg-primary hover:bg-primary-hover text-white";
  const secondary = flashTheme
    ? "border-white/30 text-white hover:border-white"
    : "border-line-strong text-ink hover:border-line-control";
  const actionPill = flashTheme
    ? "bg-white/15 text-white hover:bg-white/25"
    : "bg-white/90 text-ink-secondary shadow-sm hover:bg-surface";

  const openBuy = () => {
    if (outOfStock) return;
    if (!offer) {
      router.push(detailHref);
      return;
    }
    if (!multiple) {
      router.push(buyNowHref({ variantId: offer.variantId, quantity: 1 }));
      return;
    }
    setModalIntent("buy");
  };

  const addToCart = async () => {
    if (outOfStock) return;
    if (!offer) {
      router.push(detailHref);
      return;
    }
    if (multiple) {
      setModalIntent("cart");
      return;
    }
    await addWithFeedback({
      variantId: offer.variantId,
      quantity: 1,
      source: mediaRef.current,
      image,
      name: product.name,
    });
  };

  const share = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/products/${product.slug}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: product.name, url });
        flashNotice("Đã chia sẻ sản phẩm");
      } else {
        await navigator.clipboard.writeText(url);
        flashNotice("Đã sao chép liên kết");
      }
    } catch {
      flashNotice("Không chia sẻ được sản phẩm");
    }
  };

  const save = () => {
    const next = toggleBookmark(product.id);
    flashNotice(next ? "Đã lưu sản phẩm" : "Đã bỏ lưu sản phẩm");
  };

  const status = error || notice || message;
  const statusTone = error
    ? flashTheme
      ? "text-danger-on-dark"
      : "text-danger"
    : flashTheme
      ? "text-white/70"
      : "text-success";
  const rating = Number(product.ratingAvg) || 0;

  return (
    <article
      className={`flex h-full w-full flex-col rounded-card border p-3 transition-shadow hover:shadow-md ${surface}`}
    >
      <div
        ref={mediaRef}
        className="relative aspect-square w-full overflow-hidden rounded-card bg-surface"
      >
        {imageOk ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-contain"
            loading="lazy"
            onError={() => setFailedImage(image)}
          />
        ) : (
          <span
            role="img"
            aria-label={`${product.name} chưa có ảnh`}
            className="grid h-full w-full place-items-center"
          >
            <ImageOff className="h-8 w-8 text-line-strong" aria-hidden="true" />
          </span>
        )}

        {flash ? (
          <span className="absolute left-2 top-2 rounded-badge bg-danger-solid px-2 py-1 text-xs font-bold uppercase tracking-wide text-white">
            Flash Sale
          </span>
        ) : null}

        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-pill bg-black/15 p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={share}
            aria-label="Chia sẻ sản phẩm"
            title="Chia sẻ"
            className={`grid h-8 w-8 place-items-center rounded-pill transition-colors ${actionPill}`}
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={save}
            aria-label={saved ? "Bỏ lưu sản phẩm" : "Lưu sản phẩm"}
            title={saved ? "Bỏ lưu" : "Lưu"}
            aria-pressed={saved}
            className={`grid h-8 w-8 place-items-center rounded-pill transition-colors ${actionPill}`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <Link
          href={detailHref}
          className="line-clamp-2 min-h-10 text-sm font-bold leading-snug hover:underline"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <VariantPreviewGroups
            groups={summary?.previewGroups ?? []}
            appearance={appearance}
          />
        </div>

        <div className="mt-1">
          {outOfStock ? (
            <p className={`text-sm font-bold ${muted}`}>Hết hàng</p>
          ) : (
            <>
              <p className={`text-lg font-extrabold ${flash ? "text-danger-on-dark" : ""}`}>
                {showFrom ? "Từ " : ""}
                {formatVND(price)}
              </p>
              {flash && offer ? (
                <p className={`text-xs line-through ${muted}`}>
                  {formatVND(offer.regularPrice)}
                </p>
              ) : null}
            </>
          )}
        </div>

        <div className="mt-1 flex items-center gap-1.5">
          {product.reviewCount > 0 ? (
            <>
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, index) => (
                  <Star
                    key={index}
                    className={`h-3 w-3 ${
                      index < Math.round(rating) ? "fill-current" : "text-line-strong"
                    }`}
                  />
                ))}
              </div>
              <span className={`text-xs ${muted}`}>
                {formatRating(rating)} ({product.reviewCount})
              </span>
            </>
          ) : (
            <span className={`text-xs ${muted}`}>Chưa có đánh giá</span>
          )}
        </div>

        <p
          aria-live="polite"
          className={`mt-1 h-5 truncate text-xs ${statusTone}`}
        >
          {status}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={addToCart}
            disabled={outOfStock || busy}
            aria-label="Thêm vào giỏ"
            title="Thêm vào giỏ"
            className={`grid h-11 w-12 shrink-0 place-items-center rounded-pill border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${secondary}`}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={openBuy}
            disabled={outOfStock}
            className={`h-11 flex-1 rounded-pill text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${primary}`}
          >
            {outOfStock ? "Hết hàng" : "Mua ngay"}
          </button>
        </div>

        {!hasSummary ? (
          <p className={`mt-1 text-xs ${muted}`}>
            Xem chi tiết để chọn phiên bản
          </p>
        ) : null}
      </div>

      {modalIntent ? (
        <QuickPurchaseModal
          product={product}
          intent={modalIntent}
          onClose={() => setModalIntent(null)}
        />
      ) : null}
    </article>
  );
}
