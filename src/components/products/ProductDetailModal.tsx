import React, { useState } from 'react';
import { X, Heart, Share2, Star, ShoppingCart, Check, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { Product } from '../../types/index.ts';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, selectedColor?: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedColor?: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors?.[0] || '#111827'
  );
  const [addedToast, setAddedToast] = useState(false);

  const images = product.images.length > 0 ? product.images : [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'
  ];

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedColor);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out ${product.name} on Khojau for NPR ${product.price.toLocaleString()}!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col md:flex-row">
        {/* Mobile / Desktop Top Header Controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            onClick={() => onToggleWishlist(product)}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors cursor-pointer ${
              isWishlisted ? 'bg-rose-50 text-rose-600' : 'bg-white/90 text-slate-700 hover:text-rose-600'
            }`}
            title="Wishlist"
          >
            <Heart size={20} className={isWishlisted ? 'fill-rose-600' : ''} />
          </button>
          <button
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-white/90 shadow-md text-slate-700 hover:text-orange-600 flex items-center justify-center transition-colors cursor-pointer"
            title="Share"
          >
            <Share2 size={18} />
          </button>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/90 shadow-md text-slate-700 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Left Column: Image Gallery Matching Screen 5 */}
        <div className="w-full md:w-1/2 bg-slate-50 p-6 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-slate-100">
          {/* 1/5 Image Badge */}
          <div className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-full bg-black/40 text-white font-mono text-xs font-semibold backdrop-blur-sm">
            {selectedImageIndex + 1}/{images.length}
          </div>

          {/* Main Selected Image */}
          <div className="relative w-full aspect-square max-h-72 sm:max-h-80 flex items-center justify-center p-4">
            <img
              src={images[selectedImageIndex]}
              alt={product.name}
              className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-md transition-all duration-300"
            />
          </div>

          {/* Thumbnails row */}
          {images.length > 1 && (
            <div className="flex items-center gap-2.5 mt-4 overflow-x-auto p-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-14 h-14 rounded-xl p-1 bg-white border-2 overflow-hidden transition-all cursor-pointer ${
                    selectedImageIndex === idx ? 'border-orange-600 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Purchase Details */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            {/* Category & Ratings */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                {product.category} · SKU: {product.sku}
              </span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
                <span className="text-slate-400 font-normal">({product.reviewCount} reviews)</span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h2>

            {/* Price Box */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-black text-orange-600 font-mono">
                NPR {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-base text-slate-400 line-through font-mono">
                  NPR {product.originalPrice.toLocaleString()}
                </span>
              )}
              {product.discountPercent && (
                <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-600 font-extrabold text-xs">
                  {product.discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Stock Availability */}
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Available in stock ({product.stock} units ready in Nepal warehouse)</span>
            </div>

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 block mb-2">
                  Color Variant:
                </span>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer relative shadow-xs ${
                        selectedColor === color
                          ? 'border-orange-600 ring-2 ring-orange-200 scale-110'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                      title={color}
                    >
                      {selectedColor === color && (
                        <Check
                          size={14}
                          className={`absolute inset-0 m-auto ${
                            color === '#ffffff' || color === '#ffffff' ? 'text-slate-900' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="flex items-center gap-4 pt-2">
              <span className="text-xs font-bold text-slate-700">Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  -
                </button>
                <span className="w-10 text-center font-bold text-sm text-slate-900 font-mono">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-slate-500 font-medium">In Stock</span>
            </div>

            {/* Description Prose */}
            <div className="pt-2">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                {product.description}
              </p>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
              <div className="flex flex-col items-center p-2 rounded-xl bg-orange-50/50">
                <Truck size={16} className="text-orange-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">Fast Delivery</span>
                <span className="text-[9px] text-slate-400">1-3 Days Nepal</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-orange-50/50">
                <ShieldCheck size={16} className="text-orange-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">100% Genuine</span>
                <span className="text-[9px] text-slate-400">Brand Warranty</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-orange-50/50">
                <RotateCcw size={16} className="text-orange-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">7-Day Return</span>
                <span className="text-[9px] text-slate-400">Easy Replacement</span>
              </div>
            </div>
          </div>

          {/* Action Buttons Matching Screen 5 */}
          <div className="pt-6 space-y-2.5">
            {addedToast && (
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold text-center border border-emerald-200">
                ✓ Added {quantity} item(s) to your cart!
              </div>
            )}

            <button
              onClick={handleAdd}
              className="w-full py-3.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <ShoppingCart size={18} />
              <span>Add to Cart</span>
            </button>

            <button
              onClick={() => {
                onBuyNow(product, quantity, selectedColor);
                onClose();
              }}
              className="w-full py-3 border-2 border-orange-600 text-orange-600 hover:bg-orange-50 font-bold rounded-2xl transition-all cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
