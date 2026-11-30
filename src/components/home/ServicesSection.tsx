import Image from "next/image";
import type { ImageProps } from "next/image";
import Link from "next/link";
import serviceImg1 from "../../../image/service/blog-1.jpg";
import serviceImg2 from "../../../image/service/blog-2.jpg";
import serviceImg3 from "../../../image/service/blog-3.jpg";
interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image: ImageProps["src"];
  link: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "1",
    title: "Frequently Asked Questions",
    description: "Updates on safe Shopping in our Stores",
    image: serviceImg1,
    link: "/help/faq",
  },
  {
    id: "2",
    title: "Online Payment Process",
    description: "Updates on safe Shopping in our Stores",
    image: serviceImg2,
    link: "/help/payment",
  },
  {
    id: "3",
    title: "Home Delivery Options",
    description: "Updates on safe Shopping in our Stores",
    image: serviceImg3,
    link: "/help/shipping",
  },
];

export function ServicesSection() {
  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-8">
          Services To Help You Shop
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map((service) => (
            <Link
              key={service.id}
              href={service.link}
              className="group flex flex-col justify-between rounded-3xl bg-[#F6F7F8] overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              <div className="p-8 pb-6 space-y-3">
                <h3 className="text-xl md:text-2xl font-black text-gray-900 leading-snug tracking-tight">
                  {service.title}
                </h3>
                <p className="text-xs md:text-sm text-gray-600 leading-relaxed font-normal">
                  {service.description}
                </p>
              </div>

              <div className="relative w-full aspect-[4/3] overflow-hidden">
                <Image
                  src={service.image}
                  alt={service.title}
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
