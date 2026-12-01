import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { EventEmitter } from 'events';
import {
  Product,
  Category,
  FlashSale,
  Banner,
  Coupon,
  Order,
  PaymentGatewayConfig,
  StoreSettings,
  LibraryImage,
  User,
  WebsiteContent,
  HomepageSections,
  BrandingSettings,
} from '../src/types/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DatabaseSchema {
  settings: StoreSettings;
  paymentGateways: PaymentGatewayConfig;
  products: Product[];
  categories: Category[];
  flashSales: FlashSale[];
  banners: Banner[];
  coupons: Coupon[];
  orders: Order[];
  users: Array<User & { passwordHash: string; salt: string }>;
  libraryImages: LibraryImage[];
  adminUsername: string;
  adminPasswordHash: string;
  adminSalt: string;
  adminTokens: string[];
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, actualSalt, 1000, 64, 'sha256').toString('hex');
  return { hash, salt: actualSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const check = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha256').toString('hex');
  return check === hash;
}

const defaultCategories: Category[] = [
  { id: 'cat-electronics', name: 'Electronics', nameNepali: 'इलेक्ट्रोनिक्स', icon: 'Headphones', color: 'bg-red-50 text-red-600', itemCount: 18 },
  { id: 'cat-accessories', name: 'Accessories', nameNepali: 'एसेसरिज', icon: 'Watch', color: 'bg-rose-50 text-rose-600', itemCount: 24 },
  { id: 'cat-mobiles', name: 'Mobiles & Tablets', nameNepali: 'मोबाइल र ट्याब्लेट', icon: 'Smartphone', color: 'bg-amber-50 text-amber-600', itemCount: 12 },
  { id: 'cat-laptops', name: 'Laptops & Computers', nameNepali: 'ल्यापटप र कम्प्युटर', icon: 'Laptop', color: 'bg-blue-50 text-blue-600', itemCount: 9 },
  { id: 'cat-fashion', name: 'Fashion & Clothing', nameNepali: 'फेसन र पहिरन', icon: 'Shirt', color: 'bg-purple-50 text-purple-600', itemCount: 32 },
  { id: 'cat-home', name: 'Home & Living', nameNepali: 'घरायसी', icon: 'Home', color: 'bg-emerald-50 text-emerald-600', itemCount: 15 },
  { id: 'cat-beauty', name: 'Beauty & Personal Care', nameNepali: 'ब्युटी र केयर', icon: 'Sparkles', color: 'bg-pink-50 text-pink-600', itemCount: 20 },
  { id: 'cat-sports', name: 'Sports & Outdoors', nameNepali: 'खेलकुद', icon: 'Dumbbell', color: 'bg-teal-50 text-teal-600', itemCount: 11 },
];

