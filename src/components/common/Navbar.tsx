import React, { useState } from 'react';
import { Search, ShoppingBag, Heart, Menu, X, ArrowRight, User as UserIcon, UserCheck } from 'lucide-react';
import { MascotLogo } from './MascotLogo.tsx';
import { Product, User as UserType, StoreSettings } from '../../types/index.ts';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  currentUser: UserType | null;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenCustomerDashboard: () => void;
  onOpenTrackOrder: () => void;
  onSelectCategory: (category: string) => void;
  activeCategory: string;
  searchQuery?: string;
  onSearch: (query: string) => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  settings: StoreSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  wishlistCount,
  currentUser,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  onOpenCustomerDashboard,
  onOpenTrackOrder,
  onSelectCategory,
  activeCategory,
  searchQuery = '',
  onSearch,
  products,
  onSelectProduct,
  settings,
}) => {
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync internal search input with incoming query
  React.useEffect(() => {
    setSearchTerm(searchQuery);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
    setIsSearchFocused(false);
  };

  const searchSuggestions = searchTerm.trim().length > 1
    ? products
        .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()))
        .slice(0, 5)
    : [];

  const mainCategories = [
    'All',
    'Electronics',
    'Accessories',
    'Mobiles & Tablets',
    'Fashion & Clothing',
    'Home & Living',
    'Beauty & Personal Care',
    'Sports & Outdoors',
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-red-600 shadow-md transition-all select-none max-w-full overflow-hidden">
      {/* 1. Slim Announcement Bar */}
      {settings.homepageSections?.showAnnouncementBar !== false && (
        <div className="bg-red-700 text-white text-[11px] md:text-xs py-1.5 px-3 sm:px-4 text-center font-medium flex items-center justify-center gap-2 border-b border-red-500/30">
          <span className="bg-amber-400 text-amber-950 font-black px-1.5 py-0.2 rounded text-[9px] sm:text-[10px] tracking-wide uppercase shrink-0">
            SPECIAL
          </span>
          <span className="truncate">
            {settings.content?.announcementText || 'चाडपर्व उत्सव: Flat 50% Off on Flash Deals! Free delivery over NPR 3,000 anywhere in Nepal 🇳🇵'}
          </span>
        </div>
      )}

      {/* 2. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Top Header Row (Fits comfortably on all mobile viewports) */}
        <div className="flex items-center justify-between h-14 md:h-18 gap-2 sm:gap-4 md:gap-6">
          {/* Mobile Menu Toggle & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white p-1 hover:bg-red-700 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <button
              onClick={() => onSelectCategory('All')}
              className="cursor-pointer text-left focus:outline-none shrink-0"
            >
              <MascotLogo size="sm" textColor="white" className="sm:hidden" />
              <MascotLogo size="md" textColor="white" className="hidden sm:flex" />
            </button>
          </div>

          {/* Desktop Search Bar (Center) */}
          <div className="hidden md:block relative flex-1 max-w-xl mx-auto min-w-0">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  onSearch(e.target.value);
                }}
                onFocus={() => setIsSearchFocused(true)}
                placeholder={settings.content?.searchPlaceholder || "Search KHOJAU NEPAL for products, brands..."}
                className="w-full h-10 md:h-11 pl-4 pr-11 bg-white text-slate-800 placeholder-slate-400 text-xs sm:text-sm rounded-xl md:rounded-full border-none shadow-inner focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 bg-red-600 hover:bg-red-700 text-white rounded-lg md:rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                aria-label="Search"
              >
                <Search size={16} />
              </button>
            </form>

            {/* Instant Search Suggestions Dropdown */}
            {isSearchFocused && searchSuggestions.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 divide-y divide-slate-100"
                onMouseDown={e => e.preventDefault()}
              >
                {searchSuggestions.map(product => (
                  <button
                    key={product.id}
                    onClick={() => {
                      onSelectProduct(product);
                      setIsSearchFocused(false);
                      setSearchTerm('');
                    }}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-contain bg-slate-50 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {product.name}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="text-red-600 font-bold font-mono">
                          {settings.currencySymbol || 'NPR'} {product.price.toLocaleString()}
                        </span>
                        <span>·</span>
                        <span className="truncate">{product.category}</span>
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Icons Right */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3.5 shrink-0">
            {/* Track Order (Desktop) */}
            <button
              onClick={onOpenTrackOrder}
              className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white bg-red-700/60 hover:bg-red-700 px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <UserCheck size={16} />
              <span>Track Order</span>
            </button>

            {/* Customer Account Button */}
            {currentUser ? (
              <button
                onClick={onOpenCustomerDashboard}
                className="flex items-center gap-1.5 sm:gap-2 bg-red-700/80 hover:bg-red-700 text-white px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs border border-red-500/40"
                title="My Account"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-red-600 flex items-center justify-center font-black text-[10px] sm:text-xs">
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline truncate max-w-[90px]">{currentUser.fullName.split(' ')[0]}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-white hover:bg-red-700 px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  title="Sign In"
                >
                  <UserIcon size={16} />
                  <span className="hidden sm:inline">Login</span>
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="hidden md:inline-flex text-xs font-bold bg-white text-red-600 hover:bg-rose-50 px-3 py-1.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              className="relative p-1.5 sm:p-2 text-white hover:bg-red-700 rounded-xl transition-colors cursor-pointer"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-400 text-amber-950 font-bold text-[10px] rounded-full flex items-center justify-center shadow">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-amber-950 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={17} className="fill-amber-950" />
              <span className="font-mono text-xs">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Dedicated Mobile Search Bar Row (Ensures 100% full width and no header clipping on phones) */}
        <div className="md:hidden pb-2.5 pt-0.5 relative">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                onSearch(e.target.value);
              }}
              onFocus={() => setIsSearchFocused(true)}
              placeholder={settings.content?.searchPlaceholder || "Search products in KHOJAU NEPAL..."}
              className="w-full h-9 pl-3.5 pr-10 bg-white text-slate-800 placeholder-slate-400 text-xs rounded-xl border-none shadow-inner focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              aria-label="Search"
            >
              <Search size={14} />
            </button>
          </form>

          {/* Mobile Instant Search Suggestions */}
          {isSearchFocused && searchSuggestions.length > 0 && (
            <div
              className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 divide-y divide-slate-100"
              onMouseDown={e => e.preventDefault()}
            >
              {searchSuggestions.map(product => (
                <button
                  key={product.id}
                  onClick={() => {
                    onSelectProduct(product);
                    setIsSearchFocused(false);
                    setSearchTerm('');
                  }}
                  className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-9 h-9 rounded-lg object-contain bg-slate-50 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{product.name}</p>
                    <span className="text-[10px] text-red-600 font-bold font-mono">
                      {settings.currencySymbol || 'NPR'} {product.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Secondary Category Bar (Desktop) */}
      <nav className="hidden md:block bg-red-700/80 border-t border-red-500/40 text-xs font-medium text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-2">
            {mainCategories.map(cat => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`whitespace-nowrap transition-colors py-1 cursor-pointer border-b-2 ${
                  activeCategory === cat
                    ? 'border-white font-bold text-white'
                    : 'border-transparent text-rose-100 hover:text-white'
                }`}
              >
                {cat === 'All' ? '⚡ All Categories' : cat}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* 4. Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white text-slate-900 border-t border-slate-200 shadow-2xl px-4 py-4 space-y-4">
          <div className="p-3 bg-red-50 rounded-2xl flex items-center justify-between">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center font-bold">
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{currentUser.fullName}</p>
                  <p className="text-[10px] text-slate-500">{currentUser.email}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 py-2 bg-red-600 text-white rounded-xl text-xs font-bold text-center cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuth('register');
                  }}
                  className="flex-1 py-2 bg-slate-200 text-slate-800 rounded-xl text-xs font-bold text-center cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>

          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Browse Categories</p>
          <div className="grid grid-cols-2 gap-2">
            {mainCategories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  onSelectCategory(cat);
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left text-xs py-2 px-3 rounded-lg font-medium cursor-pointer ${
                  activeCategory === cat ? 'bg-red-50 text-red-600 font-bold' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <button
              onClick={() => {
                onOpenTrackOrder();
                setIsMobileMenuOpen(false);
              }}
              className="text-red-600 font-bold cursor-pointer"
            >
              Track Order Status
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
