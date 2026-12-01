import React from 'react';
import { Home, LayoutGrid, Heart, PackageCheck, User } from 'lucide-react';

interface MobileBottomNavProps {
  currentTab: 'home' | 'categories' | 'wishlist' | 'orders' | 'account';
  onTabChange: (tab: 'home' | 'categories' | 'wishlist' | 'orders' | 'account') => void;
  wishlistCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onTabChange,
  wishlistCount,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg px-2 py-1.5 flex items-center justify-around">
      {/* Home */}
      <button
        onClick={() => onTabChange('home')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          currentTab === 'home' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <Home size={20} className={currentTab === 'home' ? 'text-red-600' : 'text-slate-500'} />
        <span className="mt-0.5">Home</span>
      </button>

      {/* Categories */}
      <button
        onClick={() => onTabChange('categories')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          currentTab === 'categories' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <LayoutGrid size={20} className={currentTab === 'categories' ? 'text-red-600' : 'text-slate-500'} />
        <span className="mt-0.5">Categories</span>
      </button>

      {/* Wishlist */}
      <button
        onClick={() => onTabChange('wishlist')}
        className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          currentTab === 'wishlist' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <Heart size={20} className={currentTab === 'wishlist' ? 'text-red-600' : 'text-slate-500'} />
        {wishlistCount > 0 && (
          <span className="absolute top-0 right-2 w-4 h-4 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {wishlistCount}
          </span>
        )}
        <span className="mt-0.5">Wishlist</span>
      </button>

      {/* Orders */}
      <button
        onClick={() => onTabChange('orders')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          currentTab === 'orders' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <PackageCheck size={20} className={currentTab === 'orders' ? 'text-red-600' : 'text-slate-500'} />
        <span className="mt-0.5">Orders</span>
      </button>

      {/* Customer Account */}
      <button
        onClick={() => onTabChange('account')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          currentTab === 'account' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <User size={20} className={currentTab === 'account' ? 'text-red-600' : 'text-slate-500'} />
        <span className="mt-0.5">Account</span>
      </button>
    </nav>
  );
};
