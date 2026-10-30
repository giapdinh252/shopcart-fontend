import { BestDealsFilterSection } from "@/components/home/BestDealsFilterSection";
import { BrandSection } from "@/components/home/BrandSection";
import { CashbackBanner } from "@/components/home/CashbackBanner";
import { CategorySection } from "@/components/home/CategorySection";
import { DiscountBannerSection } from "@/components/home/DiscountBannerSection";
import { FlatCashbackBanner } from "@/components/home/FlatCashbackBanner";
import { HeroBanner } from "@/components/home/HeroBanner";

import { ProductCarouselSection } from "@/components/home/ProductCarouselSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { DEALS_PRODUCTS, WEEKLY_PRODUCTS } from "@/data/homeProducts";

export default function HomePage() {
  return (
    <div className="space-y-4">
      <HeroBanner />

      <CategorySection />

      <ProductCarouselSection
        title="Todays Best Deals For You!"
        products={DEALS_PRODUCTS}
      />

      <BrandSection />

      <DiscountBannerSection />

      <ProductCarouselSection
        title="Weekly Popular Products"
        products={WEEKLY_PRODUCTS}
      />

      <CashbackBanner />
      <BestDealsFilterSection />

      <FlatCashbackBanner />

      <ProductCarouselSection
        title=" Most Selling Products"
        products={WEEKLY_PRODUCTS}
      />

      <ServicesSection />
    </div>
  );
}
