import React from 'react';
import { ArrowRight, Sparkles, Flame } from 'lucide-react';
import { Banner } from '../../types/index.ts';

interface HeroBannerProps {
  banner: Banner;
  onCtaClick: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ banner, onCtaClick }) => {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl md:rounded-3xl shadow-lg bg-gradient-to-r from-[#991b1b] via-[#c2410c] to-[#ea580c] text-white">
      {/* Decorative Festive Lighting Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-orange-500/20 rounded-full blur-2xl pointer-events-none" />

      {/* Grid Pattern / Subtle Mandalas */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 md:py-14 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Column: Festive Text and CTAs */}
        <div className="max-w-xl text-center md:text-left space-y-3 md:space-y-4">
          {/* Top Festive Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-amber-950 font-bold text-xs md:text-sm shadow-md">
            <Flame size={16} className="text-red-600 fill-red-600 animate-pulse" />
            <span>{banner.headlineNepali || 'चाडपर्व उत्सव, अफरै अफर!'}</span>
            <Sparkles size={14} className="text-amber-800" />
          </div>

          {/* Main Headline */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight text-white drop-shadow-sm">
            {banner.title}
          </h2>

          {/* Discount Callout */}
          {banner.discountBadge && (
            <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-amber-300 tracking-wide">
              {banner.discountBadge}
            </div>
          )}

          {/* Subtitle / Description */}
          <p className="text-sm md:text-base text-orange-100 font-medium leading-relaxed max-w-lg">
            {banner.subtitle}
          </p>

          {/* Action Button */}
          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4">
            <button
              onClick={onCtaClick}
              className="px-6 py-3 bg-white text-orange-700 hover:bg-orange-50 font-bold rounded-xl md:rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>{banner.buttonText || 'Shop Now'}</span>
              <ArrowRight size={18} />
            </button>
            <div className="text-xs text-orange-200 font-medium">
              ✓ Genuine Brand Warranty <br className="hidden sm:inline" />✓ 100% Secure Payment
            </div>
          </div>
        </div>

        {/* Right Column: Visual Showcase Matching Collage */}
        <div className="relative shrink-0 w-full md:w-auto flex justify-center">
          <div className="relative w-64 h-56 sm:w-72 sm:h-64 md:w-88 md:h-72 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black/20 flex items-center justify-center backdrop-blur-sm">
            {/* If local image is provided */}
            <img
              src={banner.desktopImage || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85'}
              alt={banner.title}
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            {/* Ambient Diya / Diya Lamp Glow Badge */}
            <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-amber-400/40 text-[11px] text-amber-300 font-bold flex items-center gap-1.5 shadow">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>शुभ दीपावली & तिहार अफर 🪔</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
