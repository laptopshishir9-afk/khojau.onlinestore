import React, { useState, useEffect } from 'react';
import { Zap, ArrowRight, ShoppingCart, Star, Flame } from 'lucide-react';
import { Product, FlashSale } from '../../types/index.ts';

interface FlashSaleSectionProps {
  flashSale?: FlashSale;
  products: Product[];
  currencySymbol?: string;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onViewAllFlashSale?: () => void;
}

export const FlashSaleSection: React.FC<FlashSaleSectionProps> = ({
  flashSale,
  products,
  currencySymbol = 'NPR',
  onSelectProduct,
  onAddToCart,
  onViewAllFlashSale,
}) => {
  // Live ticking countdown state
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number; isExpired: boolean }>({
    hours: 23,
    minutes: 59,
    seconds: 59,
    isExpired: false,
  });

  useEffect(() => {
    const targetEnd = flashSale?.endDate ? new Date(flashSale.endDate).getTime() : Date.now() + 86400000;

    const updateTimer = () => {
      const now = Date.now();
      const diff = targetEnd - now;

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, isExpired: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [flashSale?.endDate]);

  if (flashSale?.status !== 'active' || timeLeft.isExpired) {
    return null;
  }

  // Filter products in this flash sale
  const saleProducts = products
    .filter((p) => p.isFlashSale || (flashSale && flashSale.productIds.includes(p.id)))
    .slice(0, 4);

  if (saleProducts.length === 0) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="w-full max-w-full bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 shadow-sm border border-red-100 select-none overflow-hidden">
      {/* Flash Sale Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black shadow-xs shrink-0 mt-0.5 sm:mt-0">
            <Zap size={20} className="fill-amber-950" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h2 className="text-base sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                {flashSale?.title || 'Flash Sale ⚡'}
              </h2>
              <span className="bg-red-600 text-white text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse shrink-0">
                LIVE
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate mt-0.5">
              {flashSale?.subtitle || 'धमाका फ्ल्यास सेल — सबैभन्दा भारी ५०% सम्मको छुट!'}
            </p>
          </div>
        </div>

        {/* Live Countdown Timer & View All Button */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-4 shrink-0 pt-1 sm:pt-0">
          <div className="flex items-center gap-1 sm:gap-1.5 bg-red-50/90 border border-red-200/80 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl">
            <span className="text-[10px] sm:text-xs font-bold text-red-950 mr-1 hidden sm:inline">
              Ends in:
            </span>
            {/* Hours */}
            <div className="flex flex-col items-center">
              <span className="bg-red-600 text-white font-mono font-bold text-xs sm:text-sm md:text-base w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shadow-xs">
                {pad(timeLeft.hours)}
              </span>
              <span className="text-[8px] sm:text-[9px] text-slate-400 font-medium mt-0.5">Hours</span>
            </div>
            <span className="text-red-600 font-bold -mt-2.5 text-xs sm:text-sm">:</span>
            {/* Minutes */}
            <div className="flex flex-col items-center">
              <span className="bg-red-600 text-white font-mono font-bold text-xs sm:text-sm md:text-base w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shadow-xs">
                {pad(timeLeft.minutes)}
              </span>
              <span className="text-[8px] sm:text-[9px] text-slate-400 font-medium mt-0.5">Min</span>
            </div>
            <span className="text-red-600 font-bold -mt-2.5 text-xs sm:text-sm">:</span>
            {/* Seconds */}
            <div className="flex flex-col items-center">
              <span className="bg-red-600 text-white font-mono font-bold text-xs sm:text-sm md:text-base w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shadow-xs">
                {pad(timeLeft.seconds)}
              </span>
              <span className="text-[8px] sm:text-[9px] text-slate-400 font-medium mt-0.5">Sec</span>
            </div>
          </div>

          {onViewAllFlashSale && (
            <button
              onClick={onViewAllFlashSale}
              className="text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Product Cards Grid (2 cols on mobile, 4 cols on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5 md:gap-5 mt-4 sm:mt-5">
        {saleProducts.map((product) => {
          const discountPct =
            product.originalPrice && product.originalPrice > product.price
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : product.discountPercent || 50;

          return (
            <div
              key={product.id}
              className="group relative bg-white rounded-xl sm:rounded-2xl border border-slate-100 hover:border-red-300 hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
            >
              {/* Discount Tag */}
              <div className="absolute top-2 left-2 z-10">
                <span className="bg-red-600 text-white font-black text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded shadow-xs">
                  -{discountPct}%
                </span>
              </div>

              {/* Product Image Area */}
              <div
                onClick={() => onSelectProduct(product)}
                className="relative aspect-square w-full bg-slate-50 overflow-hidden cursor-pointer flex items-center justify-center p-2.5 sm:p-3"
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300 ease-out"
                  loading="lazy"
                />
              </div>

              {/* Product Info */}
              <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-amber-500 font-semibold mb-1">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    <span>{product.rating}</span>
                    <span className="text-slate-400 font-normal">({product.reviewCount})</span>
                  </div>

                  <h3
                    onClick={() => onSelectProduct(product)}
                    className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-800 line-clamp-2 hover:text-red-600 transition-colors cursor-pointer"
                    title={product.name}
                  >
                    {product.name}
                  </h3>
                </div>

                <div className="mt-2 sm:mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs sm:text-sm md:text-base font-black text-red-600 font-mono truncate">
                      {currencySymbol} {product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && (
                      <span className="text-[10px] sm:text-[11px] text-slate-400 line-through font-mono truncate">
                        {currencySymbol} {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onAddToCart(product)}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-xs shrink-0"
                    title="Add to Cart"
                    aria-label="Add to Cart"
                  >
                    <ShoppingCart size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