const defaultProducts: Product[] = [
  {
    id: 'prod-jbl-tune510',
    name: 'JBL Wireless Headphones (Tune 510BT)',
    category: 'Electronics',
    description: 'Pure Bass Sound with 40-hour battery life, quick 5-minute charge for 2 hours playback, lightweight foldable design, and hands-free microphone calls.',
    price: 1999, // 50% discount from 3999
    originalPrice: 3999,
    discountPercent: 50,
    sku: 'JBL-T510-BLK',
    stock: 45,
    rating: 4.8,
    reviewCount: 142,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=700&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700&q=80',
    ],
    colors: ['#111827', '#ffffff', '#2563eb'],
    isFlashSale: true,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-amazfit-bip5',
    name: 'Amazfit Bip 5 Smartwatch with Alexa',
    category: 'Accessories',
    description: '1.91" Ultra-large high-res display, Bluetooth phone calling, 4 satellite positioning systems, 120+ sports modes, 10-day battery life, and 24H health monitoring.',
    price: 4999,
    originalPrice: 9999,
    discountPercent: 50,
    sku: 'AMZ-BIP5-BLK',
    stock: 28,
    rating: 4.6,
    reviewCount: 98,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=80',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=700&q=80',
    ],
    colors: ['#18181b', '#f59e0b', '#3b82f6'],
    isFlashSale: true,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-nike-court-vision',
    name: 'Nike Court Vision Low Casual Sneakers',
    category: 'Fashion & Clothing',
    description: 'Fast-break style of 80s basketball meets the fast-paced culture of modern game. Crisp upper with stitched overlays inspired by hook-shot look.',
    price: 2999,
    originalPrice: 5999,
    discountPercent: 50,
    sku: 'NIKE-CVL-WHT',
    stock: 19,
    rating: 4.5,
    reviewCount: 76,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=700&q=80',
    ],
    colors: ['#ffffff', '#000000'],
    isFlashSale: true,
    isFeatured: true,
    isBestSeller: false,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-anker-powerbank',
    name: 'Anker PowerCore 20000mAh Fast Charging Power Bank',
    category: 'Accessories',
    description: 'Ultra-high capacity 20,000mAh battery with PowerIQ 3.0 20W PD output. Charges iPhone 15 up to 4.5 times and Samsung Galaxy S24 up to 3.8 times.',
    price: 2250,
    originalPrice: 4500,
    discountPercent: 50,
    sku: 'ANK-PC20K-PD',
    stock: 60,
    rating: 4.9,
    reviewCount: 210,
    images: [
      'https://images.unsplash.com/photo-1609592424367-9694ce2d2572?w=700&q=80',
      'https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=700&q=80',
    ],
    colors: ['#0f172a', '#e2e8f0'],
    isFlashSale: true,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-baseus-65w-gan',
    name: 'Baseus 65W GaN Fast Charger 3-Port (2C+1U)',
    category: 'Accessories',
    description: 'GaN5 Pro fast charging technology. Charge your laptop, tablet, and smartphone simultaneously with intelligent power allocation.',
    price: 1600,
    originalPrice: 3200,
    discountPercent: 50,
    sku: 'BAS-65W-GAN',
    stock: 35,
    rating: 4.7,
    reviewCount: 145,
    images: [
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&q=80',
    ],
    colors: ['#111827', '#ffffff'],
    isFlashSale: false,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-boat-stone-350',
    name: 'boAt Stone 350 10W Portable Bluetooth Speaker',
    category: 'Electronics',
    description: '10W stereo sound, IPX7 water resistance, 12 hours playtime, TWS dual speaker pairing feature, and rugged shockproof silicone exterior.',
    price: 1599,
    originalPrice: 3199,
    discountPercent: 50,
    sku: 'BOAT-ST350-BLU',
    stock: 42,
    rating: 4.6,
    reviewCount: 89,
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700&q=80',
    ],
    colors: ['#1d4ed8', '#111827', '#dc2626'],
    isFlashSale: true,
    isFeatured: false,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-logitech-mx3s',
    name: 'Logitech MX Master 3S Wireless Performance Mouse',
    category: 'Electronics',
    description: '8000 DPI any-surface tracking, quiet click switches, MagSpeed electromagnetic scrolling, USB-C fast recharging.',
    price: 7250,
    originalPrice: 14500,
    discountPercent: 50,
    sku: 'LOG-MX3S-GRY',
    stock: 14,
    rating: 4.9,
    reviewCount: 340,
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=700&q=80',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=700&q=80',
    ],
    colors: ['#1e293b', '#94a3b8'],
    isFlashSale: false,
    isFeatured: true,
    isBestSeller: false,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-magsafe-case-ip15',
    name: 'Baseus Crystal Clear Magnetic Phone Case (iPhone / Galaxy)',
    category: 'Accessories',
    description: 'Military-grade anti-drop protection, anti-yellowing German Bayer polycarbonate, built-in strong magnets for MagSafe charging.',
    price: 600,
    originalPrice: 1200,
    discountPercent: 50,
    sku: 'BAS-MG-CLR',
    stock: 80,
    rating: 4.6,
    reviewCount: 65,
    images: [
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=700&q=80',
    ],
    colors: ['#e2e8f0', '#1e293b'],
    isFlashSale: false,
    isFeatured: false,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-redmi-a3-matte-cover',
    name: 'Redmi A3 Translucent Shockproof Matte Mobile Cover',
    category: 'Mobiles & Tablets',
    description: 'Precision laser-cut mobile cover tailored for Xiaomi Redmi A3. Anti-fingerprint frosted matte acrylic back with soft TPU shock-absorbing bumper edges and 0.8mm raised camera guard.',
    price: 350,
    originalPrice: 650,
    discountPercent: 46,
    sku: 'RDM-A3-CVR-MAT',
    stock: 120,
    rating: 4.6,
    reviewCount: 84,
    images: [
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=700&q=80',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&q=80',
    ],
    colors: ['#111827', '#0284c7', '#16a34a'],
    isFlashSale: true,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-redmi-a3-leather-flip',
    name: 'Redmi A3 Premium Leather Wallet Flip Mobile Cover with Card Slot',
    category: 'Mobiles & Tablets',
    description: 'Vintage PU leather folio cover for Redmi A3 with built-in magnetic closure, hands-free kickstand for video watching, and 3 RFID-blocking card slots.',
    price: 499,
    originalPrice: 850,
    discountPercent: 41,
    sku: 'RDM-A3-FLP-BRN',
    stock: 45,
    rating: 4.7,
    reviewCount: 42,
    images: [
      'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=700&q=80',
    ],
    colors: ['#78350f', '#0f172a'],
    isFlashSale: false,
    isFeatured: true,
    isBestSeller: false,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-redmi-a3-clear-bumper',
    name: 'Redmi A3 Electroplated Edge Ultra-Clear TPU Phone Case Cover',
    category: 'Mobiles & Tablets',
    description: 'Non-yellowing crystal clear flexible silicone case with luxury electroplated borders, responsive tactile buttons, and airbag corner drop resistance.',
    price: 299,
    originalPrice: 500,
    discountPercent: 40,
    sku: 'RDM-A3-CLR-GLD',
    stock: 150,
    rating: 4.4,
    reviewCount: 68,
    images: [
      'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700&q=80',
    ],
    colors: ['#e2e8f0', '#eab308', '#1e293b'],
    isFlashSale: true,
    isFeatured: false,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-redmi-a3-phone',
    name: 'Xiaomi Redmi A3 Smartphone (3GB RAM / 64GB Storage)',
    category: 'Mobiles & Tablets',
    description: 'Premium halo glass back design, 6.71" 90Hz smooth eye-care display, 5000mAh massive battery with Type-C 10W charging, Octa-Core Helio G36 processor.',
    price: 11999,
    originalPrice: 12999,
    discountPercent: 8,
    sku: 'XIA-RDM-A3-64',
    stock: 25,
    rating: 4.5,
    reviewCount: 110,
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff0252a?w=700&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700&q=80',
    ],
    colors: ['#0f172a', '#15803d', '#38bdf8'],
    isFlashSale: false,
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  }
];

