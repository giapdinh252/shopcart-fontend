import Image from "next/image";
import Link from "next/link";
import bannerImg from "../../../image/banner/baner3.jpg";

export function CashbackBanner() {
  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Khung chứa Banner có ảnh nền */}
        <div className="relative w-full rounded-3xl overflow-hidden min-h-[420px] md:min-h-[500px] flex items-center justify-end p-6 md:p-12 lg:p-16">
          {/* 1. Ảnh nền nội thất phòng khách */}
          <Image
            src={bannerImg}
            alt="Interior Living Room Cashback Offer"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority
            className="object-cover object-center"
          />

          {/* Lớp phủ nhẹ giúp card nổi bật hơn trên các màn hình nhỏ */}
          <div className="absolute inset-0 bg-black/5 md:hidden" />

          {/* 2. Khối Card xanh đậm nổi bên phải */}
          <div className="relative z-10 w-full max-w-lg bg-[#003d29] text-white p-8 md:p-12 lg:p-14 rounded-2xl md:rounded-3xl shadow-2xl space-y-6">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-[1.15]">
              Get 5% Cash <br /> Back On $200
            </h2>

            <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-sm">
              Shopping is a bit of a relaxing hobby for me, which is sometimes
              troubling for the bank balance.
            </p>

            <div className="pt-2">
              <Link
                href="/deals"
                className="inline-block border border-white/80 text-white hover:bg-white hover:text-[#003d29] text-sm font-semibold px-8 py-3 rounded-full transition-all duration-300 active:scale-95"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
