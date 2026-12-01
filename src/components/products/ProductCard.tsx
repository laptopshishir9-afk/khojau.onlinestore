import React, { useState } from 'react';
import { Star, ShoppingCart, Eye, Check } from 'lucide-react';
import { Product } from '../../types/index.ts';

interface ProductCardProps {
  product: Product;
  currencySymbol?: string;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currencySymbol = 'NPR',
  onSelect,
  onAddToCart,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative bg-white rounded-2xl border border-slate-200/80 hover:border-red-300 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between overflow-hidden cursor-pointer select-none"
    >
      {/* 50% / Discount Badge Top Left */}
      {product.discountPercent && product.discountPercent > 0 && (
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="bg-red-600 text-white font-black text-[11px] px-2 py-0.5 rounded-md shadow-sm">
            -{product.discountPercent}%
          </span>
        </div>
      )}

      {/* Quick View Button on Desktop Hover */}
      <div className="absolute top-2.5 right-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(product);
          }}
          className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-md shadow-md text-slate-700 hover:text-red-600 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
          title="Quick View"
        >
          <Eye size={15} />
        </button>
      </div>

      {/* Product Image Area */}
      <div className="relative aspect-square w-full bg-slate-50 p-4 flex items-center justify-center overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-500 ease-out"
          loading="lazy"
        />
      </div>

      {/* Content Info */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between bg-white">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 truncate max-w-[120px]">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-amber-500 font-bold text-[11px]">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>{product.rating}</span>
              <span className="text-slate-400 font-normal">({product.reviewCount})</span>
            </div>
          </div>

          <h4
            className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-red-600 transition-colors"
            title={product.name}
          >
            {product.name}
          </h4>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-black text-red-600 font-mono">
              {currencySymbol} {product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] text-slate-400 line-through font-mono">
                {currencySymbol} {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
            title="Add to Cart"
          >
            {justAdded ? (
              <>
                <Check size={14} />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <ShoppingCart size={14} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
