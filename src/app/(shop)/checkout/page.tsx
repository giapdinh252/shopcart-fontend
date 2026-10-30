"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CreditCard } from "lucide-react";

import productImage1 from "../../../../image/products/p-1.jpg";

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState<
    "cod" | "shopcart" | "paypal" | "card"
  >("card");
  const [couponCode, setCouponCode] = useState("");
  const [isReturningCustomer, setIsReturningCustomer] = useState(false);

  const [deliveryData, setDeliveryData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    zipCode: "",
    mobile: "",
    email: "",
  });

  const [cardData, setCardData] = useState({
    email: "",
    cardHolder: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Breadcrumbs */}
        <nav className="text-xs text-gray-500 font-medium mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-gray-800 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-bold">Checkout</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
                Review Item And Shipping
              </h2>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-5">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-[#F7F7F7] rounded-2xl overflow-hidden shrink-0 flex items-center justify-center p-3">
                    <Image
                      src={productImage1}
                      alt="Airpods- Max"
                      fill
                      className="object-contain p-2"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg md:text-xl font-extrabold text-gray-900">
                      Airpods- Max
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 font-medium">
                      Color: <span className="text-gray-700">Pink</span>
                    </p>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-lg md:text-xl font-extrabold text-gray-900">
                    $549.00
                  </span>
                  <p className="text-xs text-gray-500 font-medium">
                    Quantity: 01
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-2">
              <input
                id="returning-customer"
                type="checkbox"
                checked={isReturningCustomer}
                onChange={(e) => setIsReturningCustomer(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#003d29] focus:ring-[#003d29] cursor-pointer"
              />
              <label
                htmlFor="returning-customer"
                className="text-xs sm:text-sm font-semibold text-gray-700 cursor-pointer select-none"
              >
                Returning Customer?
              </label>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between">
                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">
                  Delivery Information
                </h2>
                <button
                  type="button"
                  className="bg-[#EBECEE] hover:bg-gray-300 text-gray-800 text-xs font-bold px-4 py-2 rounded-full transition-colors"
                >
                  Save Information
                </button>
              </div>

              <form className="space-y-4">
                {/* First Name & Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      First Name*
                    </label>
                    <input
                      type="text"
                      placeholder="Type here..."
                      value={deliveryData.firstName}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          firstName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Last Name*
                    </label>
                    <input
                      type="text"
                      placeholder="Type here..."
                      value={deliveryData.lastName}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          lastName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-900 block">
                    Address*
                  </label>
                  <input
                    type="text"
                    placeholder="Type here..."
                    value={deliveryData.address}
                    onChange={(e) =>
                      setDeliveryData({
                        ...deliveryData,
                        address: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                  />
                </div>

                {/* City & Zip Code */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      City/ Town*
                    </label>
                    <input
                      type="text"
                      placeholder="Type here..."
                      value={deliveryData.city}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          city: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Zip Code*
                    </label>
                    <input
                      type="text"
                      placeholder="Type here..."
                      value={deliveryData.zipCode}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          zipCode: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                </div>

                {/* Mobile & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Mobile*
                    </label>
                    <input
                      type="tel"
                      placeholder="Type here..."
                      value={deliveryData.mobile}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          mobile: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Email*
                    </label>
                    <input
                      type="email"
                      placeholder="Type here..."
                      value={deliveryData.email}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          email: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29] transition-colors"
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-3xl p-6 md:p-8 space-y-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-gray-900">
                Order Summery
              </h2>

              <div className="flex items-center bg-[#F3F4F6] rounded-full p-1.5 pl-5">
                <input
                  type="text"
                  placeholder="Enter Coupon Code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="bg-transparent w-full text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
                <button
                  type="button"
                  className="bg-[#003d29] hover:bg-[#002b1d] text-white text-xs font-bold px-5 py-2.5 rounded-full transition-all shrink-0 active:scale-95"
                >
                  Apply coupon
                </button>
              </div>
            </div>

            <div className="space-y-6 pt-2">
              <h3 className="text-lg font-extrabold text-gray-900">
                Payment Details
              </h3>

              <div className="space-y-3.5">
                {[
                  { id: "cod", label: "Cash on Delivery" },
                  { id: "shopcart", label: "Shopcart Card" },
                  { id: "paypal", label: "Paypal" },
                  { id: "card", label: "Credit or Debit card" },
                ].map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-3 cursor-pointer select-none group"
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === item.id}
                      onChange={() => setPaymentMethod(item.id as any)}
                      className="w-4 h-4 text-[#003d29] border-gray-300 focus:ring-[#003d29] cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-gray-900">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-[10px] font-black tracking-tight text-gray-800">
                  amazon
                </div>
                <div className="border border-gray-200 rounded-lg px-2 py-1 flex items-center justify-center">
                  <div className="flex -space-x-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#EB001B] inline-block" />
                    <span className="w-4 h-4 rounded-full bg-[#F79E1B]/90 inline-block" />
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-black italic text-[#1A1F71]">
                  VISA
                </div>
              </div>

              {paymentMethod === "card" && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Email*
                    </label>
                    <input
                      type="email"
                      placeholder="Type here..."
                      value={cardData.email}
                      onChange={(e) =>
                        setCardData({ ...cardData, email: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Card Holder Name*
                    </label>
                    <input
                      type="text"
                      placeholder="Type here..."
                      value={cardData.cardHolder}
                      onChange={(e) =>
                        setCardData({ ...cardData, cardHolder: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-900 block">
                      Card Number*
                    </label>
                    <div className="relative flex items-center">
                      <CreditCard className="w-4 h-4 text-gray-400 absolute left-4" />
                      <input
                        type="text"
                        placeholder="0000*****1245"
                        value={cardData.cardNumber}
                        onChange={(e) =>
                          setCardData({
                            ...cardData,
                            cardNumber: e.target.value,
                          })
                        }
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-900 block">
                        Expiry
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardData.expiry}
                        onChange={(e) =>
                          setCardData({ ...cardData, expiry: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-900 block">
                        CVC
                      </label>
                      <input
                        type="text"
                        placeholder="CVC"
                        value={cardData.cvc}
                        onChange={(e) =>
                          setCardData({ ...cardData, cvc: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#003d29]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <button
                  type="button"
                  className="w-full bg-[#003d29] hover:bg-[#002b1d] text-white font-bold py-4 rounded-full transition-all text-sm active:scale-95 shadow-md"
                >
                  Pay $549.00
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