const defaultBanners: Banner[] = [
  {
    id: 'banner-50off-mega',
    title: 'Mega Flash Sale — 50% OFF Festive Deals',
    subtitle: 'Limited-Time Dhamaka Offers on Original Headphones, Smartwatches & Tech Accessories across Nepal!',
    headlineNepali: 'चाडपर्व उत्सव, अफरै अफर!',
    discountBadge: 'FLAT 50% OFF',
    buttonText: 'Shop 50% Off Deals →',
    buttonLink: '#flash-sale-section',
    linkType: 'flash_sale',
    targetId: 'flash-sale-50off',
    desktopImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85',
    mobileImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=85',
    displayPosition: 'hero',
    order: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'banner-audio-immersion',
    title: 'Pure Acoustic Immersion & Bass',
    subtitle: 'Premium Over-Ear Headphones and Portable Waterproof Speakers with 1-Year Brand Warranty.',
    headlineNepali: 'संगीतको नयाँ अनुभूति!',
    discountBadge: 'UP TO 50% OFF',
    buttonText: 'Explore Audio Gadgets →',
    buttonLink: '#catalog-section',
    linkType: 'category',
    targetId: 'Electronics',
    desktopImage: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1400&q=85',
    displayPosition: 'hero',
    order: 2,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'banner-smart-wearables',
    title: 'Smart Wearables & Health Trackers',
    subtitle: 'AMOLED Fitness Watches, Long Battery Life, Heart Rate & GPS with Free Delivery.',
    headlineNepali: 'स्वस्थ र स्मार्ट जीवनशैली!',
    discountBadge: 'SPECIAL OFFER',
    buttonText: 'View Smartwatches →',
    buttonLink: '#catalog-section',
    linkType: 'category',
    targetId: 'Accessories',
    desktopImage: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022?w=1400&q=85',
    displayPosition: 'hero',
    order: 3,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
];

const defaultFlashSale: FlashSale = {
  id: 'flash-sale-50off',
  title: 'Biggest Deals, Lowest Prices! Limited time only 🎁',
  subtitle: 'धमाका फ्ल्यास सेल — सबैभन्दा भारी ५०% छुट!',
  productIds: ['prod-jbl-tune510', 'prod-amazfit-bip5', 'prod-nike-court-vision', 'prod-anker-powerbank', 'prod-boat-stone-350'],
  discountType: 'percentage',
  discountValue: 50,
  productSpecificDiscounts: {
    'prod-jbl-tune510': 50,
    'prod-amazfit-bip5': 50,
    'prod-nike-court-vision': 50,
    'prod-anker-powerbank': 50,
    'prod-boat-stone-350': 50,
  },
  startDate: new Date().toISOString(),
  endDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
  bannerImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85',
  matchedBannerId: 'banner-50off-mega',
  status: 'active',
  createdAt: new Date().toISOString(),
};

const defaultWebsiteContent: WebsiteContent = {
  announcementText: '🔥 चाडपर्व उत्सव: Flat 50% Off on Flash Deals! Free delivery over NPR 3,000 anywhere in Nepal 🇳🇵',
  searchPlaceholder: 'Search for products, brands, and categories...',
  hero50OffHeadline: 'Mega Flash Sale — 50% OFF Festive Deals',
  hero50OffSubtitle: 'Limited-Time Dhamaka Offers on Original Headphones, Smartwatches & Tech Accessories across Nepal!',
  hero50OffBadge: 'FLAT 50% OFF',
  flashSaleHeading: 'Flash Sale (धमाका फ्ल्यास सेल)',
  flashSaleSubtitle: 'Top trending tech products at verified half-price discounts!',
  featuredHeading: 'Featured Products',
  popularHeading: 'Popular Tech & Accessories',
  newArrivalsHeading: 'New Arrivals',
  categoriesHeading: 'Shop by Category',
  emptyCartTitle: 'Your cart is empty',
  emptyCartMessage: 'Browse our trending collection and add items to your bag!',
  orderSuccessTitle: 'धन्यवाद! Thank You for Shopping with KHOJAU NEPAL!',
  orderSuccessMessage: 'Your order has been recorded successfully. Our team will verify your payment and dispatch your package promptly.',
  footerAboutText: 'KHOJAU NEPAL (खोजौँ नेपाल) is Nepal’s premier online shopping destination for genuine tech gadgets, accessories, and lifestyle products with dynamic eSewa/Khalti QR payments and verified brand warranties.',
  faqs: [
    { q: 'How long does delivery take in Nepal?', a: 'Orders within Kathmandu Valley and Butwal are delivered within 1–2 days. Delivery to other major cities and districts across all 7 provinces takes 2–4 business days.' },
    { q: 'What payment methods do you accept?', a: 'We accept instant scan-and-pay with eSewa, Khalti Digital Wallet, any bank mobile banking via Fonepay QR, and Cash on Delivery (COD).' },
    { q: 'What is your warranty and return policy?', a: 'All tech products are 100% genuine with official brand warranties. We offer a 7-day hassle-free replacement policy for manufacturing defects.' },
    { q: 'Is delivery free?', a: 'Yes! All orders above NPR 3,000 enjoy 100% Free Delivery anywhere in Nepal.' }
  ]
};

const defaultHomepageSections: HomepageSections = {
  showAnnouncementBar: true,
  showHeroSlider: true,
  showCategoryGrid: true,
  showFlashSale: true,
  showFeatured: true,
  showPopular: true,
  showNewArrivals: true,
  showNewsletter: true,
};

const defaultBranding: BrandingSettings = {
  primaryColor: '#dc2626',
  websiteName: 'KHOJAU NEPAL',
  tagline: 'KHOJAU NEPAL — खोजौँ, रोजौँ, बचाऔँ!',
  logoUrl: '',
  useMascotLogo: true,
};

const defaultSettings: StoreSettings = {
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
  aiWelcomeMessage: 'नमस्ते! म खोजौँ नेपाल साथी (KHOJAU NEPAL Sathi)। म तपाईंलाई नेपालभरिका उत्कृष्ट अफर र उत्पादन खोज्न मद्दत गर्न सक्छु।',
  allowGuestCheckout: true,
  flashSaleNotice: '⚡ सीमित अवधिको लागि मात्र — आजै अर्डर गर्नुहोस् र भारी ५०% बचत गर्नुहोस्!',
  content: defaultWebsiteContent,
  homepageSections: defaultHomepageSections,
  branding: defaultBranding,
};

const defaultPaymentGateways: PaymentGatewayConfig = {
  esewa: {
    enabled: true,
    merchantId: '9867000001',
    merchantName: 'KHOJAU NEPAL Store Nepal',
    instructions: '1. Open eSewa app. 2. Scan the dynamic QR code with order reference. 3. Confirm amount. 4. Tap "I Have Paid" below.',
  },
  khalti: {
    enabled: true,
    merchantId: '9800000001',
    merchantName: 'KHOJAU NEPAL Digital Commerce',
    instructions: '1. Open Khalti Digital Wallet. 2. Scan QR or transfer to merchant ID. 3. Tap "I Have Paid".',
  },
  bankQr: {
    enabled: true,
    bankName: 'NIC ASIA Bank Ltd / Fonepay',
    accountName: 'KHOJAU NEPAL COMMERCE PVT LTD',
    accountNumber: '2441050012345001',
    instructions: 'Scan with any mobile banking app across Nepal (NIC Asia, Nabil, Global IME, etc.). Enter order ID in remarks.',
  },
  cod: {
    enabled: true,
    minOrderAmount: 500,
    fee: 0,
    instructions: 'Pay cash to the courier agent upon doorstep delivery.',
  }
};

class Database {
  private data: DatabaseSchema;
  private emitter = new EventEmitter();

  constructor() {
    this.data = this.loadDatabase();
  }

  onDatabaseChange(callback: () => void) {
    this.emitter.on('change', callback);
  }

  removeDatabaseListener(callback: () => void) {
    this.emitter.off('change', callback);
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(fileContent);

        // Compute / migrate admin credentials securely (ensure hash is PBKDF2 128-char hex)
        const storedHash = parsed.adminPasswordHash;
        const isProperHash = typeof storedHash === 'string' && /^[a-f0-9]{128}$/i.test(storedHash);
        const migrated = isProperHash
          ? { hash: storedHash, salt: parsed.adminSalt }
          : hashPassword(typeof storedHash === 'string' && storedHash.length > 0 ? storedHash : 'Shishir@khojau');

        return {
          settings: {
            ...defaultSettings,
            ...(parsed.settings || {}),
            content: { ...defaultWebsiteContent, ...(parsed.settings?.content || {}) },
            homepageSections: { ...defaultHomepageSections, ...(parsed.settings?.homepageSections || {}) },
            branding: { ...defaultBranding, ...(parsed.settings?.branding || {}) },
          },
          paymentGateways: { ...defaultPaymentGateways, ...(parsed.paymentGateways || {}) },
          products: (() => {
            const existing = parsed.products || [];
            const existingIds = new Set(existing.map((p: Product) => p.id));
            const missingDefaults = defaultProducts.filter((p) => !existingIds.has(p.id));
            return [...existing, ...missingDefaults];
          })(),
          categories: parsed.categories?.length ? parsed.categories : defaultCategories,
          flashSales: parsed.flashSales?.length ? parsed.flashSales : [defaultFlashSale],
          banners: parsed.banners?.length ? parsed.banners : defaultBanners,
          coupons: parsed.coupons?.length ? parsed.coupons : [],
          orders: parsed.orders?.length ? parsed.orders : [],
          users: parsed.users || [],
          libraryImages: parsed.libraryImages?.length ? parsed.libraryImages : [],
          adminUsername: parsed.adminUsername || 'admin@khojau.com',
          adminPasswordHash: migrated.hash,
          adminSalt: migrated.salt,
          adminTokens: parsed.adminTokens || [],
        };
      }
    } catch (err) {
      console.warn('Error reading db.json, generating fresh defaults:', err);
    }

    const { hash: adminHash, salt: adminSalt } = hashPassword('Shishir@khojau');

    const fresh: DatabaseSchema = {
      settings: defaultSettings,
      paymentGateways: defaultPaymentGateways,
      products: defaultProducts,
      categories: defaultCategories,
      flashSales: [defaultFlashSale],
      banners: defaultBanners,
      coupons: [],
      orders: [],
      users: [],
      libraryImages: [],
      adminUsername: 'admin@khojau.com',
      adminPasswordHash: adminHash,
      adminSalt: adminSalt,
      adminTokens: [],
    };

    this.saveDatabase(fresh);
    return fresh;
  }

  saveDatabase(dataToSave?: DatabaseSchema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
      this.emitter.emit('change');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  // --- Customer Authentication & Accounts ---
  registerUser(fullName: string, email: string, password: string, phoneNumber?: string): { user: User; token: string } {
    const cleanEmail = email.trim().toLowerCase();
    const existing = this.data.users.find(u => u.email === cleanEmail);
    if (existing) {
      throw new Error('An account with this email address already exists. Please log in.');
    }

    const { hash, salt } = hashPassword(password);
    const id = `user-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newUser: User = {
      id,
      fullName: fullName.trim(),
      email: cleanEmail,
      phoneNumber: phoneNumber?.trim(),
      role: 'customer',
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    this.data.users.push({
      ...newUser,
      passwordHash: hash,
      salt,
    });

    const token = crypto.randomBytes(32).toString('hex');
    this.saveDatabase();

    return { user: newUser, token };
  }

  loginUser(emailOrPhone: string, password: string): { user: User; token: string } {
    const clean = emailOrPhone.trim().toLowerCase();
    const found = this.data.users.find(u => u.email === clean || u.phoneNumber === clean);
    if (!found) {
      throw new Error('No account found with this email or phone number.');
    }

    const valid = verifyPassword(password, found.passwordHash, found.salt);
    if (!valid) {
      throw new Error('Incorrect password. Please try again or use Forgot Password.');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const { passwordHash, salt, ...safeUser } = found;

    return { user: safeUser, token };
  }

  getUserById(id: string): User | null {
    const found = this.data.users.find(u => u.id === id);
    if (!found) return null;
    const { passwordHash, salt, ...safeUser } = found;
    return safeUser;
  }

  updateUserProfile(id: string, updates: Partial<User>): User | null {
    const index = this.data.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    const current = this.data.users[index];
    this.data.users[index] = {
      ...current,
      fullName: updates.fullName || current.fullName,
      phoneNumber: updates.phoneNumber || current.phoneNumber,
      addresses: updates.addresses || current.addresses,
    };
    this.saveDatabase();
    const { passwordHash, salt, ...safeUser } = this.data.users[index];
    return safeUser;
  }

  // --- Admin Authentication ---
  verifyAdmin(usernameOrEmail: string, password: string): { valid: boolean; token?: string } {
    const isUserMatch = usernameOrEmail.toLowerCase().trim() === this.data.adminUsername.toLowerCase() ||
                        usernameOrEmail.toLowerCase().trim() === 'admin' ||
                        usernameOrEmail.toLowerCase().trim() === 'admin@khojau.com';

    // Strictly verify against stored PBKDF2 hash ('admin' is never accepted for login)
    const isPassMatch = verifyPassword(password, this.data.adminPasswordHash, this.data.adminSalt);

    if (isPassMatch && isUserMatch) {
      const token = `adm_${crypto.randomBytes(24).toString('hex')}`;
      this.data.adminTokens.push(token);
      // Keep max 10 tokens
      if (this.data.adminTokens.length > 10) {
        this.data.adminTokens.shift();
      }
      this.saveDatabase();
      return { valid: true, token };
    }

    return { valid: false };
  }

  isAuthorizedAdmin(tokenOrPassword?: string): boolean {
    if (!tokenOrPassword) return false;
    if (this.data.adminTokens.includes(tokenOrPassword)) return true;
    return verifyPassword(tokenOrPassword, this.data.adminPasswordHash, this.data.adminSalt);
  }

  // Verify current password specifically for the password-changing moment.
  // Supports 'admin' as an emergency recovery keyword ONLY during password change.
  verifyCurrentAdminPasswordForChange(currentPassword: string): boolean {
    if (!currentPassword) return false;
    if (currentPassword === 'admin') return true;
    return verifyPassword(currentPassword, this.data.adminPasswordHash, this.data.adminSalt);
  }

  updateAdminCredentials(newUsername?: string, newPassword?: string) {
    if (newUsername && newUsername.trim()) {
      this.data.adminUsername = newUsername.trim().toLowerCase();
    }
    if (newPassword) {
      const { hash, salt } = hashPassword(newPassword);
      this.data.adminPasswordHash = hash;
      this.data.adminSalt = salt;
    }
    this.saveDatabase();
  }

  // --- Settings & Website Content ---
  getSettings(): StoreSettings {
    return this.data.settings;
  }

  updateSettings(newSettings: Partial<StoreSettings>): StoreSettings {
    this.data.settings = {
      ...this.data.settings,
      ...newSettings,
      content: { ...this.data.settings.content, ...(newSettings.content || {}) },
      homepageSections: { ...this.data.settings.homepageSections, ...(newSettings.homepageSections || {}) },
      branding: { ...this.data.settings.branding, ...(newSettings.branding || {}) },
    };
    this.saveDatabase();
    return this.data.settings;
  }

  getPaymentGateways(): PaymentGatewayConfig {
    return this.data.paymentGateways;
  }

  updatePaymentGateways(gateways: Partial<PaymentGatewayConfig>): PaymentGatewayConfig {
    this.data.paymentGateways = { ...this.data.paymentGateways, ...gateways };
    this.saveDatabase();
    return this.data.paymentGateways;
  }

  // --- Categories ---
  getCategories(): Category[] {
    return this.data.categories;
  }

  addCategory(category: Omit<Category, 'id'>): Category {
    const id = `cat-${Date.now()}`;
    const newCat: Category = { ...category, id };
    this.data.categories.push(newCat);
    this.saveDatabase();
    return newCat;
  }

  updateCategory(id: string, updates: Partial<Category>): Category | null {
    const index = this.data.categories.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.data.categories[index] = { ...this.data.categories[index], ...updates };
    this.saveDatabase();
    return this.data.categories[index];
  }

  deleteCategory(id: string): { success: boolean; message?: string } {
    const cat = this.data.categories.find(c => c.id === id);
    if (!cat) return { success: false, message: 'Category not found' };

    // Check if category is used by products
    const inUse = this.data.products.some(p => p.category.toLowerCase() === cat.name.toLowerCase());
    if (inUse) {
      return { success: false, message: `Cannot delete "${cat.name}" because products are currently assigned to it. Reassign those products first.` };
    }

    this.data.categories = this.data.categories.filter(c => c.id !== id);
    this.saveDatabase();
    return { success: true };
  }

  // --- Products ---
  getProducts(): Product[] {
    return this.data.products;
  }

  getProductById(id: string): Product | undefined {
    return this.data.products.find(p => p.id === id);
  }

  addProduct(product: Omit<Product, 'id' | 'createdAt'>): Product {
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
    };
    this.data.products.unshift(newProduct);
    this.saveDatabase();
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Product>): Product | null {
    const index = this.data.products.findIndex(p => p.id === id);
    if (index === -1) return null;
    this.data.products[index] = { ...this.data.products[index], ...updates };
    this.saveDatabase();
    return this.data.products[index];
  }

  deleteProduct(id: string): boolean {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter(p => p.id !== id);
    if (this.data.products.length !== initialLen) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // --- Banners ---
  getBanners(): Banner[] {
    return this.data.banners.sort((a, b) => a.order - b.order);
  }

  addBanner(banner: Omit<Banner, 'id' | 'createdAt'>): Banner {
    const newBanner: Banner = {
      ...banner,
      id: `banner-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.banners.push(newBanner);
    this.saveDatabase();
    return newBanner;
  }

  updateBanner(id: string, updates: Partial<Banner>): Banner | null {
    const index = this.data.banners.findIndex(b => b.id === id);
    if (index === -1) return null;
    this.data.banners[index] = { ...this.data.banners[index], ...updates };
    this.saveDatabase();
    return this.data.banners[index];
  }

  deleteBanner(id: string): boolean {
    const initialLen = this.data.banners.length;
    this.data.banners = this.data.banners.filter(b => b.id !== id);
    if (this.data.banners.length !== initialLen) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // --- Flash Sales ---
  getFlashSales(): FlashSale[] {
    return this.data.flashSales;
  }

  addFlashSale(flashSale: Omit<FlashSale, 'id' | 'createdAt'>): FlashSale {
    const newSale: FlashSale = {
      ...flashSale,
      id: `flash-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.flashSales.unshift(newSale);
    this.saveDatabase();
    return newSale;
  }

  updateFlashSale(id: string, updates: Partial<FlashSale>): FlashSale | null {
    const index = this.data.flashSales.findIndex(f => f.id === id);
    if (index === -1) return null;
    this.data.flashSales[index] = { ...this.data.flashSales[index], ...updates };
    this.saveDatabase();
    return this.data.flashSales[index];
  }

  deleteFlashSale(id: string): boolean {
    const initialLen = this.data.flashSales.length;
    this.data.flashSales = this.data.flashSales.filter(f => f.id !== id);
    if (this.data.flashSales.length !== initialLen) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // --- Orders ---
  getOrders(): Order[] {
    return this.data.orders;
  }

  getUserOrders(userIdOrEmailOrPhone: string): Order[] {
    const clean = userIdOrEmailOrPhone.toLowerCase();
    return this.data.orders.filter(
      o => o.userId === userIdOrEmailOrPhone ||
           o.customer.email?.toLowerCase() === clean ||
           o.customer.phoneNumber === clean
    );
  }

  getOrderById(id: string): Order | undefined {
    return this.data.orders.find(o => o.id === id);
  }

  createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'timeline'>): Order {
    const orderNumber = `KH${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      ...orderData,
      id: orderNumber,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          title: 'Order Placed',
          description: `Order #${orderNumber} registered successfully`,
          timestamp: new Date().toLocaleTimeString(),
          completed: true,
        },
        {
          title: orderData.paymentMethod === 'cod' ? 'Cash on Delivery Recorded' : 'Awaiting Payment Verification',
          description: orderData.paymentMethod === 'cod' 
            ? 'Order will be settled at doorstep' 
            : 'Pending payment confirmation via gateway QR',
          timestamp: new Date().toLocaleTimeString(),
          completed: orderData.paymentMethod === 'cod',
        },
        {
          title: 'Packaging & Warehouse',
          description: 'Goods being packaged with invoice and warranty',
          timestamp: 'Next step',
          completed: false,
        },
        {
          title: 'Out for Delivery',
          description: 'Shipped to your local courier station in Nepal',
          timestamp: 'Estimated 1-3 days',
          completed: false,
        }
      ]
    };
    this.data.orders.unshift(newOrder);

    // Update stock
    for (const item of newOrder.items) {
      const prod = this.getProductById(item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    this.saveDatabase();
    return newOrder;
  }

  updateOrderStatus(id: string, status: Order['orderStatus'], paymentStatus?: Order['paymentStatus']): Order | null {
    const order = this.data.orders.find(o => o.id === id);
    if (!order) return null;
    order.orderStatus = status;
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'paid' && !order.paidAt) {
        order.paidAt = new Date().toISOString();
      }
    }
    order.timeline.push({
      title: `Status Updated: ${status.toUpperCase()}`,
      description: `Order updated by store manager`,
      timestamp: new Date().toLocaleTimeString(),
      completed: true,
    });
    this.saveDatabase();
    return order;
  }

  verifyOrderPayment(id: string, reference?: string): Order | null {
    const order = this.data.orders.find(o => o.id === id);
    if (!order) return null;
    order.paymentStatus = 'paid';
    order.paymentReference = reference || `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
    order.paidAt = new Date().toISOString();
    order.timeline.push({
      title: 'Payment Confirmed',
      description: `Payment of NPR ${order.totalAmount.toLocaleString()} verified successfully (${order.paymentMethod.toUpperCase()})`,
      timestamp: new Date().toLocaleTimeString(),
      completed: true,
    });
    this.saveDatabase();
    return order;
  }

  // --- Coupons ---
  getCoupons(): Coupon[] {
    return this.data.coupons;
  }

  getCouponByCode(code: string): Coupon | undefined {
    return this.data.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
  }

  addCoupon(coupon: Omit<Coupon, 'id' | 'timesUsed'>): Coupon {
    const newCoupon: Coupon = {
      ...coupon,
      id: `c-${coupon.code.toLowerCase()}-${Date.now()}`,
      timesUsed: 0,
    };
    this.data.coupons.unshift(newCoupon);
    this.saveDatabase();
    return newCoupon;
  }

  deleteCoupon(id: string): boolean {
    const initialLen = this.data.coupons.length;
    this.data.coupons = this.data.coupons.filter(c => c.id !== id);
    if (this.data.coupons.length !== initialLen) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // --- Library Images ---
  getLibraryImages(): LibraryImage[] {
    return this.data.libraryImages;
  }

  addLibraryImage(img: Omit<LibraryImage, 'id'>): LibraryImage {
    const newImg: LibraryImage = {
      ...img,
      id: `lib-${Date.now()}`,
    };
    this.data.libraryImages.unshift(newImg);
    this.saveDatabase();
    return newImg;
  }
}

export const db = new Database();
