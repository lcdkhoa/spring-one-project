"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/format";

interface ProductGalleryProps {
  imageUrls: string[];
  productName: string;
}

export function ProductGallery({
  imageUrls,
  productName,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const resolveUrl = (url: string | null) =>
    getImageUrl(url, { width: 800 });

  const parsedUrls = imageUrls?.length ? imageUrls.map(resolveUrl) : [];

  if (!imageUrls || imageUrls.length === 0) {
    return (
      <div className="relative aspect-square w-full rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden">
        <Image
          src={resolveUrl(null)}
          alt={productName}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="relative aspect-square w-full lg:max-h-[500px] lg:max-w-[500px] lg:mx-auto rounded-2xl bg-gray-50 overflow-hidden border border-gray-100">
        <Image
          src={parsedUrls[activeIndex]}
          alt={`${productName} - Image ${activeIndex + 1}`}
          fill
          className="object-cover transition-all duration-500 ease-in-out hover:scale-105 cursor-crosshair"
          unoptimized
        />
      </div>

      {/* Thumbnails */}
      {parsedUrls.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
          {parsedUrls.map((url, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-20 w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 snap-start cursor-pointer",
                activeIndex === index
                  ? "border-[#186BA3] shadow-md ring-2 ring-[#186BA3]/20"
                  : "border-transparent hover:border-gray-200"
              )}
            >
              <Image
                src={url}
                alt={`${productName} thumbnail ${index + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
