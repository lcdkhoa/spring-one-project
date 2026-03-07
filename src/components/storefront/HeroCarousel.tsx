"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface CarouselImage {
  desktop: string;
  mobile: string;
  alt?: string;
}

interface HeroCarouselProps {
  images: CarouselImage[];
  interval?: number;
}

export function HeroCarousel({ images, interval = 3000 }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, interval);

    return () => clearInterval(timer);
  }, [nextSlide, interval, isPaused]);

  if (!images || images.length === 0) return null;

  return (
    <div
      className="relative w-full aspect-square md:aspect-video rounded-2xl overflow-hidden shadow-2xl border border-muted-foreground/20 group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {images.map((img, index) => (
        <div
          key={`${img.desktop}-${index}`}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000 ease-in-out",
            index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          )}
        >
          {/* Desktop Image (hidden on mobile) */}
          <div className="hidden md:block w-full h-full relative">
            <Image
              src={img.desktop}
              alt={img.alt || `Banner ${index + 1}`}
              fill
              className="object-cover"
              priority={index === 0}
              unoptimized={img.desktop.startsWith("http")}
            />
          </div>

          {/* Mobile Image (hidden on desktop) */}
          <div className="block md:hidden w-full h-full relative">
            <Image
              src={img.mobile}
              alt={img.alt || `Banner ${index + 1}`}
              fill
              className="object-cover"
              priority={index === 0}
              unoptimized={img.mobile.startsWith("http")}
            />
          </div>

          {/* Subtle gradient overlay for better text contrast if needed elsewhere */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
        </div>
      ))}

      {/* Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all cursor-pointer",
                index === currentIndex
                  ? "bg-white w-6"
                  : "bg-white/50 hover:bg-white/80"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
