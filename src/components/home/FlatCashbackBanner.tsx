import Image from "next/image";
import Link from "next/link";
import cashbackBannerImg from "../../../image/categories/earphone.png";
export function FlatCashbackBanner() {
  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="relative w-full rounded-2xl bg-[#FDECD2] overflow-hidden min-h-[220px] md:min-h-[260px] flex items-center justify-between p-8 md:p-14 lg:p-16">
          <div className="z-10 max-w-md space-y-4 md:space-y-6">
            <div className="space-y-1">
              <h2 className="text-3xl md:text-5xl font-extrabold text-[#003d29] tracking-tight leading-[1.1]">
                Get 5% Cash Back
              </h2>
              <p className="text-sm md:text-base font-semibold text-[#003d29]/80">
                on Shopcart.com
              </p>
            </div>

            <div>
              <Link
                href="/deals"
                className="inline-block bg-[#003d29] text-white hover:bg-[#002a1c] text-xs md:text-sm font-bold px-6 py-3 rounded-full transition-all active:scale-95 shadow-md"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="absolute right-6 md:right-12 lg:right-20 top-1/2 -translate-y-1/2 w-[180px] sm:w-[240px] md:w-[320px] lg:w-[360px] aspect-4/3">
            <Image
              src={cashbackBannerImg}
              alt="Cashback Cards"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority
              className="object-contain transform rotate-[-5deg] hover:rotate-[0deg] transition-transform duration-500"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
