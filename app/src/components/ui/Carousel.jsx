import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assetUrl';

export default function Carousel({ slides = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides || slides.length === 0) return null;

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full mx-auto">
      {/* Slides Container */}
      <div className="relative w-full flex items-center justify-center overflow-hidden rounded-md">
        {slides.map((slide, idx) => {
          const src = resolveAssetUrl(slide.src);
          return (
            <div
              key={idx}
              className={`transition-opacity duration-500 ease-in-out flex items-center justify-center w-full ${
                idx === currentIndex ? 'opacity-100 block' : 'opacity-0 hidden absolute inset-0'
              }`}
            >
              <img
                src={src}
                alt={slide.alt || `Slide ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                decoding="async"
                className="w-full max-h-[70vh] h-auto object-contain mx-auto rounded-md"
              />
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/25 hover:bg-black/50 text-white transition-colors focus:outline-none"
            aria-label="Previous"
          >
            <ChevronLeft className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/25 hover:bg-black/50 text-white transition-colors focus:outline-none"
            aria-label="Next"
          >
            <ChevronRight className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow" />
          </button>

          {/* Indicator bars */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1 w-9 rounded-full transition-all shadow-sm ${
                  idx === currentIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/85'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
