"use client";

import Link from "next/link";
import { Search, ShoppingCart, ChevronDown, Phone } from "lucide-react";
import AccountDropdown from "@/components/common/AccountDropdown";
import { useState } from "react";
import AuthModal from "@/components/features/auth/AuthModal";
import { useCart } from "@/hooks/useCart";

export function Header() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const { count } = useCart();
  return (
    <header className="w-full">
      <div className="bg-primary text-main text-xs py-2 px-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Phone className="w-3.5 h-3.5" />
          <span>+001234567890</span>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <span>Get 50% Off on Selected Items</span>
          <span className="opacity-40">|</span>
          <Link
            href="/deals"
            className="underline font-semibold hover:text-[#CFFF74]"
          >
            Shop Now
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <button className="flex items-center gap-1 hover:text-gray-200">
            <span>Eng</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          <button className="flex items-center gap-1 hover:text-gray-200">
            <span>Location</span>
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100 px-4 md:px-12 py-4 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary text-[#CFFF74] flex items-center justify-center font-bold text-sm">
            🛒
          </div>
          <span className="text-2xl font-black tracking-tight text-primary">
            Shopcart
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-gray-700">
          <div className="relative group cursor-pointer flex items-center gap-1 hover:text-primary">
            <span>Categories</span>
            <ChevronDown className="w-4 h-4" />
          </div>
          <Link href="/deals" className="hover:text-primary">
            Deals
          </Link>
          <Link href="/whats-new" className="hover:text-primary">
            What New
          </Link>
          <Link href="/delivery" className="hover:text-primary">
            Delivery
          </Link>
        </nav>

        <div className="flex-1 max-w-sm relative hidden sm:block">
          <input
            type="text"
            placeholder="Search Product"
            className="w-full bg-[#F5F6F8] rounded-full py-2.5 pl-4 pr-10 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#003d29]/20"
          />
          <Search className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer" />
        </div>

        <div className="flex items-center gap-6">
          <AccountDropdown onOpenAuth={() => setIsAuthOpen(true)} />
          <Link
            href="/cart"
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#003d29]"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-2 bg-[#003d29] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {count > 99 ? "99+" : count}
              </span>
            </div>
            <span className="hidden md:inline">Cart</span>
          </Link>
        </div>
        <AuthModal />
      </div>
    </header>
  );
}
