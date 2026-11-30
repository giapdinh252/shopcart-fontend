import Image from "next/image";
import type { ImageProps } from "next/image";
import Link from "next/link";
import serviceImg1 from "../../../image/service/blog-1.jpg";
interface DiscountBanner {
  id: string;
  saveAmount: number;
  description: string;
  image: ImageProps["src"];
  bgColor: string;
  textColor: string;
  link: string;
}

const DISCOUNT_BANNERS: DiscountBanner[] = [
  {
    id: "1",
    saveAmount: 100,
    description: "Explore Our Furniture & Home Furnishing Range",
    image: serviceImg1,
    bgColor: "bg-[#FBF6DE]",
    textColor: "text-[#D09B1A]",
    link: "/categories/furniture",
  },
  {
    id: "2",
    saveAmount: 29,
    description: "Enjoy Discount all types of Books & Gadgets item",
    image: serviceImg1,
    bgColor: "bg-[#FCE8E7]",
    textColor: "text-[#B42D2A]",
    link: "/categories/books",
  },
  {
    id: "3",
    saveAmount: 67,
    description: "Explore Our all types Dresses for Men",
    image: serviceImg1,
    bgColor: "bg-[#F8EFE7]",
    textColor: "text-[#B7764A]",
    link: "/categories/fashion",
  },
  {
    id: "4",
    saveAmount: 59,
    description: "Enjoy Discount all types of Educational accessories",
    image: serviceImg1,
    bgColor: "bg-[#E1F7EF]",
    textColor: "text-[#1F7E66]",
    link: "/categories/education",
  },
];

export function DiscountBannerSection() {
  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-8">
          Get Up To 70% Off
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DISCOUNT_BANNERS.map((banner) => (
            <Link
              key={banner.id}
              href={banner.link}
              className={`group flex flex-col justify-between rounded-2xl overflow-hidden ${banner.bgColor} transition-transform hover:-translate-y-1 shadow-xs hover:shadow-md`}
            >
              <div className="p-6 space-y-2">
                <span className="block text-sm font-bold text-gray-800">
                  Save
                </span>
                <div
                  className={`text-4xl md:text-5xl font-black tracking-tight ${banner.textColor}`}
                >
                  <span className="text-2xl md:text-3xl font-bold align-top mr-0.5">
                    $
                  </span>
                  {banner.saveAmount}
                </div>
                <p className="text-xs text-gray-600 font-medium leading-relaxed pt-2">
                  {banner.description}
                </p>
              </div>

              <div className="relative w-full aspect-4/3 overflow-hidden">
                <Image
                  src={banner.image}
                  alt={banner.description}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
