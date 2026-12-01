import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Flame, Sparkles, ArrowRight } from 'lucide-react';
import { Banner } from '../../types/index.ts';

interface HeroBannerSliderProps {
  banners: Banner[];
  onCtaClick: (banner: Banner) => void;
}

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({
  banners,
  onCtaClick,
}) => {
  const activeBanners = banners.filter((b) => b.isActive);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Fallback banner if none configured in database
  const displayBanners = activeBanners.length > 0 ? activeBanners : [
    {
      id: 'fallback-50off',
      title: 'Mega Flash Sale — 50% OFF Festive Deals',
      subtitle: 'Limited-Time Dhamaka Offers on Original Headphones, Smartwatches & Tech Accessories across Nepal!',
      headlineNepali: 'चाडपर्व उत्सव, अफरै अफर!',
      discountBadge: 'FLAT 50% OFF',
      buttonText: 'Shop 50% Off Deals →',
      linkType: 'flash_sale' as const,
      desktopImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85',
      displayPosition: 'hero' as const,
      order: 1,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
  ];

  // Reset image loaded state on index change
  useEffect(() => {
    setImageLoaded(false);
  }, [currentIndex]);

  // Auto rotation every 5.5 seconds unless hovered/paused
  useEffect(() => {
    if (isPaused || displayBanners.length <= 1) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayBanners.length);
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, displayBanners.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + displayBanners.length) % displayBanners.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % displayBanners.length);
  };

  const currentBanner = displayBanners[currentIndex] || displayBanners[0];
  const titleWords = currentBanner.title.split(' ');

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full max-w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-xl bg-slate-950 select-none group"
    >
      {/* Slider Slide Background with Gradient Scrim */}
      <div className="relative min-h-[340px] sm:min-h-[400px] md:min-h-[440px] flex items-center overflow-hidden">
        {/* Banner Photographic Backdrop */}
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-red-950 via-slate-950 to-neutral-950">
          <picture>
            {currentBanner.mobileImage && (
              <source media="(max-width: 640px)" srcSet={currentBanner.mobileImage} />
            )}
            <img
              src={currentBanner.desktopImage}
              alt={currentBanner.title}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                // If image fails, keep neutral gradient backdrop rather than showing broken icon
                (e.target as HTMLElement).style.opacity = '0';
              }}
              className={`w-full h-full object-cover object-center transform transition-all duration-700 ease-out group-hover:scale-105 ${
                imageLoaded ? 'opacity-55' : 'opacity-0'
              }`}
            />
          </picture>

          {/* Neutral shimmer skeleton placeholder while loading */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 animate-pulse opacity-60" />
          )}

          {/* Deep Dark/Red Directional Scrim for High Text Contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-red-950/60 via-transparent to-black/40" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 md:py-16">
          <div className="max-w-xl text-left space-y-3 sm:space-y-4">
            {/* Top Attention-Grabbing Badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-red-600/90 text-white font-bold text-[10px] sm:text-xs shadow-md border border-red-400/40 backdrop-blur-sm">
              <Flame size={14} className="text-amber-300 fill-amber-300 animate-pulse" />
              <span>{currentBanner.headlineNepali || 'चाडपर्व उत्सव, अफरै अफर!'}</span>
              <Sparkles size={12} className="text-amber-200" />
            </div>

            {/* Main Headline with Smooth Word-by-Word Reveal Animation */}
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-white leading-[1.15] drop-shadow-md">
              {titleWords.map((word, index) => (
                <span
                  key={`${word}-${index}-${currentBanner.id}`}
                  className="inline-block mr-2 animate-word-fade-in"
                  style={{
                    animationDelay: `${index * 70}ms`,
                    animationFillMode: 'both',
                  }}
                >
                  {word}
                </span>
              ))}
            </h1>

            {/* Discount Callout Badge */}
            {currentBanner.discountBadge && (
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 px-3 sm:px-4 py-1 sm:py-1.5 rounded-xl font-black text-sm sm:text-xl shadow-lg transform -rotate-1 hover:rotate-0 transition-transform">
                <span>{currentBanner.discountBadge}</span>
              </div>
            )}

            {/* Subtitle */}
            <p className="text-xs sm:text-sm md:text-base text-slate-200 font-medium leading-relaxed max-w-lg line-clamp-3">
              {currentBanner.subtitle}
            </p>

            {/* CTA Button */}
            <div className="pt-2 sm:pt-3 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onCtaClick(currentBanner)}
                className="px-5 sm:px-7 py-2.5 sm:py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl md:rounded-2xl shadow-xl hover:shadow-red-500/40 transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 text-xs sm:text-sm"
              >
                <span>{currentBanner.buttonText || 'Shop Now →'}</span>
                <ArrowRight size={16} />
              </button>
              <span className="text-[10px] sm:text-xs text-slate-300 font-medium hidden sm:inline">
                ✓ 100% Genuine Tech · Free Delivery over NPR 3,000
              </span>
            </div>
          </div>
        </div>

        {/* Carousel Prev/Next Buttons (Desktop) */}
        {displayBanners.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-red-600 text-white items-center justify-center backdrop-blur-md transition-all cursor-pointer border border-white/20"
              aria-label="Previous Slide"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={handleNext}
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-red-600 text-white items-center justify-center backdrop-blur-md transition-all cursor-pointer border border-white/20"
              aria-label="Next Slide"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Dots Indicators */}
        {displayBanners.length > 1 && (
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            {displayBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  currentIndex === idx
                    ? 'w-6 sm:w-8 h-2 bg-red-500'
                    : 'w-2 h-2 bg-white/50 hover:bg-white'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
