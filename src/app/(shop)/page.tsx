"use client";
import { ProductCarouselSkeleton } from "@/components/features/product/skeletons/ProductCarouselSkeleton";
import { BestDealsFilterSection } from "@/components/home/BestDealsFilterSection";
import { BrandSection } from "@/components/home/BrandSection";
import { CashbackBanner } from "@/components/home/CashbackBanner";
import { CategorySection } from "@/components/home/CategorySection";
import { DiscountBannerSection } from "@/components/home/DiscountBannerSection";
import { FlatCashbackBanner } from "@/components/home/FlatCashbackBanner";
import { HeroBanner } from "@/components/home/HeroBanner";

import { ProductCarouselSection } from "@/components/home/ProductCarouselSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { useGetBestDealsQuery } from "@/hooks/useProduct";
import { useActiveFlashSales } from "@/hooks/useFlashSales";

export default function HomePage() {
  const { data, isLoading } = useGetBestDealsQuery({ limit: 10 });
  const flashProducts = useActiveFlashSales();
  const bestDeals = data?.data || [];

  return (
    <div className="space-y-4">
      <HeroBanner />

      <CategorySection />

      {isLoading ? (
        <ProductCarouselSkeleton title="Todays Best Deals For You!" />
      ) : (
        <ProductCarouselSection
          title="Todays Best Deals For You!"
          products={bestDeals}
        />
      )}

      {flashProducts.length > 0 ? (
        <ProductCarouselSection
          title="Flash Sale đang diễn ra"
          products={flashProducts}
          appearance="flash"
        />
      ) : null}

      <BrandSection />

      <DiscountBannerSection />

      <ProductCarouselSection
        title="Weekly Popular Products"
        products={bestDeals}
      />

      <CashbackBanner />
      <BestDealsFilterSection />

      <FlatCashbackBanner />

      <ServicesSection />
    </div>
  );
}
