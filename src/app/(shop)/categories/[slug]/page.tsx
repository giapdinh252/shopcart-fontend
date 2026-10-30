import { CategoryBanner } from "@/components/category/CategoryBanner";
import { CategoryFilterBar } from "@/components/category/CategoryFilterBar";
import {
  ProductCard,
  ProductItem,
} from "@/components/features/product/ProductCard";

interface CategoryProduct extends ProductItem {
  description?: string;
}

const CATEGORY_PRODUCTS: CategoryProduct[] = [
  {
    id: "hp-1",
    name: "Wireless Earbuds, IPX8",
    price: 89.0,
    image: "/image/products/earbuds-ipx8.png",
    description: "Organic Cotton, fairtrade certified",
    rating: 5,
    reviewsCount: 121,
  },
  {
    id: "hp-2",
    name: "AirPods Max",
    price: 559.0,
    image: "/image/products/airpods-max-pink.png",
    description: "A perfect balance of high-fidelity audio",
    rating: 5,
    reviewsCount: 121,
  },
  {
    id: "hp-3",
    name: "Bose BT Earphones",
    price: 289.0,
    image: "/image/products/bose-bt.png",
    description: "Table with air purifier, stained venner/black",
    rating: 5,
    reviewsCount: 121,
  },
  {
    id: "hp-4",
    name: "VIVEFOX Headphones",
    price: 39.0,
    image: "/image/products/vivefox-red.png",
    description: "Wired Stereo Headsets With Mic",
    rating: 5,
    reviewsCount: 121,
  },
];

export default function CategoryDetailPage() {
  return (
    <div className="w-full bg-white py-6 md:py-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        <CategoryBanner
          title="Grab Upto 50% Off On Selected Headphone"
          buttonText="Buy Now"
          buttonLink="#products"
          imageSrc="/image/banner/category-headphone.png"
        />

        <CategoryFilterBar />

        <section id="products" className="space-y-6 pt-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
            Headphones For You!
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CATEGORY_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
