import React from 'react';
import {
  Smartphone,
  Laptop,
  Shirt,
  Home,
  Sparkles,
  Dumbbell,
  Grid,
  Headphones,
  Watch,
  BatteryCharging,
  Package,
  Layers,
  ShoppingBag,
} from 'lucide-react';
import { Category } from '../../types/index.ts';

interface CategoryGridProps {
  categories?: Category[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

// Icon mapper for dynamic or default categories
const getCategoryIcon = (iconName?: string) => {
  switch (iconName?.toLowerCase()) {
    case 'smartphone':
    case 'mobiles':
      return Smartphone;
    case 'laptop':
    case 'computers':
      return Laptop;
    case 'headphones':
    case 'audio':
      return Headphones;
    case 'watch':
    case 'accessories':
      return Watch;
    case 'shirt':
    case 'fashion':
      return Shirt;
    case 'home':
      return Home;
    case 'sparkles':
    case 'beauty':
      return Sparkles;
    case 'dumbbell':
    case 'sports':
      return Dumbbell;
    case 'batterycharging':
    case 'power':
      return BatteryCharging;
    default:
      return Package;
  }
};

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories = [],
  activeCategory,
  onSelectCategory,
}) => {
  // Default list if none loaded from backend yet
  const displayCategories: Array<{
    id: string;
    name: string;
    nameNepali: string;
    icon: any;
    color: string;
  }> = categories.length > 0
    ? categories.map((c) => ({
        id: c.id,
        name: c.name,
        nameNepali: c.nameNepali || c.name,
        icon: getCategoryIcon(c.icon),
        color: c.color || 'bg-red-50 text-red-600 border-red-100',
      }))
    : [
        { id: 'cat-electronics', name: 'Electronics', nameNepali: 'इलेक्ट्रोनिक्स', icon: Headphones, color: 'bg-rose-50 text-rose-600 border-rose-100' },
        { id: 'cat-accessories', name: 'Accessories', nameNepali: 'एसेसरिज', icon: Watch, color: 'bg-amber-50 text-amber-600 border-amber-100' },
        { id: 'cat-mobiles', name: 'Mobiles & Tablets', nameNepali: 'मोबाइल र ट्याब्लेट', icon: Smartphone, color: 'bg-blue-50 text-blue-600 border-blue-100' },
        { id: 'cat-laptops', name: 'Laptops & Computers', nameNepali: 'ल्यापटप र कम्प्युटर', icon: Laptop, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
        { id: 'cat-fashion', name: 'Fashion & Clothing', nameNepali: 'फेसन र पहिरन', icon: Shirt, color: 'bg-purple-50 text-purple-600 border-purple-100' },
        { id: 'cat-home', name: 'Home & Living', nameNepali: 'घरायसी', icon: Home, color: 'bg-orange-50 text-orange-600 border-orange-100' },
        { id: 'cat-beauty', name: 'Beauty & Personal Care', nameNepali: 'ब्युटी र केयर', icon: Sparkles, color: 'bg-pink-50 text-pink-600 border-pink-100' },
        { id: 'cat-sports', name: 'Sports & Outdoors', nameNepali: 'खेलकुद', icon: Dumbbell, color: 'bg-teal-50 text-teal-600 border-teal-100' },
      ];

  return (
    <section className="w-full max-w-full overflow-hidden select-none">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-sm sm:text-base md:text-lg font-black text-slate-900 flex items-center gap-2">
          <span>Shop by Category</span>
          <span className="text-[11px] sm:text-xs font-normal text-slate-500">सबै श्रेणीहरू</span>
        </h3>
        <button
          onClick={() => onSelectCategory('All')}
          className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer transition-colors"
        >
          View All →
        </button>
      </div>

      {/* Smooth Touch-Friendly Scrollable Horizontal Category Carousel */}
      <div className="flex gap-2.5 sm:gap-3.5 overflow-x-auto scroll-smooth no-scrollbar py-1 px-1 touch-pan-x max-w-full -mx-1 sm:mx-0">
        {/* All Products Item */}
        <button
          onClick={() => onSelectCategory('All')}
          className="flex flex-col items-center shrink-0 w-18 sm:w-20 md:w-24 p-1.5 sm:p-2 rounded-2xl hover:bg-white hover:shadow-xs transition-all text-center cursor-pointer group"
        >
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border shadow-xs transition-transform duration-200 group-hover:scale-105 ${
              activeCategory === 'All'
                ? 'ring-2 ring-red-500 ring-offset-2 bg-red-600 text-white border-red-600'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Grid size={22} className={activeCategory === 'All' ? 'text-white' : ''} />
          </div>
          <span className="mt-1.5 text-[11px] sm:text-xs font-bold text-slate-800 line-clamp-1">
            All Items
          </span>
          <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium">
            सबै
          </span>
        </button>

        {/* Dynamic Categories */}
        {displayCategories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeCategory.toLowerCase() === cat.name.toLowerCase();

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.name)}
              className="flex flex-col items-center shrink-0 w-18 sm:w-20 md:w-24 p-1.5 sm:p-2 rounded-2xl hover:bg-white hover:shadow-xs transition-all text-center cursor-pointer group"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border shadow-xs transition-transform duration-200 group-hover:scale-105 ${
                  isSelected
                    ? 'ring-2 ring-red-500 ring-offset-2 bg-red-600 text-white border-red-600'
                    : cat.color
                }`}
              >
                <Icon size={22} className={isSelected ? 'text-white' : ''} />
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-bold text-slate-800 line-clamp-1">
                {cat.name}
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium">
                {cat.nameNepali}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
