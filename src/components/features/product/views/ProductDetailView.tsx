"use client";

import { buyNowHref } from "@/utils/buy-now";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";

// Import các component con
import { ProductGallery } from "@/components/features/product/components/ProductGallery";
import { ProductInfo } from "@/components/features/product/components/ProductInfo";
import { ProductOrderForm } from "@/components/features/product/components/ProductOrderForm";
import { ProductSpecifications } from "@/components/features/product/components/ProductSpecifications";
import { ProductReviewsSection } from "@/components/features/product/components/ProductReviewsSection";
import { ProductVariantSelector } from "@/components/features/product/components/ProductVariantSelector";
import { useGetDetailProductQuery } from "@/hooks/useProduct";
import {
  buildGalleryImages,
  findMatchingVariant,
  getVariantAttributesConfig,
  getVariantImage,
  normalizeAttributes,
} from "@/utils/productHelper";

export default function ProductDetailView() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug || params?.productSlug || "airpods-max") as string;

  const { data, isLoading } = useGetDetailProductQuery(slug);
  const { add } = useCart();

  const isAuthenticated = useAuthStore((s) => !!s.accessToken && !!s.user);
  const openAuthModal = useAuthModalStore((s) => s.openModal);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const product = data?.data;
  const variants = useMemo(() => product?.variants || [], [product?.variants]);

  // Chọn lẻ từng thuộc tính: { color: "Đen", storage: "256GB", ram: "12GB" }
  // null = chưa init, {} = user đã xoá chọn
  const [selectedAttrs, setSelectedAttrs] = useState<Record<
    string,
    string
  > | null>(null);
  const [userSelectedImage, setUserSelectedImage] = useState<string | null>(
    null,
  );

  const attributeConfigs = useMemo(
    () => getVariantAttributesConfig(variants, product?.category?.slug),
    [variants, product?.category?.slug],
  );

  // Mặc định chọn variant đầu tiên còn hàng (derived, không setState trong effect)
  const defaultAttrs = useMemo(() => {
    if (variants.length === 0) return {};
    const firstInStock =
      variants.find((v) => (v.stock ?? 0) > 0) || variants[0];
    return normalizeAttributes(firstInStock?.variantAttributes || {});
  }, [variants]);

  const effectiveSelected = selectedAttrs ?? defaultAttrs;

  const matchedVariant = useMemo(
    () => findMatchingVariant(variants, effectiveSelected),
    [variants, effectiveSelected],
  );

  const handleSelectAttr = (key: string, value: string) => {
    setSelectedAttrs((prev) => {
      const base = prev ?? defaultAttrs;
      return { ...base, [key]: value };
    });
    // Reset ảnh manual khi đổi thuộc tính để ưu tiên ảnh variant mới
    setUserSelectedImage(null);
  };

  const clearSelection = () => {
    setSelectedAttrs({});
    setUserSelectedImage(null);
  };

  if (isLoading)
    return (
      <div className="p-10 text-center">Đang tải thông tin sản phẩm...</div>
    );

  const matchedImage = getVariantImage(matchedVariant, undefined);
  const galleryImages = buildGalleryImages(
    product?.images || [],
    product?.thumbnail || "",
    matchedImage || undefined,
  );

  // Ưu tiên: ảnh user bấm > ảnh variant khớp > thumbnail
  const activeImage =
    userSelectedImage || matchedImage || product?.thumbnail || "";

  // Giá / kho linh hoạt theo variant khớp
  const currentPrice = Number(matchedVariant?.price || product?.basePrice || 0);
  const currentOriginalPrice = Number(matchedVariant?.originalPrice || 0);
  const currentStock = matchedVariant?.stock ?? variants?.[0]?.stock ?? 0;
  const currentSku = matchedVariant?.sku || "";

  const discountPercent =
    currentOriginalPrice > currentPrice
      ? Math.round(
          ((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100,
        )
      : 0;

  return (
    <div className="w-full bg-white py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Breadcrumbs */}
        <nav className="text-xs text-gray-500 font-medium mb-8 flex items-center flex-wrap gap-2">
          <Link href="/" className="hover:text-gray-800 transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product?.category?.slug || ""}`}
            className="hover:text-gray-800 transition-colors"
          >
            {product?.category?.name || "Danh mục"}
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-bold">
            {product?.name || slug}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Cột hiển thị hình ảnh sản phẩm */}
          <div className="lg:col-span-6">
            <ProductGallery
              activeImage={activeImage}
              thumbnails={galleryImages}
              productName={product?.name || slug}
              discountPercent={discountPercent}
              outOfStock={currentStock <= 0 && variants.length > 0}
              onSelectImage={(img) => setUserSelectedImage(img as string)}
            />
          </div>

          {/* Cột thông tin và đặt hàng */}
          <div className="lg:col-span-6 space-y-6">
            <ProductInfo
              name={product?.name || "Đang cập nhật..."}
              description={product?.description || ""}
              rating={Number(product?.ratingAvg) || 0}
              reviewsCount={product?.reviewCount || 0}
              price={currentPrice}
              originalPrice={currentOriginalPrice || undefined}
              brandName={product?.brand?.name}
              sku={currentSku}
              stock={currentStock}
              selectedSummary={Object.values(effectiveSelected)
                .filter(Boolean)
                .join(" / ")}
            />

            {variants.length > 0 ? (
              <div className="space-y-4">
                <ProductVariantSelector
                  variants={variants}
                  configs={attributeConfigs}
                  selected={effectiveSelected}
                  onSelect={handleSelectAttr}
                />
                {!matchedVariant &&
                  Object.keys(effectiveSelected).length > 0 && (
                    <p className="text-xs text-red-600 font-medium">
                      Tổ hợp đã chọn hiện không có hàng.{" "}
                      <button
                        type="button"
                        onClick={clearSelection}
                        className="underline hover:text-red-800"
                      >
                        Xóa lựa chọn
                      </button>
                    </p>
                  )}
              </div>
            ) : null}

            <ProductOrderForm
              key={matchedVariant?.id || "no-variant"}
              stockCount={currentStock}
              selectedVariant={matchedVariant}
              isBusy={isAddingToCart}
              isBuyingNow={isBuyingNow}
              error={cartError}
              onAddToCart={async (qty) => {
                if (isAddingToCart) return;
                setCartError(null);
                if (!isAuthenticated) {
                  openAuthModal("login");
                  return;
                }
                if (!matchedVariant?.id) {
                  setCartError("Vui lòng chọn phiên bản còn hàng.");
                  return;
                }
                try {
                  setIsAddingToCart(true);
                  await add(matchedVariant.id, qty);
                } catch (e: unknown) {
                  const msg =
                    (e as { response?: { data?: { message?: string } } })
                      ?.response?.data?.message ?? "Thêm vào giỏ thất bại.";
                  setCartError(msg);
                } finally {
                  setIsAddingToCart(false);
                }
              }}
              onBuyNow={async (qty) => {
                if (isBuyingNow) return;
                setCartError(null);
                if (!isAuthenticated) {
                  openAuthModal("login");
                  return;
                }
                if (!matchedVariant?.id) {
                  setCartError("Vui lòng chọn phiên bản còn hàng.");
                  return;
                }
                try {
                  setIsBuyingNow(true);

                  router.push(
                    buyNowHref({ variantId: matchedVariant.id, quantity: qty }),
                  );
                } catch (e: unknown) {
                  const msg =
                    (e as { response?: { data?: { message?: string } } })
                      ?.response?.data?.message ?? "Mua ngay thất bại.";
                  setCartError(msg);
                } finally {
                  setIsBuyingNow(false);
                }
              }}
            />
          </div>
        </div>

        <ProductSpecifications
          title={
            product?.name ? `Thông số kỹ thuật ${product.name}` : undefined
          }
          attributes={product?.attributes}
          categoryName={product?.category?.name}
        />
        <ProductReviewsSection />
      </div>
    </div>
  );
}
