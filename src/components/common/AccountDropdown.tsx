"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthMutations } from "@/hooks/useAuth";
interface AccountDropdownProps {
  onOpenAuth: () => void;
}
export default function AccountDropdown({ onOpenAuth }: AccountDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { openModal } = useAuthModalStore();  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const { logout } = useAuthMutations();
  // Chờ zustand persist hydrate xong mới quyết định đã login hay chưa,
  // tránh flash sai trạng thái sau F5.
  const isLogin = isHydrated && !!user;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const handleAccountClick = () => {
    if (!isLogin) {
      onOpenAuth();
      openModal();
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  const handleLogout = () => {
    setIsOpen(false);
    logout();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleAccountClick}
        className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#003d29]"
      >
        <User className="w-5 h-5" />
        <span className="hidden md:inline">Account</span>
      </button>

      {isOpen && isLogin && (
        <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Thông tin nhanh người dùng */}
          <div className="px-4 py-2 border-b border-gray-100 mb-1">
            <p className="text-xs text-gray-400">Xin chào,</p>
            <p className="text-sm font-semibold text-gray-800 truncate">
              {user?.fullName || user?.email || "Bạn"}
            </p>
          </div>

          {/* Các đường dẫn điều hướng */}
          <Link
            href="/profile"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            Hồ sơ cá nhân
          </Link>
          <Link
            href="/orders"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            Đơn hàng của tôi
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            Sản phẩm yêu thích
          </Link>

          <div className="border-t border-gray-100 my-1"></div>

          {/* Nút đăng xuất */}
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition font-medium"
          >
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
