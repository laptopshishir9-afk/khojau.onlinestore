import React, { useState, useEffect } from 'react';
import { Navbar } from './components/common/Navbar.tsx';
import { MobileBottomNav } from './components/common/MobileBottomNav.tsx';
import { Footer } from './components/common/Footer.tsx';
import { WelcomeScreen } from './components/welcome/WelcomeScreen.tsx';
import { HeroBannerSlider } from './components/home/HeroBannerSlider.tsx';
import { CategoryGrid } from './components/home/CategoryGrid.tsx';
import { FlashSaleSection } from './components/home/FlashSaleSection.tsx';
import { ProductCard } from './components/products/ProductCard.tsx';
import { ProductDetailModal } from './components/products/ProductDetailModal.tsx';
import { CartDrawer } from './components/cart/CartDrawer.tsx';
import { CheckoutModal } from './components/checkout/CheckoutModal.tsx';
import { PaymentModal } from './components/payment/PaymentModal.tsx';
import { ThankYouModal } from './components/order/ThankYouModal.tsx';
import { OrderTrackingModal } from './components/order/OrderTrackingModal.tsx';
import { KhojauSathi } from './components/ai/KhojauSathi.tsx';
import { AuthModal } from './components/account/AuthModal.tsx';
import { CustomerDashboardModal } from './components/account/CustomerDashboardModal.tsx';
import { SearchResultsPage } from './components/search/SearchResultsPage.tsx';
import { AdminKhojauPage } from './components/admin/AdminKhojauPage.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import {
  Product,
  Category,
  CartItem,
  FlashSale,
  Banner,
  Coupon,
  Order,
  StoreSettings,
  PaymentGatewayConfig,
  LibraryImage,
  OrderCustomer,
  User,
} from './types/index.ts';

