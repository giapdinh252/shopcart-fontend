import Image from "next/image";
import Link from "next/link";

interface CategoryBannerProps {
  title?: string;
  buttonText?: string;
  buttonLink?: string;
  imageSrc?: string;
}

export function CategoryBanner({
  title = "Grab Upto 50% Off On Selected Headphone",
  buttonText = "Buy Now",
  buttonLink = "#products",
  imageSrc = "/image/banner/category-headphone.png",
}: CategoryBannerProps) {
  return (
    <section className="w-full">
      <div className="relative w-full rounded-2xl md:rounded-3xl bg-[#FBE9DD] overflow-hidden min-h-[220px] md:min-h-[280px] flex items-center justify-between px-6 sm:px-12 md:px-16">
        {/* Khối văn bản & CTA */}
        <div className="z-10 max-w-md py-6 space-y-5">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#003d29] tracking-tight leading-[1.15]">
            {title}
          </h1>

          <div>
            <Link
              href={buttonLink}
              className="inline-block bg-[#003d29] text-white hover:bg-[#002a1c] text-xs sm:text-sm font-bold px-7 py-3 rounded-full transition-all active:scale-95 shadow-sm"
            >
              {buttonText}
            </Link>
          </div>
        </div>

        {/* Khối ảnh minh họa góc phải */}
        <div className="relative w-[180px] sm:w-[260px] md:w-[340px] lg:w-[400px] h-[200px] sm:h-[260px] md:h-[280px] shrink-0">
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority
            className="object-contain object-right-bottom"
          />
        </div>
      </div>
    </section>
  );
}
