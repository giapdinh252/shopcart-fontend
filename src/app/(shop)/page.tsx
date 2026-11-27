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

export default function HomePage() {
  const { data, isLoading } = useGetBestDealsQuery({ limit: 10 });
  console.log("Best Deals Data:", data);
  return (
    <div className="space-y-4">
      <HeroBanner />

      <CategorySection />

      {isLoading ? (
        <ProductCarouselSkeleton title="Todays Best Deals For You!" />
      ) : (
        <ProductCarouselSection
          title="Todays Best Deals For You!"
          products={data?.data || []}
        />
      )}

      <BrandSection />

      <DiscountBannerSection />

      <ProductCarouselSection
        title="Weekly Popular Products"
        products={data?.data || []}
      />

      <CashbackBanner />
      <BestDealsFilterSection />

      <FlatCashbackBanner />

      {/* <ProductCarouselSection
        title=" Most Selling Products"
        products={WEEKLY_PRODUCTS}
      /> */}

      <ServicesSection />
    </div>
  );
}
