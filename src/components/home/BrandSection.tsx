import Image from "next/image";
import Link from "next/link";
import brandLogo1 from "../../../image/brands/br-1.png";
import brandLogo2 from "../../../image/brands/br-2.png";
import brandLogo3 from "../../../image/brands/br-3.png";
import brandLogo4 from "../../../image/brands/br-4.png";
import brandLogo5 from "../../../image/brands/br-5.png";

// interface BrandItem {
//   id: string;
//   name: string;
//   slug: string;
//   logo: string;
//   deliveryTime: string;
// }

const BRANDS = [
  {
    id: "1",
    name: "Staples",
    slug: "staples",
    logo: brandLogo1,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "2",
    name: "Sprouts",
    slug: "sprouts",
    logo: brandLogo2,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "3",
    name: "Grocery outlet",
    slug: "grocery-outlet",
    logo: brandLogo3,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "4",
    name: "Mollie stones",
    slug: "mollie-stones",
    logo: brandLogo4,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "5",
    name: "Sports Basement",
    slug: "sports-basement",
    logo: brandLogo5,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "6",
    name: "Container Store",
    slug: "container-store",
    logo: brandLogo2,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "7",
    name: "Target",
    slug: "target",
    logo: brandLogo1,
    deliveryTime: "Delivery with in 24 hours",
  },
  {
    id: "8",
    name: "Bevmo!",
    slug: "bevmo",
    logo: brandLogo5,
    deliveryTime: "Delivery with in 24 hours",
  },
];

export function BrandSection() {
  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-8">
          Choose By Brand
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BRANDS.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6F7F8] hover:bg-gray-100 transition-colors"
            >
              {/* Logo tròn */}
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 bg-white border border-gray-100 flex items-center justify-center">
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-contain p-1"
                />
              </div>

              {/* Tên thương hiệu và thông tin giao hàng */}
              <div className="flex flex-col">
                <span className="font-bold text-gray-900 text-sm md:text-base leading-snug">
                  {brand.name}
                </span>
                <span className="text-xs text-gray-500 font-medium">
                  {brand.deliveryTime}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
