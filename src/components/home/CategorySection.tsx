import Image from "next/image";
import Link from "next/link";
import categoryImg1 from "../../../image/categories/earphone.png";
import categoryImg2 from "../../../image/categories/gaming.png";
import categoryImg3 from "../../../image/categories/macbook.png";
import categoryImg4 from "../../../image/categories/watch.png";
import categoryImg5 from "../../../image/categories/speaker.png";
import categoryImg6 from "../../../image/categories/vr.png";
const CATEGORIES = [
  {
    id: "1",
    name: "Furniture",
    slug: "furniture",
    image: categoryImg1,
    bgColor: "bg-[#50968A]",
  },
  {
    id: "2",
    name: "Hand Bag",
    slug: "hand-bag",
    image: categoryImg2,
    bgColor: "bg-[#F2AE56]",
  },
  {
    id: "3",
    name: "Books",
    slug: "books",
    image: categoryImg3,
    bgColor: "bg-[#A32328]",
  },
  {
    id: "4",
    name: "Tech",
    slug: "tech",
    image: categoryImg4,
    bgColor: "bg-[#18A058]",
  },
  {
    id: "5",
    name: "Sneakers",
    slug: "sneakers",
    image: categoryImg5,
    bgColor: "bg-[#B07B7A]",
  },
  {
    id: "6",
    name: "Travel",
    slug: "travel",
    image: categoryImg6,
    bgColor: "bg-[#EFA850]",
  },
];

export function CategorySection() {
  return (
    <section className="py-12 px-6 md:px-16 max-w-7xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
        Shop Our Top Categories
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className={`group relative overflow-hidden rounded-2xl h-56 flex flex-col justify-between p-4 ${cat.bgColor} transition-transform hover:-translate-y-1.5 shadow-sm hover:shadow-md`}
          >
            {/* Tên category trên đầu */}
            <span className="text-white font-bold text-lg tracking-wide z-10">
              {cat.name}
            </span>

            {/* Ảnh minh hoạ phía dưới */}
            <div className="relative w-full h-32 mt-auto">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain object-bottom group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
