"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, ChevronDown, ThumbsUp, ThumbsDown } from "lucide-react";

const MOCK_REVIEWS = [
  {
    id: "rev-1",
    author: "Helen M.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60",
    timeAgo: "Yesterday",
    rating: 5,
    content: "Excellent running shoes. It turns very sharply on the foot.",
    likes: 42,
    dislikes: 0,
  },
  {
    id: "rev-2",
    author: "Ann D.",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=60",
    timeAgo: "2 days ago",
    rating: 5,
    content: "Good shoes",
    likes: 35,
    dislikes: 2,
    replies: [
      {
        id: "rep-1",
        author: "Andrew G.",
        avatar:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60",
        timeAgo: "2 days ago",
        content: "Is it suitable for running?",
      },
    ],
  },
];

const RATING_BREAKDOWN = [
  { star: 5, count: 28, percentage: 65 },
  { star: 4, count: 9, percentage: 21 },
  { star: 3, count: 4, percentage: 9 },
  { star: 2, count: 1, percentage: 2.5 },
  { star: 1, count: 1, percentage: 2.5 },
];

export function ProductReviewsSection() {
  const [activeTab, setActiveTab] = useState<
    "details" | "reviews" | "discussion"
  >("reviews");
  const [sortBy, setSortBy] = useState("Newest");

  return (
    <section className="w-full bg-white mt-12 pt-8 border-t border-gray-100">
      <div className="flex items-center gap-8 border-b border-gray-200 pb-4 text-base md:text-lg">
        {(["details", "reviews", "discussion"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`font-bold capitalize transition-colors ${
              activeTab === tab
                ? "text-gray-900 border-b-2 border-gray-900 pb-4 -mb-[18px]"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:border-gray-400 transition-colors"
            >
              <span>{sortBy}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          <div className="divide-y divide-gray-100 space-y-6">
            {MOCK_REVIEWS.map((review) => (
              <div key={review.id} className="pt-6 first:pt-0 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 bg-gray-100">
                    {/* <Image
                      src={review.avatar}
                      alt={review.author}
                      fill
                      className="object-cover"
                    /> */}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">
                        {review.author}
                      </span>
                      <span className="text-xs text-gray-400">
                        {review.timeAgo}
                      </span>
                    </div>
                    <div className="flex text-amber-400 gap-0.5 mt-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-800 leading-relaxed pl-12">
                  {review.content}
                </p>

                <div className="flex items-center gap-4 text-xs font-medium text-gray-400 pl-12">
                  <button
                    type="button"
                    className="text-lime-600 hover:underline"
                  >
                    Reply
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1 hover:text-gray-700"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{review.likes}</span>
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1 hover:text-gray-700"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>{review.dislikes}</span>
                  </button>
                </div>

                {review.replies && (
                  <div className="pl-12 pt-3 space-y-3">
                    {review.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="space-y-1.5 bg-gray-50/50 p-3 rounded-xl"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="relative w-7 h-7 rounded-full overflow-hidden shrink-0 bg-gray-100">
                            {/* <Image
                              src={reply.avatar}
                              alt={reply.author}
                              fill
                              className="object-cover"
                            /> */}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-gray-900">
                              {reply.author}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {reply.timeAgo}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-700 pl-9 font-normal">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-current" />
              ))}
            </div>
            <span className="text-2xl font-black text-gray-900">4.8</span>
          </div>

          <div className="space-y-2.5">
            {RATING_BREAKDOWN.map((item) => (
              <div
                key={item.star}
                className="flex items-center gap-3 text-xs font-semibold text-gray-500"
              >
                <span className="w-3 text-center">{item.star}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="w-5 text-right text-gray-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-[#EBEAE3] space-y-3">
            <h4 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
              Popular brands with discounts over 25%
            </h4>
          </div>
        </div>
      </div>
    </section>
  );
}