export default function App() {
  // Navigation / Route Handling (supporting /adminkhojau direct route & /search)
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname);
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('q') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      try {
        const params = new URLSearchParams(window.location.search);
        setSearchQuery(params.get('q') || '');
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    try {
      const parsedUrl = new URL(path, window.location.origin);
      setCurrentPath(parsedUrl.pathname);
      const q = parsedUrl.searchParams.get('q') || '';
      setSearchQuery(q);
    } catch {
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    setSearchQuery(trimmed);
    if (trimmed) {
      navigateTo(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigateTo('/');
    }
  };

  // App-wide Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [libraryImages, setLibraryImages] = useState<LibraryImage[]>([]);

  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'KHOJAU NEPAL (खोजौँ नेपाल)',
    storeNameNepali: 'खोजौँ नेपाल',
    slogan: 'KHOJAU NEPAL — खोजौँ, रोजौँ, बचाऔँ!',
    sloganNepali: 'खोजौँ, रोजौँ, बचाऔँ!',
    phone: '+977-9867000000',
    email: 'support@khojaunepal.com',
    address: 'Kathmandu & Butwal, Nepal',
    currencySymbol: 'NPR',
    currencyCode: 'NPR',
    freeDeliveryThreshold: 3000,
    standardDeliveryFee: 100,
    enableWelcomeAnimation: true,
    welcomeDurationSeconds: 2.8,
    aiAssistantEnabled: true,
    aiAssistantModel: 'gemini-3.8-flash',
    aiWelcomeMessage: 'नमस्ते! म खोजौँ नेपाल साथी (KHOJAU NEPAL Sathi)...',
    allowGuestCheckout: true,
    flashSaleNotice: '⚡ सीमित अवधिको लागि मात्र — आजै अर्डर गर्नुहोस् र ५०% सम्म बचत गर्नुहोस्!',
    content: {
      announcementText: '🎉 Mega Flash Sale is LIVE! Flat 50% OFF on Audio, Smartwatches & Tech Accessories across Nepal! Use Code: KHOJAU50',
      searchPlaceholder: 'Search for products, brands, headphones, watches...',
      hero50OffHeadline: 'Mega Flash Sale — 50% OFF Festive Deals',
      hero50OffSubtitle: 'Limited-time dhamaka offers on original headphones, smartwatches & tech accessories across Nepal!',
      hero50OffBadge: 'FLAT 50% OFF',
      flashSaleHeading: 'Flash Sale ⚡',
      flashSaleSubtitle: 'धमाका फ्ल्यास सेल — Grab before stock runs out!',
      featuredHeading: 'Featured Products',
      popularHeading: 'Popular in Nepal',
      newArrivalsHeading: 'New Arrivals',
      categoriesHeading: 'Shop by Category',
      emptyCartTitle: 'Your shopping bag is empty',
      emptyCartMessage: 'Looks like you have not added any items to your bag yet.',
      orderSuccessTitle: 'धन्यवाद! Thank you for shopping with KHOJAU NEPAL!',
      orderSuccessMessage: 'Your order has been received and is being prepared with care.',
      footerAboutText: 'KHOJAU NEPAL (खोजौँ नेपाल) is Nepal\'s trusted online destination for quality electronics, accessories, smart devices, and daily lifestyle essentials with direct doorstep delivery across all 7 provinces.',
      faqs: [],
    },
    homepageSections: {
      showAnnouncementBar: true,
      showHeroSlider: true,
      showCategoryGrid: true,
      showFlashSale: true,
      showFeatured: true,
      showPopular: true,
      showNewArrivals: true,
      showNewsletter: true,
    },
    branding: {
      primaryColor: '#dc2626',
      websiteName: 'KHOJAU NEPAL (खोजौँ नेपाल)',
      tagline: 'KHOJAU NEPAL — खोजौँ, रोजौँ, बचाऔँ!',
      useMascotLogo: true,
    },
  });

  const [paymentGateways, setPaymentGateways] = useState<PaymentGatewayConfig>({
    esewa: {
      enabled: true,
      merchantId: '9867000001',
      merchantName: 'KHOJAU NEPAL Digital Store Nepal',
      instructions: 'Open eSewa, scan dynamic QR, verify order amount, and tap "I Have Paid".',
    },
    khalti: {
      enabled: true,
      merchantId: '9800000001',
      merchantName: 'KHOJAU NEPAL Online Services',
      instructions: 'Open Khalti, scan dynamic QR, confirm amount with MPIN.',
    },
    bankQr: {
      enabled: true,
      bankName: 'NIC ASIA Bank Ltd / Fonepay',
      accountName: 'KHOJAU NEPAL ONLINE COMMERCE PVT LTD',
      accountNumber: '2441050012345001',
      instructions: 'Scan with any mobile banking app across Nepal.',
    },
    cod: {
      enabled: true,
      minOrderAmount: 500,
      fee: 0,
      instructions: 'Pay cash upon delivery at your doorstep.',
    },
  });

  // Customer Account Session
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('khojau_customer_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [customerDashboardOpen, setCustomerDashboardOpen] = useState(false);

  // UI Flow State
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    return !sessionStorage.getItem('khojau_welcomed');
  });

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'all' | 'featured' | 'bestseller' | 'new_arrival'>('all');
  const [mobileNavTab, setMobileNavTab] = useState<'home' | 'categories' | 'wishlist' | 'orders' | 'account'>('home');

  // Modals & Panels
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activePaymentOrder, setActivePaymentOrder] = useState<Order | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [trackOrderModalOpen, setTrackOrderModalOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState<string>('');

  // Cart & Wishlist State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('khojau_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('khojau_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

  // Sync cart & wishlist to storage
  useEffect(() => {
    localStorage.setItem('khojau_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('khojau_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Fetch initial store data from backend API
  const loadInitialData = async () => {
    try {
      const res = await fetch('/api/initial-data');
      if (res.ok) {
        const data = await res.json();
        if (data.products) setProducts(data.products);
        if (data.categories) setCategories(data.categories);
        if (data.flashSales) setFlashSales(data.flashSales);
        if (data.banners) setBanners(data.banners);
        if (data.coupons) setCoupons(data.coupons);
        if (data.settings) setSettings(data.settings);
        if (data.paymentGateways) setPaymentGateways(data.paymentGateways);
        if (data.libraryImages) setLibraryImages(data.libraryImages);
      }
    } catch (err) {
      console.warn('Initial data load warning:', err);
    }

    try {
      const ordersRes = await fetch('/api/orders');
      if (ordersRes.ok) {
        const orderList = await ordersRes.json();
        setOrders(orderList);
      }
    } catch {}
  };

  useEffect(() => {
    loadInitialData();

    // 1. Live SSE Sync with Backend Single-Source-of-Truth
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events');
      eventSource.addEventListener('sync', () => {
        loadInitialData();
      });
      eventSource.onmessage = () => {
        loadInitialData();
      };
      eventSource.onerror = () => {
        // SSE handles reconnection automatically
      };
    } catch (e) {
      console.warn('SSE initialization error:', e);
    }

    // 2. Window focus & visibility revalidation
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadInitialData();
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', loadInitialData);

    // 3. Fallback polling interval every 8s for rock-solid cross-device sync
    const pollInterval = setInterval(() => {
      loadInitialData();
    }, 8000);

    return () => {
      if (eventSource) {
        eventSource.close();
      }
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', loadInitialData);
      clearInterval(pollInterval);
    };
  }, []);

  // Customer Auth Handlers
  const handleAuthSuccess = (user: User, token: string) => {
    setCurrentUser(user);
    localStorage.setItem('khojau_customer_session', JSON.stringify(user));
    localStorage.setItem('khojau_customer_token', token);
    setAuthModalOpen(false);
  };

  const handleCustomerLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('khojau_customer_session');
    localStorage.removeItem('khojau_customer_token');
    setCustomerDashboardOpen(false);
  };

  // Cart Handlers
  const handleAddToCart = (product: Product, quantity = 1, selectedColor?: string) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedColor === selectedColor
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedColor: selectedColor || product.colors?.[0] }];
      }
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.includes(product.id) ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );
  };

  const handleApplyCoupon = async (code: string) => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedCoupon({ code: data.code, discount: data.discount });
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch {
      return { success: false, message: 'Failed to validate coupon' };
    }
  };

  // Order & Pricing Calculation
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const deliveryFee = subtotal >= settings.freeDeliveryThreshold || subtotal === 0 ? 0 : settings.standardDeliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handleSubmitOrder = async (customer: OrderCustomer, paymentMethod: 'esewa' | 'khalti' | 'bank_qr' | 'cod') => {
    const orderPayload = {
      userId: currentUser?.id,
      customer,
      items: cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        originalPrice: item.product.originalPrice,
        quantity: item.quantity,
        color: item.selectedColor,
        image: item.product.images[0],
      })),
      subtotal,
      discount,
      couponCode: appliedCoupon?.code,
      deliveryFee,
      totalAmount: total,
      paymentMethod,
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });

    if (res.ok) {
      const newOrder: Order = await res.json();
      setIsCheckoutOpen(false);
      handleClearCart();
      loadInitialData();

      if (paymentMethod === 'cod') {
        setConfirmedOrder(newOrder);
      } else {
        setActivePaymentOrder(newOrder);
      }
    } else {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit order');
    }
  };

  // Filter products for storefront display
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === 'All' || p.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'featured' && p.isFeatured) ||
      (activeTab === 'bestseller' && p.isBestSeller) ||
      (activeTab === 'new_arrival' && p.isNewArrival);

    return matchesCategory && matchesSearch && matchesTab;
  });

  // Featured Products
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);
  // Popular Products
  const popularProducts = products.filter((p) => p.isBestSeller).slice(0, 4);
  // New Arrivals
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  // ROUTE: Dedicated Admin Portal at /adminkhojau (Part 6)
  if (currentPath === '/adminkhojau') {
    return (
      <AdminKhojauPage
        products={products}
        categories={categories}
        flashSales={flashSales}
        banners={banners}
        coupons={coupons}
        orders={orders}
        settings={settings}
        paymentGateways={paymentGateways}
        libraryImages={libraryImages}
        onRefreshData={loadInitialData}
        onExitToStore={() => navigateTo('/')}
      />
    );
  }

  // STOREFRONT APPLICATION
  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800 font-sans selection:bg-red-600 selection:text-white">
      {/* 1. Full-Screen Animated Welcome Screen */}
      {showWelcome && settings.enableWelcomeAnimation && (
        <WelcomeScreen
          duration={settings.welcomeDurationSeconds || 2.8}
          onComplete={() => {
            sessionStorage.setItem('khojau_welcomed', 'true');
            setShowWelcome(false);
          }}
        />
      )}

      {/* 2. Top Navigation Bar with Slim Announcement Bar & Account Menu */}
      <Navbar
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        wishlistCount={wishlist.length}
        currentUser={currentUser}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => {
          setActiveCategory('All');
          setActiveTab('all');
        }}
        onOpenAuth={(mode) => {
          setAuthInitialMode(mode);
          setAuthModalOpen(true);
        }}
        onOpenCustomerDashboard={() => setCustomerDashboardOpen(true)}
        onOpenTrackOrder={() => setTrackOrderModalOpen(true)}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setMobileNavTab('home');
          if (currentPath.startsWith('/search') || searchQuery) {
            handleSearch('');
          }
        }}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        onSearch={handleSearch}
        products={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
        settings={settings}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8 space-y-8 md:space-y-12">
        {/* VIEW 1: DEDICATED SEARCH RESULTS PAGE (Daraz-style: Hides all homepage banners) */}
        {currentPath.startsWith('/search') || searchQuery.trim().length > 0 ? (
          <SearchResultsPage
            query={searchQuery}
            products={products}
            settings={settings}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onAddToCart={(p) => handleAddToCart(p)}
            onNavigateHome={() => handleSearch('')}
            onSearchChange={(newQ) => handleSearch(newQ)}
          />
        ) : mobileNavTab === 'categories' ? (
          /* MOBILE VIEW 2: CATEGORIES ONLY TAB */
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-red-50 to-rose-50 p-6 rounded-3xl border border-red-100">
              <h2 className="text-xl font-black text-slate-900">
                Shop by Category (सबै श्रेणीहरू)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Everything you need, all in one place 🛍️
              </p>
            </div>
            <CategoryGrid
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setMobileNavTab('home');
              }}
            />
          </div>
        ) : mobileNavTab === 'wishlist' ? (
          /* MOBILE VIEW 2: WISHLIST VIEW */
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">
              Your Wishlist ({wishlist.length})
            </h2>
            {wishlist.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-xs">
                <p className="text-sm font-semibold text-slate-500">
                  Your wishlist is empty. Tap the heart icon on any product to save it!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {products
                  .filter((p) => wishlist.includes(p.id))
                  .map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currencySymbol={settings.currencySymbol}
                      onSelect={(p) => setSelectedProduct(p)}
                      onAddToCart={(p) => handleAddToCart(p)}
                    />
                  ))}
              </div>
            )}
          </div>
        ) : (
          /* MAIN HOMEPAGE CONTENT */
          <>
            {/* 3. Hero Promotional Banner & 50% OFF Slider */}
            {settings.homepageSections?.showHeroSlider !== false && (
              <HeroBannerSlider
                banners={banners}
                onCtaClick={(banner) => {
                  if (banner.linkType === 'flash_sale') {
                    const flashElem = document.getElementById('flash-sale-section');
                    if (flashElem) flashElem.scrollIntoView({ behavior: 'smooth' });
                  } else if (banner.targetId) {
                    setActiveCategory(banner.targetId);
                  }
                }}
              />
            )}

            {/* 4. Quick Category Icons Grid */}
            {settings.homepageSections?.showCategoryGrid !== false && (
              <CategoryGrid
                categories={categories}
                activeCategory={activeCategory}
                onSelectCategory={(cat) => setActiveCategory(cat)}
              />
            )}

            {/* 5. Flash Sale Section with LIVE Countdown */}
            {settings.homepageSections?.showFlashSale !== false && flashSales.length > 0 && (
              <div id="flash-sale-section">
                <FlashSaleSection
                  flashSale={flashSales[0]}
                  products={products}
                  currencySymbol={settings.currencySymbol}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => handleAddToCart(p)}
                  onViewAllFlashSale={() => {
                    setActiveCategory('All');
                    setActiveTab('all');
                  }}
                />
              </div>
            )}

            {/* 6. Featured Products Section */}
            {settings.homepageSections?.showFeatured !== false && featuredProducts.length > 0 && activeCategory === 'All' && !searchQuery && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span>{settings.content?.featuredHeading || 'Featured Products'}</span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">Handpicked</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Top-rated items backed by warranty & authentic quality</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('featured')}
                    className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currencySymbol={settings.currencySymbol}
                      onSelect={(p) => setSelectedProduct(p)}
                      onAddToCart={(p) => handleAddToCart(p)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 7. Comprehensive Product Showcase Catalog */}
            <section id="catalog-section" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    {activeCategory === 'All' ? 'Explore Store Catalog' : activeCategory}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {filteredProducts.length} items available with instant delivery across Nepal
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all', label: 'All Products' },
                    { id: 'featured', label: 'Featured' },
                    { id: 'bestseller', label: 'Best Sellers' },
                    { id: 'new_arrival', label: 'New Arrivals' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Cards Grid */}
              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 shadow-xs">
                  <p className="text-base font-bold text-slate-700">No items found matching your filters</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try resetting filters or searching for another tech accessory.
                  </p>
                  <button
                    onClick={() => {
                      setActiveCategory('All');
                      setSearchQuery('');
                      setActiveTab('all');
                    }}
                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 cursor-pointer shadow-sm"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currencySymbol={settings.currencySymbol}
                      onSelect={(p) => setSelectedProduct(p)}
                      onAddToCart={(p) => handleAddToCart(p)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* 8. Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(p, qty, color) => handleAddToCart(p, qty, color)}
          onBuyNow={(p, qty, color) => {
            handleAddToCart(p, qty, color);
            setIsCheckoutOpen(true);
          }}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onToggleWishlist={(p) => handleToggleWishlist(p)}
        />
      )}

      {/* 9. Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={() => setAppliedCoupon(null)}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
        standardDeliveryFee={settings.standardDeliveryFee}
      />

      {/* 10. Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        subtotal={subtotal}
        discount={discount}
        deliveryFee={deliveryFee}
        total={total}
        couponCode={appliedCoupon?.code}
        paymentGateways={paymentGateways}
        onSubmitOrder={handleSubmitOrder}
      />

      {/* 11. Dynamic Payment Modal for Nepal QR */}
      {activePaymentOrder && (
        <PaymentModal
          order={activePaymentOrder}
          paymentGateways={paymentGateways}
          onPaymentSuccess={(confirmed) => {
            setActivePaymentOrder(null);
            setConfirmedOrder(confirmed);
          }}
          onBackToCart={() => {
            setActivePaymentOrder(null);
            setIsCartOpen(true);
          }}
        />
      )}

      {/* 12. Order Confirmation / Thank You Screen */}
      {confirmedOrder && (
        <ThankYouModal
          order={confirmedOrder}
          onTrackOrder={(orderId) => {
            setConfirmedOrder(null);
            setTrackOrderId(orderId);
            setTrackOrderModalOpen(true);
          }}
          onContinueShopping={() => setConfirmedOrder(null)}
        />
      )}

      {/* 13. Order Tracking Modal */}
      <OrderTrackingModal
        isOpen={trackOrderModalOpen}
        onClose={() => {
          setTrackOrderModalOpen(false);
          setTrackOrderId('');
        }}
        initialOrderId={trackOrderId}
        allOrders={orders}
      />

      {/* 14. Floating Khojau Sathi AI Assistant */}
      {settings.aiAssistantEnabled && (
        <KhojauSathi
          onSelectProduct={(p) => setSelectedProduct(p)}
          onAddToCart={(p) => handleAddToCart(p)}
          onOpenAdmin={() => navigateTo('/adminkhojau')}
        />
      )}

      {/* 15. Customer Authentication Modal (Login / Register / Forgot) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authInitialMode}
      />

      {/* 16. Customer Dashboard Modal (Profile & Live Orders) */}
      {currentUser && (
        <CustomerDashboardModal
          isOpen={customerDashboardOpen}
          onClose={() => setCustomerDashboardOpen(false)}
          user={currentUser}
          onLogout={handleCustomerLogout}
          onOpenTrackOrder={(orderId) => {
            setCustomerDashboardOpen(false);
            setTrackOrderId(orderId);
            setTrackOrderModalOpen(true);
          }}
          onOpenCart={() => {
            setCustomerDashboardOpen(false);
            setIsCartOpen(true);
          }}
        />
      )}

      {/* 17. Store Footer */}
      <Footer
        settings={settings}
        onOpenTrackOrder={() => setTrackOrderModalOpen(true)}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          window.scrollTo({ top: 300, behavior: 'smooth' });
        }}
      />

      {/* 18. Mobile Bottom Navigation */}
      <MobileBottomNav
        currentTab={mobileNavTab}
        onTabChange={(tab) => {
          setMobileNavTab(tab);
          if (tab === 'home') {
            if (currentPath.startsWith('/search') || searchQuery) {
              handleSearch('');
            }
          } else if (tab === 'orders') {
            setTrackOrderModalOpen(true);
          } else if (tab === 'account') {
            if (currentUser) {
              setCustomerDashboardOpen(true);
            } else {
              setAuthInitialMode('login');
              setAuthModalOpen(true);
            }
          }
        }}
        wishlistCount={wishlist.length}
      />
    </div>
  );
}
