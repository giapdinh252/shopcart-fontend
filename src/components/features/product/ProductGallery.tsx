"use client";

import Image, { StaticImageData } from "next/image";

interface ProductGalleryProps {
  activeImage: StaticImageData;
  thumbnails: StaticImageData[];
  onSelectImage: (img: StaticImageData) => void;
}

export function ProductGallery({
  activeImage,
  thumbnails,
  onSelectImage,
}: ProductGalleryProps) {
  return (
    <div className="space-y-4">
      <div className="relative w-full aspect-square bg-[#F7F7F7] rounded-3xl overflow-hidden flex items-center justify-center p-8">
        <Image
          src={activeImage}
          alt="Product Main Preview"
          fill
          priority
          placeholder="blur"
          className="object-contain p-6"
        />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {thumbnails.map((thumbSrc, index) => {
          const isSelected = activeImage === thumbSrc;
          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelectImage(thumbSrc)}
              className={`relative aspect-square rounded-2xl bg-[#F7F7F7] overflow-hidden p-2 transition-all border-2 ${
                isSelected
                  ? "border-[#003d29]"
                  : "border-transparent hover:border-gray-300"
              }`}
            >
              <Image
                src={thumbSrc}
                alt={`Thumbnail ${index + 1}`}
                fill
                placeholder="blur"
                className="object-contain p-2"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
