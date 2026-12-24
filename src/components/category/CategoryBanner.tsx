import Image from "next/image";
import Link from "next/link";

interface CategoryBannerProps {
  title?: string;
  buttonText?: string;
  buttonLink?: string;
  imageSrc?: string;
}

export function CategoryBanner({
  title = "Khám phá sản phẩm theo danh mục",
  buttonText = "Xem sản phẩm",
  buttonLink = "#products",
  imageSrc = "/image/banner/category-headphone.png",
}: CategoryBannerProps) {
  return (
    <section className="w-full">
      <div className="relative flex min-h-[220px] w-full items-center justify-between overflow-hidden rounded-card bg-[#FBE9DD] px-5 py-6 sm:px-8 md:min-h-[280px] md:rounded-panel md:px-12">
        {/* Khối văn bản & CTA */}
        <div className="z-10 max-w-md space-y-5 py-2 md:py-6">
          <h1 className="text-2xl font-extrabold leading-[1.15] tracking-tight text-primary sm:text-3xl md:text-4xl lg:text-5xl">
            {title}
          </h1>

          <div>
            <Link
              href={buttonLink}
              className="inline-block bg-primary text-white hover:bg-primary-hover text-xs sm:text-sm font-bold px-7 py-3 rounded-pill transition-all active:scale-95 shadow-sm"
            >
              {buttonText}
            </Link>
          </div>
        </div>

        {/* Khối ảnh minh họa góc phải */}
        <div className="relative hidden h-[200px] w-[180px] shrink-0 sm:block sm:h-[260px] sm:w-[260px] md:h-[280px] md:w-[340px] lg:w-[400px]">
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
