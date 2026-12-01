import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  Check,
  Star,
  RotateCcw,
  Sparkles,
  PackageX,
  TrendingUp,
} from 'lucide-react';
import { Product, StoreSettings } from '../../types/index.ts';
import {
  executeSearch,
  SearchFilters,
  SortOption,
  extractProductBrand,
} from '../../utils/searchEngine.ts';
import { ProductCard } from '../products/ProductCard.tsx';

interface SearchResultsPageProps {
  query: string;
  products: Product[];
  settings: StoreSettings;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigateHome: () => void;
  onSearchChange: (newQuery: string) => void;
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  query,
  products,
  settings,
  onSelectProduct,
  onAddToCart,
  onNavigateHome,
  onSearchChange,
}) => {
  // Filter States
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | undefined>(undefined);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | undefined>(undefined);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);

  // Sorting State
  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  // Mobile Filter Drawer State
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Quick Price Tiers
  const priceTiers = [
    { label: 'Under NPR 1,000', min: undefined, max: 1000 },
    { label: 'NPR 1,000 - 3,000', min: 1000, max: 3000 },
    { label: 'NPR 3,000 - 8,000', min: 3000, max: 8000 },
    { label: 'Over NPR 8,000', min: 8000, max: undefined },
  ];

  const handleApplyPriceRange = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const minVal = minPriceInput.trim() !== '' ? Number(minPriceInput) : undefined;
    const maxVal = maxPriceInput.trim() !== '' ? Number(maxPriceInput) : undefined;
    setAppliedMinPrice(minVal !== undefined && !isNaN(minVal) ? minVal : undefined);
    setAppliedMaxPrice(maxVal !== undefined && !isNaN(maxVal) ? maxVal : undefined);
  };

  const handleClearFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice(undefined);
    setAppliedMaxPrice(undefined);
    setInStockOnly(false);
    setMinRating(undefined);
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (appliedMinPrice !== undefined || appliedMaxPrice !== undefined ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (minRating !== undefined ? 1 : 0);

  // Execute Search & Filter Engine
  const searchResult = useMemo(() => {
    const filters: SearchFilters = {
      categories: selectedCategories,
      brands: selectedBrands,
      minPrice: appliedMinPrice,
      maxPrice: appliedMaxPrice,
      inStockOnly,
      minRating,
    };
    return executeSearch(products, query, filters, sortBy);
  }, [
    products,
    query,
    selectedCategories,
    selectedBrands,
    appliedMinPrice,
    appliedMaxPrice,
    inStockOnly,
    minRating,
    sortBy,
  ]);

  // Suggested trending items when no results match
  const trendingItems = useMemo(() => {
    return products.filter((p) => p.isBestSeller || p.isFeatured).slice(0, 8);
  }, [products]);

  // Toggle helpers
  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  return (
    <div className="w-full pb-16">
      {/* 1. Daraz-Style Breadcrumb Bar */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 py-3 mb-3 border-b border-slate-200">
        <button
          onClick={onNavigateHome}
          className="hover:text-red-600 transition-colors cursor-pointer font-medium"
        >
          Home
        </button>
        <ChevronRight size={14} className="text-slate-400" />
        <span className="text-slate-600">Search</span>
        <ChevronRight size={14} className="text-slate-400" />
        <span className="font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-md">
          "{query || 'All Products'}"
        </span>
      </nav>

      {/* 2. Search Summary Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>
              {query.trim()
                ? `Search results for "${query.trim()}"`
                : 'All Products Catalog'}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-2">
            <span>
              <strong className="text-red-600 font-bold font-mono">
                {searchResult.totalMatches}
              </strong>{' '}
              {searchResult.totalMatches === 1 ? 'item found' : 'items found'}
              {query.trim() ? ` for "${query.trim()}"` : ''}
            </span>
            {searchResult.suggestedCorrection && (
              <span className="text-xs text-slate-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Did you mean:{' '}
                <button
                  onClick={() => onSearchChange(searchResult.suggestedCorrection!)}
                  className="font-bold text-red-600 underline cursor-pointer"
                >
                  {searchResult.suggestedCorrection}
                </button>
              </span>
            )}
          </p>
        </div>

        {/* Mobile Filter & Sort Triggers */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-300 py-2 px-3 rounded-xl text-xs font-bold text-slate-700 shadow-xs cursor-pointer"
          >
            <Filter size={15} className="text-red-600" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 bg-red-600 text-white rounded-full text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex-1 relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full bg-white border border-slate-300 py-2 px-3 rounded-xl text-xs font-bold text-slate-700 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="relevance">Best Match</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Main Search Grid Layout: Sidebar Filters (Left) + Results (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-6 items-start">
        {/* DESKTOP FILTER SIDEBAR (Left 1 col) */}
        <aside className="hidden md:block col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-red-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Filters
              </h3>
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={handleClearFilters}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Availability Toggle */}
          <div className="border-b border-slate-100 pb-5">
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-xs font-bold text-slate-800 group-hover:text-red-600 transition-colors">
                In Stock Only
              </span>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Category Filter */}
          {searchResult.availableCategories.length > 0 && (
            <div className="border-b border-slate-100 pb-5 space-y-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Categories
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {searchResult.availableCategories.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.name);
                  return (
                    <label
                      key={cat.name}
                      onClick={() => toggleCategory(cat.name)}
                      className="flex items-center justify-between text-xs text-slate-700 hover:text-slate-900 cursor-pointer group select-none"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            isChecked
                              ? 'bg-red-600 border-red-600 text-white'
                              : 'border-slate-300 bg-white group-hover:border-slate-400'
                          }`}
                        >
                          {isChecked && <Check size={12} strokeWidth={3} />}
                        </div>
                        <span className="truncate">{cat.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-600">
                        ({cat.count})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Brand Filter */}
          {searchResult.availableBrands.length > 0 && (
            <div className="border-b border-slate-100 pb-5 space-y-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Brands
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {searchResult.availableBrands.map((brand) => {
                  const isChecked = selectedBrands.includes(brand.name);
                  return (
                    <label
                      key={brand.name}
                      onClick={() => toggleBrand(brand.name)}
                      className="flex items-center justify-between text-xs text-slate-700 hover:text-slate-900 cursor-pointer group select-none"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            isChecked
                              ? 'bg-red-600 border-red-600 text-white'
                              : 'border-slate-300 bg-white group-hover:border-slate-400'
                          }`}
                        >
                          {isChecked && <Check size={12} strokeWidth={3} />}
                        </div>
                        <span className="truncate">{brand.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-600">
                        ({brand.count})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Range Filter */}
          <div className="border-b border-slate-100 pb-5 space-y-3">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Price Range ({settings.currencySymbol || 'NPR'})
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
              />
            </div>
            <button
              onClick={() => handleApplyPriceRange()}
              className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              Apply Price
            </button>

            {/* Quick Price Buttons */}
            <div className="pt-2 flex flex-wrap gap-1.5">
              {priceTiers.map((tier) => (
                <button
                  key={tier.label}
                  onClick={() => {
                    setMinPriceInput(tier.min ? String(tier.min) : '');
                    setMaxPriceInput(tier.max ? String(tier.max) : '');
                    setAppliedMinPrice(tier.min);
                    setAppliedMaxPrice(tier.max);
                  }}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    appliedMinPrice === tier.min && appliedMaxPrice === tier.max
                      ? 'bg-red-50 border-red-500 text-red-700 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Rating Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Rating
            </h4>
            <div className="space-y-1.5">
              {[4, 3, 2].map((stars) => (
                <button
                  key={stars}
                  onClick={() => setMinRating(minRating === stars ? undefined : stars)}
                  className={`w-full flex items-center justify-between text-xs p-1.5 rounded-lg transition-colors cursor-pointer ${
                    minRating === stars
                      ? 'bg-amber-50 text-amber-900 font-bold border border-amber-300'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                      />
                    ))}
                    <span className="text-slate-700 text-xs ml-1 font-medium">& up</span>
                  </div>
                  {minRating === stars && <Check size={14} className="text-amber-600" />}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* SEARCH RESULTS AREA (Right 3-4 cols) */}
        <section className="col-span-1 md:col-span-3 lg:col-span-4 space-y-5">
          {/* Top Sort Controls Bar (Desktop) */}
          <div className="hidden md:flex items-center justify-between bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Sort By:</span>
              <div className="flex items-center gap-1">
                {[
                  { id: 'relevance', label: 'Best Match' },
                  { id: 'price_asc', label: 'Price: Low to High' },
                  { id: 'price_desc', label: 'Price: High to Low' },
                  { id: 'newest', label: 'Newest Arrivals' },
                  { id: 'rating', label: 'Rating' },
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSortBy(option.id as SortOption)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      sortBy === option.id
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs font-medium text-slate-500">
              Showing <strong className="text-slate-800">{searchResult.items.length}</strong> items
            </div>
          </div>

          {/* Active Filter Chips Bar */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-100/70 p-2.5 rounded-2xl border border-slate-200">
              <span className="text-xs font-bold text-slate-600 ml-1">Active Filters:</span>
              {selectedCategories.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium shadow-xs"
                >
                  <span>{c}</span>
                  <button
                    onClick={() => toggleCategory(c)}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {selectedBrands.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium shadow-xs"
                >
                  <span>{b}</span>
                  <button
                    onClick={() => toggleBrand(b)}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {(appliedMinPrice !== undefined || appliedMaxPrice !== undefined) && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium shadow-xs">
                  <span>
                    Price: {settings.currencySymbol}{' '}
                    {appliedMinPrice !== undefined ? appliedMinPrice : 0} –{' '}
                    {appliedMaxPrice !== undefined ? appliedMaxPrice : 'Any'}
                  </span>
                  <button
                    onClick={() => {
                      setMinPriceInput('');
                      setMaxPriceInput('');
                      setAppliedMinPrice(undefined);
                      setAppliedMaxPrice(undefined);
                    }}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium shadow-xs">
                  <span>In Stock Only</span>
                  <button
                    onClick={() => setInStockOnly(false)}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {minRating !== undefined && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium shadow-xs">
                  <span>{minRating}★ & above</span>
                  <button
                    onClick={() => setMinRating(undefined)}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              <button
                onClick={handleClearFilters}
                className="text-xs font-bold text-red-600 hover:underline ml-auto pr-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Product Grid or Friendly Empty State */}
          {searchResult.items.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {searchResult.items.map(({ product }) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencySymbol={settings.currencySymbol}
                  onSelect={(p) => onSelectProduct(p)}
                  onAddToCart={(p) => onAddToCart(p)}
                />
              ))}
            </div>
          ) : (
            /* DARAZ-STYLE FRIENDLY NO-RESULTS EXPERIENCE */
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-6 shadow-xs">
              <div className="w-20 h-20 mx-auto rounded-full bg-red-50 flex items-center justify-center text-red-500">
                <PackageX size={42} strokeWidth={1.5} />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-black text-slate-900">
                  No matches found for "{query}"
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  We couldn't find any products matching your search terms. Please check your spelling or try different keywords.
                </p>
              </div>

              {/* Helpful Tips */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 max-w-lg mx-auto text-left text-xs space-y-1.5 text-slate-600">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500" />
                  Helpful Search Suggestions:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Check your query for spelling errors or typos.</li>
                  <li>Use more general terms (e.g. "phone cover", "headphones", "watch").</li>
                  <li>Try searching for brand names such as Redmi, JBL, boAt, or Baseus.</li>
                  <li>Clear some filters to broaden your search results.</li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset Active Filters
                </button>
                <button
                  onClick={onNavigateHome}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
                >
                  Return to Home Catalog
                </button>
              </div>
            </div>
          )}

          {/* "You May Also Like" / Trending in Nepal recommendation shelf */}
          {trendingItems.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <TrendingUp size={18} className="text-red-600" />
                    <span>Popular & Trending in Nepal</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Hand-picked top-selling gadgets with direct doorstep delivery
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                {trendingItems.map((prod) => (
                  <ProductCard
                    key={`trending-${prod.id}`}
                    product={prod}
                    currencySymbol={settings.currencySymbol}
                    onSelect={(p) => onSelectProduct(p)}
                    onAddToCart={(p) => onAddToCart(p)}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* MOBILE FILTER MODAL DRAWER */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 backdrop-blur-xs md:hidden animate-in fade-in duration-200">
          <div className="bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-slate-50">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-red-600" />
                <h3 className="text-base font-black text-slate-900">
                  Filter Products
                </h3>
              </div>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* In Stock */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">In Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-5 h-5 text-red-600 rounded border-slate-300 focus:ring-red-500"
                />
              </div>

              {/* Categories */}
              {searchResult.availableCategories.length > 0 && (
                <div className="space-y-3 pb-4 border-b border-slate-100">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Categories
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {searchResult.availableCategories.map((cat) => {
                      const isChecked = selectedCategories.includes(cat.name);
                      return (
                        <button
                          key={cat.name}
                          onClick={() => toggleCategory(cat.name)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-red-50 border-red-500 text-red-700'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <span className="text-[10px] opacity-75 font-mono">({cat.count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Brands */}
              {searchResult.availableBrands.length > 0 && (
                <div className="space-y-3 pb-4 border-b border-slate-100">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Brands
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {searchResult.availableBrands.map((brand) => {
                      const isChecked = selectedBrands.includes(brand.name);
                      return (
                        <button
                          key={brand.name}
                          onClick={() => toggleBrand(brand.name)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-red-50 border-red-500 text-red-700'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{brand.name}</span>
                          <span className="text-[10px] opacity-75 font-mono">({brand.count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Range */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Price Range ({settings.currencySymbol || 'NPR'})
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3 shrink-0">
              <button
                onClick={handleClearFilters}
                className="flex-1 py-3 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-xl"
              >
                Reset
              </button>
              <button
                onClick={() => {
                  handleApplyPriceRange();
                  setIsMobileFilterOpen(false);
                }}
                className="flex-1 py-3 text-xs font-bold text-white bg-red-600 rounded-xl shadow-xs"
              >
                Apply Filters ({searchResult.totalMatches})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
