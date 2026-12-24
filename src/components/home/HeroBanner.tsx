import Image from "next/image";
import Link from "next/link";
import mainHeroImg from "../../../image/banner/main_Hero2.jpg";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-primary-soft min-h-[460px] md:min-h-[520px] flex items-center px-6 md:px-16 py-12">
      <div className="absolute inset-0 z-0">
        <Image
          src={mainHeroImg}
          alt="Shopcart Department Products"
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-right md:object-center"
        />

        <div className="absolute inset-0 bg-white/30 md:bg-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <div className="max-w-xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-extrabold text-primary leading-[1.1] tracking-tight">
            Shopping And <br /> Department Store.
          </h1>
          <p className="text-ink-secondary text-sm md:text-base max-w-md leading-relaxed font-medium">
            Shopping is a bit of a relaxing hobby for me, which is sometimes
            troubling for the bank balance.
          </p>
          <div>
            <Link
              href="/products"
              className="inline-block bg-primary text-white font-semibold text-sm px-8 py-3.5 rounded-pill hover:bg-primary-hover transition-transform active:scale-95 shadow-md"
            >
              Learn More
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
