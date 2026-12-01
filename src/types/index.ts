export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number; // selling price
  originalPrice?: number; // original crossed-out price
  discountPercent?: number; // e.g. 50
  sku: string;
  stock: number;
  rating: number; // e.g. 4.5
  reviewCount: number; // e.g. 120
  images: string[];
  colors?: string[]; // e.g. ['#111827', '#ffffff', '#2563eb']
  isFlashSale?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameNepali: string;
  icon?: string;
  image?: string;
  color?: string;
  itemCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface FlashSale {
  id: string;
  title: string;
  subtitle: string;
  productIds: string[];
  discountType: 'percentage' | 'fixed';
  discountValue: number; // e.g. 50
  productSpecificDiscounts?: Record<string, number>;
  startDate: string;
  endDate: string; // ISO string for live countdown
  bannerImage?: string;
  matchedBannerId?: string;
  status: 'draft' | 'active' | 'paused' | 'ended';
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  headlineNepali?: string;
  discountBadge?: string; // e.g. "50% OFF" or "UP TO 50% OFF"
  buttonText: string;
  buttonLink?: string;
  linkType: 'category' | 'product' | 'flash_sale' | 'custom';
  targetId?: string;
  desktopImage: string;
  mobileImage?: string;
  displayPosition: 'hero' | 'top_promo' | 'middle_carousel' | 'sidebar';
  order: number;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string; // e.g. "KHOJAU10"
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  validUntil: string;
  usageLimit: number;
  timesUsed: number;
  isActive: boolean;
  applicableCategory?: string;
}

export interface UserAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: 'customer' | 'admin';
  addresses?: UserAddress[];
  createdAt: string;
}

export interface OrderCustomer {
  fullName: string;
  phoneNumber: string;
  deliveryAddress: string;
  city: string;
  province?: string;
  email?: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  color?: string;
  image: string;
}

export interface Order {
  id: string; // e.g. "KH2026102701"
  userId?: string;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: 'esewa' | 'khalti' | 'bank_qr' | 'cod';
  paymentStatus: 'pending' | 'verifying' | 'paid' | 'failed' | 'cod_pending';
  orderStatus: 'placed' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentReference?: string;
  createdAt: string;
  paidAt?: string;
  timeline: {
    title: string;
    description: string;
    timestamp: string;
    completed: boolean;
  }[];
}

export interface PaymentGatewayConfig {
  esewa: {
    enabled: boolean;
    merchantId: string;
    merchantName: string;
    qrImageUrl?: string;
    instructions: string;
  };
  khalti: {
    enabled: boolean;
    merchantId: string;
    merchantName: string;
    qrImageUrl?: string;
    instructions: string;
  };
  bankQr: {
    enabled: boolean;
    bankName: string;
    accountName: string;
    accountNumber: string;
    qrImageUrl?: string;
    instructions: string;
  };
  cod: {
    enabled: boolean;
    minOrderAmount: number;
    fee: number;
    instructions: string;
  };
}

export interface WebsiteContent {
  announcementText: string;
  searchPlaceholder: string;
  hero50OffHeadline: string;
  hero50OffSubtitle: string;
  hero50OffBadge: string;
  flashSaleHeading: string;
  flashSaleSubtitle: string;
  featuredHeading: string;
  popularHeading: string;
  newArrivalsHeading: string;
  categoriesHeading: string;
  emptyCartTitle: string;
  emptyCartMessage: string;
  orderSuccessTitle: string;
  orderSuccessMessage: string;
  footerAboutText: string;
  faqs: Array<{ q: string; a: string }>;
}

export interface HomepageSections {
  showAnnouncementBar: boolean;
  showHeroSlider: boolean;
  showCategoryGrid: boolean;
  showFlashSale: boolean;
  showFeatured: boolean;
  showPopular: boolean;
  showNewArrivals: boolean;
  showNewsletter: boolean;
}

export interface BrandingSettings {
  primaryColor: string; // e.g. '#e11d48' or '#dc2626'
  websiteName: string;
  tagline: string;
  logoUrl?: string;
  useMascotLogo: boolean;
}

export interface StoreSettings {
  storeName: string;
  storeNameNepali: string;
  slogan: string;
  sloganNepali: string;
  phone: string;
  email: string;
  address: string;
  currencySymbol: string;
  currencyCode: string;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  enableWelcomeAnimation: boolean;
  welcomeDurationSeconds: number;
  aiAssistantEnabled: boolean;
  aiAssistantModel: string;
  aiWelcomeMessage: string;
  allowGuestCheckout: boolean;
  flashSaleNotice: string;
  content: WebsiteContent;
  homepageSections: HomepageSections;
  branding: BrandingSettings;
}

export interface LibraryImage {
  id: string;
  title: string;
  category: string;
  url: string;
  thumbnailUrl: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedProducts?: Product[];
  actionLink?: {
    type: 'product' | 'category' | 'flash_sale';
    targetId: string;
    label: string;
  };
}
