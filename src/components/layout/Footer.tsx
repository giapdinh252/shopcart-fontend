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
    <footer className="w-full bg-surface  pb-8 text-ink-secondary">
      <div className="page-container">
        {/* Phần 1: Nội dung chính của Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 pt-16  border-t border-b border-line">
          <div className="lg:col-span-4 space-y-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-pill bg-primary text-accent flex items-center justify-center font-bold text-sm">
                🛒
              </div>
              <span className="text-2xl font-black tracking-tight text-primary">
                Shopcart
              </span>
            </Link>

            <p className="text-sm text-ink-muted leading-relaxed max-w-sm">
              Amet minim mollit non deserunt ullamco est sit aliqua dolor do
              amet sint. Velit officia consequat duis enim velit mollit.
            </p>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-ink">
                Accepted Payments
              </h4>
              <div className="grid grid-cols-4 gap-2 max-w-[280px]">
                {paymentMethods.map((method, index) => (
                  <div
                    key={index}
                    className="h-10 border border-line rounded-badge flex items-center justify-center bg-surface shadow-2xs hover:border-line-control transition"
                  >
                    <span className="text-xs font-bold tracking-tighter text-ink">
                      {method.logo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-ink">Department</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {departments.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-ink">About us</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {aboutUs.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-ink">Services</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {services.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-ink">Help</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {help.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-ink-secondary">
          {/* Nhóm nút tiện ích bên trái */}
          <div className="flex flex-wrap items-center gap-6 text-primary">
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

          <div className="flex items-center gap-6 font-medium text-ink-secondary">
            <Link href="#" className="hover:underline">
              Terms of Use
            </Link>
            <Link href="#" className="hover:underline">
              Privacy Policy
            </Link>
          </div>

          <p className="text-ink-muted text-xs md:text-sm">
            All Right reserved by Musemind | 2022
          </p>
        </div>
      </div>
    </footer>
  );
}
