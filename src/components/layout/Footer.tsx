import Link from "next/link";
import { Briefcase, Gift, HelpCircle } from "lucide-react";

const departments = [
  "Fashion",
  "Education Product",
  "Frozen Food",
  "Beverages",
  "Organic Grocery",
  "Office Supplies",
  "Beauty Products",
  "Books",
  "Electronics & Gadget",
  "Travel Accesories",
  "Fitness",
  "Sneakers",
  "Toys",
  "Furniture",
];

const aboutUs = [
  "About shopcart",
  "Careers",
  "News & Blog",
  "Help",
  "Press Center",
  "Shop by location",
  "Shopcart brands",
  "Affiliate & Partners",
  "Ideas & Guides",
];

const services = [
  "Gift Card",
  "Mobile App",
  "Shipping & Delivery",
  "Order Pickup",
  "Account Signup",
];

const help = [
  "Shopcart Help",
  "Returns",
  "track orders",
  "contact us",
  "feedback",
  "Security &Fraud",
];

const paymentMethods = [
  { name: "Stripe", logo: "stripe" },
  { name: "VISA", logo: "VISA" },
  { name: "Mastercard", logo: "🔴🟠" },
  { name: "Amazon", logo: "amazon" },
  { name: "Klarna.", logo: "Klarna." },
  { name: "PayPal", logo: "PayPal" },
  { name: "Apple Pay", logo: "Pay" },
  { name: "G Pay", logo: "G Pay" },
];

export function Footer() {
  return (
    <footer className="w-full bg-white  pb-8 text-gray-700">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Phần 1: Nội dung chính của Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 pt-16  border-t border-b border-gray-200">
          <div className="lg:col-span-4 space-y-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#003d29] text-[#CFFF74] flex items-center justify-center font-bold text-sm">
                🛒
              </div>
              <span className="text-2xl font-black tracking-tight text-[#003d29]">
                Shopcart
              </span>
            </Link>

            <p className="text-sm text-gray-500 leading-relaxed max-w-sm">
              Amet minim mollit non deserunt ullamco est sit aliqua dolor do
              amet sint. Velit officia consequat duis enim velit mollit.
            </p>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-900">
                Accepted Payments
              </h4>
              <div className="grid grid-cols-4 gap-2 max-w-[280px]">
                {paymentMethods.map((method, index) => (
                  <div
                    key={index}
                    className="h-10 border border-gray-200 rounded-lg flex items-center justify-center bg-white shadow-2xs hover:border-gray-400 transition"
                  >
                    <span className="text-[11px] font-bold text-gray-800 tracking-tighter">
                      {method.logo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-gray-900">Department</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              {departments.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-[#003d29] transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-gray-900">About us</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              {aboutUs.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-[#003d29] transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-gray-900">Services</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              {services.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-[#003d29] transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-gray-900">Help</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              {help.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-[#003d29] transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-gray-600">
          {/* Nhóm nút tiện ích bên trái */}
          <div className="flex flex-wrap items-center gap-6 text-[#9A2151]">
            <Link
              href="#"
              className="flex items-center gap-2 hover:opacity-80 font-medium"
            >
              <Briefcase className="w-4 h-4" />
              <span>Become Seller</span>
            </Link>
            <Link
              href="#"
              className="flex items-center gap-2 hover:opacity-80 font-medium"
            >
              <Gift className="w-4 h-4" />
              <span>Gift Cards</span>
            </Link>
            <Link
              href="#"
              className="flex items-center gap-2 hover:opacity-80 font-medium"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Help Center</span>
            </Link>
          </div>

          <div className="flex items-center gap-6 font-medium text-gray-700">
            <Link href="#" className="hover:underline">
              Terms of Use
            </Link>
            <Link href="#" className="hover:underline">
              Privacy Policy
            </Link>
          </div>

          <p className="text-gray-500 text-xs md:text-sm">
            All Right reserved by Musemind | 2022
          </p>
        </div>
      </div>
    </footer>
  );
}
