import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  Zap,
  Tag,
  Image as ImageIcon,
  ShoppingBag,
  CreditCard,
  Truck,
  Settings,
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  Clock,
  Check,
  Search,
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  Flame,
  FileText,
  Palette,
  Eye,
  EyeOff,
  Lock,
  Key,
  AlertTriangle,
  Copy,
  ChevronRight,
  Filter
} from 'lucide-react';
import { MascotLogo } from '../common/MascotLogo.tsx';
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
  WebsiteContent,
  HomepageSections,
  BrandingSettings,
} from '../../types/index.ts';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  adminPassword?: string;
  adminToken?: string;
  onLogout: () => void;
  products: Product[];
  categories?: Category[];
  flashSales: FlashSale[];
  banners: Banner[];
  coupons: Coupon[];
  orders: Order[];
  settings: StoreSettings;
  paymentGateways: PaymentGatewayConfig;
  libraryImages: LibraryImage[];
  onRefreshData: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  adminPassword,
  adminToken,
  onLogout,
  products,
  categories = [],
  flashSales,
  banners,
  coupons,
  orders,
  settings,
  paymentGateways,
  libraryImages,
  onRefreshData,
}) => {
  // 14 Comprehensive Sections
  type TabKey =
    | 'dashboard'
    | 'products'
    | 'categories'
    | 'banners'
    | 'flash_sale'
    | 'homepage_sections'
    | 'website_content'
    | 'branding'
    | 'orders'
    | 'payments'
    | 'delivery'
    | 'website_settings'
    | 'security';

  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Auth Header Helper
  const getAuthHeaders = () => {
    const token = adminToken || sessionStorage.getItem('khojau_admin_token') || adminPassword || '';
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  // --- STATE FOR MANAGERS ---
  // Product State
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');

  // Category State
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Banner State
  const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [bannerPreviewDevice, setBannerPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  // Flash Sale State
  const [editingFlashSale, setEditingFlashSale] = useState<Partial<FlashSale> | null>(null);
  const [showFlashSaleModal, setShowFlashSaleModal] = useState(false);

  // Homepage Sections State
  const [sectionsForm, setSectionsForm] = useState<HomepageSections>({
    showAnnouncementBar: settings.homepageSections?.showAnnouncementBar ?? true,
    showHeroSlider: settings.homepageSections?.showHeroSlider ?? true,
    showCategoryGrid: settings.homepageSections?.showCategoryGrid ?? true,
    showFlashSale: settings.homepageSections?.showFlashSale ?? true,
    showFeatured: settings.homepageSections?.showFeatured ?? true,
    showPopular: settings.homepageSections?.showPopular ?? true,
    showNewArrivals: settings.homepageSections?.showNewArrivals ?? true,
    showNewsletter: settings.homepageSections?.showNewsletter ?? true,
  });

  // Website Content State
  const [contentForm, setContentForm] = useState<WebsiteContent>({
    announcementText: settings.content?.announcementText || '🎉 Mega Flash Sale is LIVE! Flat 50% OFF on Audio, Smartwatches & Tech Accessories across Nepal! Use Code: KHOJAU50',
    searchPlaceholder: settings.content?.searchPlaceholder || 'Search for products, brands, headphones, watches...',
    hero50OffHeadline: settings.content?.hero50OffHeadline || 'Mega Flash Sale — 50% OFF Festive Deals',
    hero50OffSubtitle: settings.content?.hero50OffSubtitle || 'Limited-time dhamaka offers on original headphones, smartwatches & tech accessories across Nepal!',
    hero50OffBadge: settings.content?.hero50OffBadge || 'FLAT 50% OFF',
    flashSaleHeading: settings.content?.flashSaleHeading || 'Flash Sale ⚡',
    flashSaleSubtitle: settings.content?.flashSaleSubtitle || 'धमाका फ्ल्यास सेल — Grab before stock runs out!',
    featuredHeading: settings.content?.featuredHeading || 'Featured Products',
    popularHeading: settings.content?.popularHeading || 'Popular in Nepal',
    newArrivalsHeading: settings.content?.newArrivalsHeading || 'New Arrivals',
    categoriesHeading: settings.content?.categoriesHeading || 'Shop by Category',
    emptyCartTitle: settings.content?.emptyCartTitle || 'Your shopping bag is empty',
    emptyCartMessage: settings.content?.emptyCartMessage || 'Looks like you have not added any items to your bag yet.',
    orderSuccessTitle: settings.content?.orderSuccessTitle || 'धन्यवाद! Thank you for shopping with Khojau!',
    orderSuccessMessage: settings.content?.orderSuccessMessage || 'Your order has been received and is being prepared with care.',
    footerAboutText: settings.content?.footerAboutText || 'Khojau (खोजौँ) is Nepal\'s trusted online destination for quality electronics, accessories, smart devices, and daily lifestyle essentials with direct doorstep delivery across all 7 provinces.',
    faqs: settings.content?.faqs || [
      { q: 'How do I track my order?', a: 'Click on Track Order in the header, enter your order number, and see real-time updates.' },
      { q: 'What payment methods are supported?', a: 'We accept eSewa, Khalti, Bank Mobile Banking QR (Fonepay/NIC Asia), and Cash on Delivery.' },
      { q: 'What is your delivery coverage?', a: 'We deliver door-to-door across all major cities and 7 provinces in Nepal.' },
    ],
  });

  // Branding State
  const [brandingForm, setBrandingForm] = useState<BrandingSettings>({
    primaryColor: settings.branding?.primaryColor || '#dc2626',
    websiteName: settings.branding?.websiteName || settings.storeName || 'Khojau (खोजौँ)',
    tagline: settings.branding?.tagline || settings.slogan || 'Khojau — खोजौँ, रोजौँ, बचाऔँ!',
    logoUrl: settings.branding?.logoUrl || '',
    useMascotLogo: settings.branding?.useMascotLogo ?? true,
  });

  // General & Delivery Settings State
  const [settingsForm, setSettingsForm] = useState<StoreSettings>({ ...settings });
  const [paymentForm, setPaymentForm] = useState<PaymentGatewayConfig>({ ...paymentGateways });

  // Security Credentials State
  const [adminUsernameInput, setAdminUsernameInput] = useState('');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Orders Filter State
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState<string>('');

  if (!isOpen) return null;

  // --- API HANDLERS ---

  // 1. Save Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) {
      showNotification('Product name and price are required.', 'error');
      return;
    }

    try {
      const isNew = !editingProduct.id;
      const url = isNew ? '/api/products' : `/api/products/${editingProduct.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...editingProduct,
          price: Number(editingProduct.price),
          originalPrice: editingProduct.originalPrice ? Number(editingProduct.originalPrice) : undefined,
          stock: Number(editingProduct.stock ?? 15),
          discountPercent: editingProduct.discountPercent ? Number(editingProduct.discountPercent) : 0,
          images: editingProduct.images?.length ? editingProduct.images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'],
          sku: editingProduct.sku || `KH-${Math.floor(1000 + Math.random() * 9000)}`,
          adminPassword,
        }),
      });

      if (res.ok) {
        showNotification(isNew ? 'Product created successfully!' : 'Product updated!');
        setShowProductModal(false);
        setEditingProduct(null);
        await onRefreshData();
      } else {
        const err = await res.json();
        showNotification(err.error || 'Failed to save product.', 'error');
      }
    } catch {
      showNotification('Network connection error.', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ adminPassword }),
      });
      if (res.ok) {
        showNotification('Product deleted successfully.');
        await onRefreshData();
      }
    } catch {
      showNotification('Failed to delete product.', 'error');
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    try {
      const { id, createdAt, ...rest } = product;
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...rest,
          name: `${product.name} (Copy)`,
          sku: `KH-${Math.floor(1000 + Math.random() * 9000)}`,
          adminPassword,
        }),
      });
      if (res.ok) {
        showNotification('Product duplicated.');
        await onRefreshData();
      }
    } catch {
      showNotification('Failed to duplicate product.', 'error');
    }
  };

  // 2. Category Handlers
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) {
      showNotification('Category name is required.', 'error');
      return;
    }

    try {
      const isNew = !editingCategory.id;
      const url = isNew ? '/api/categories' : `/api/categories/${editingCategory.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: editingCategory.name,
          nameNepali: editingCategory.nameNepali || editingCategory.name,
          icon: editingCategory.icon || 'Package',
          color: editingCategory.color || 'bg-red-50 text-red-600',
          adminPassword,
        }),
      });

      if (res.ok) {
        showNotification(isNew ? 'Category created!' : 'Category updated!');
        setShowCategoryModal(false);
        setEditingCategory(null);
        await onRefreshData();
      } else {
        const err = await res.json();
        showNotification(err.error || 'Failed to save category.', 'error');
      }
    } catch {
      showNotification('Network connection error.', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ adminPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification('Category deleted.');
        await onRefreshData();
      } else {
        showNotification(data.message || 'Cannot delete category in use.', 'error');
      }
    } catch {
      showNotification('Failed to delete category.', 'error');
    }
  };

  // 3. Banner Handlers
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner?.title || !editingBanner?.desktopImage) {
      showNotification('Banner title and image URL are required.', 'error');
      return;
    }

    try {
      const isNew = !editingBanner.id;
      const url = isNew ? '/api/banners' : `/api/banners/${editingBanner.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...editingBanner,
          buttonText: editingBanner.buttonText || 'Shop Now →',
          displayPosition: editingBanner.displayPosition || 'hero',
          order: Number(editingBanner.order || 1),
          isActive: editingBanner.isActive !== false,
          adminPassword,
        }),
      });

      if (res.ok) {
        showNotification(isNew ? 'Banner created!' : 'Banner updated!');
        setShowBannerModal(false);
        setEditingBanner(null);
        await onRefreshData();
      } else {
        showNotification('Failed to save banner.', 'error');
      }
    } catch {
      showNotification('Network error saving banner.', 'error');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ adminPassword }),
      });
      if (res.ok) {
        showNotification('Banner removed.');
        await onRefreshData();
      }
    } catch {
      showNotification('Failed to delete banner.', 'error');
    }
  };

  // 4. Flash Sale Handlers
  const handleSaveFlashSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFlashSale?.title || !editingFlashSale?.productIds?.length) {
      showNotification('Please provide a title and select at least 1 product.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/flash-sales', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...editingFlashSale,
          discountType: editingFlashSale.discountType || 'percentage',
          discountValue: Number(editingFlashSale.discountValue || 50),
          endDate: editingFlashSale.endDate || new Date(Date.now() + 48 * 3600000).toISOString(),
          status: 'active',
          adminPassword,
        }),
      });

      if (res.ok) {
        showNotification('Flash Sale updated and live!');
        setShowFlashSaleModal(false);
        setEditingFlashSale(null);
        await onRefreshData();
      } else {
        showNotification('Failed to update flash sale.', 'error');
      }
    } catch {
      showNotification('Network error.', 'error');
    }
  };

  // 5. Global Settings / Homepage / Content / Branding / Payments Save
  const handleSaveGlobalConfiguration = async (sectionName: string, updatedSettingsPartial: Partial<StoreSettings>) => {
    try {
      const payloadSettings = {
        ...settingsForm,
        ...updatedSettingsPartial,
      };

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          adminPassword,
          settings: payloadSettings,
          paymentGateways: paymentForm,
        }),
      });

      if (res.ok) {
        setSettingsForm(payloadSettings);
        showNotification(`${sectionName} saved successfully!`);
        await onRefreshData();
      } else {
        showNotification(`Failed to save ${sectionName}.`, 'error');
      }
    } catch {
      showNotification('Failed to connect to server.', 'error');
    }
  };

  // 6. Order Status Update
  const handleUpdateOrderStatus = async (orderId: string, orderStatus: string, paymentStatus?: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          orderStatus,
          paymentStatus,
          adminPassword,
        }),
      });

      if (res.ok) {
        showNotification(`Order ${orderId} updated to ${orderStatus}.`);
        await onRefreshData();
      } else {
        showNotification('Failed to update order status.', 'error');
      }
    } catch {
      showNotification('Network error updating order.', 'error');
    }
  };

  // 7. Security Credentials Update (Change Password)
  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPasswordInput) {
      showNotification('Please enter your current password.', 'error');
      return;
    }
    if (!adminPasswordInput) {
      showNotification('Please enter a new password.', 'error');
      return;
    }
    if (adminPasswordInput !== confirmPasswordInput) {
      showNotification('New password and confirm new password must be the same.', 'error');
      return;
    }
    if (adminPasswordInput.length < 6) {
      showNotification('New password must be at least 6 characters long.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newUsername: adminUsernameInput || undefined,
          newPassword: adminPasswordInput,
          confirmPassword: confirmPasswordInput,
          adminPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showNotification('Admin password updated successfully! Please use your new password on next login.');
        setCurrentPasswordInput('');
        setAdminPasswordInput('');
        setConfirmPasswordInput('');
      } else {
        showNotification(data.error || 'Failed to update password.', 'error');
      }
    } catch {
      showNotification('Network error while updating password.', 'error');
    }
  };

  // Calculated Metrics
  const totalRevenue = orders
    .filter((o) => o.paymentStatus === 'paid' || o.orderStatus === 'delivered')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = orders.filter((o) => o.orderStatus === 'placed' || o.paymentStatus === 'verifying');

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
    const matchesSearch = !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.orderStatus === orderStatusFilter;
    const matchesSearch = !orderSearch ||
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer.fullName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer.phoneNumber.includes(orderSearch);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-950 font-sans text-slate-100 overflow-hidden">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-600 text-white border border-emerald-500'
              : 'bg-red-600 text-white border border-red-500'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* SIDEBAR NAVIGATION (14 Sections) */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MascotLogo size="md" showText={false} />
            <div>
              <h1 className="text-sm font-black text-white tracking-wide">KHOJAU NEPAL Admin</h1>
              <span className="text-[10px] text-red-400 font-semibold uppercase tracking-wider">Control Center</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1 text-xs font-semibold custom-scrollbar">
          {[
            { id: 'dashboard', label: '1. Dashboard Overview', icon: LayoutDashboard },
            { id: 'products', label: '2. Product Manager', icon: Package, badge: products.length },
            { id: 'categories', label: '3. Category Manager', icon: Layers, badge: categories.length },
            { id: 'banners', label: '4. Banner & 50% OFF', icon: ImageIcon, badge: banners.length },
            { id: 'flash_sale', label: '5. Flash Sale Manager', icon: Zap, badge: 'Live' },
            { id: 'homepage_sections', label: '6. Homepage Sections', icon: Monitor },
            { id: 'website_content', label: '7. Website Content', icon: FileText },
            { id: 'branding', label: '8. Logo & Branding', icon: Palette },
            { id: 'orders', label: '9. Orders & Customers', icon: ShoppingBag, badge: pendingOrders.length > 0 ? `${pendingOrders.length} new` : orders.length },
            { id: 'payments', label: '10. Payment Gateways', icon: CreditCard },
            { id: 'delivery', label: '11. Delivery Settings', icon: Truck },
            { id: 'website_settings', label: '12. Website Settings', icon: Settings },
            { id: 'security', label: '13. Admin Security', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabKey)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm font-bold'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                      isActive ? 'bg-red-800 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions (Section 14: Logout) */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
          >
            <span>Return to Storefront</span>
            <ExternalLink size={14} />
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-xs font-bold text-red-400 border border-red-900/50 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>14. Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        {/* Top Header */}
        <header className="h-14 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">KHOJAU NEPAL CMS</span>
            <ChevronRight size={14} className="text-slate-600" />
            <h2 className="text-sm font-black text-white capitalize">
              {activeTab.replace('_', ' ')}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Store: <strong className="text-white">{settings.currencySymbol}</strong> Currency
            </span>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'security'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Key size={13} />
              <span>Change Password</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Exit Dashboard
            </button>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 lg:p-8 space-y-6">

          {/* SECTION 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
                  <span className="text-xs text-slate-400 font-medium">Total Paid Revenue</span>
                  <div className="text-2xl font-black text-red-500 font-mono mt-1">
                    {settings.currencySymbol} {totalRevenue.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold">✓ Live Nepal QR & COD</span>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
                  <span className="text-xs text-slate-400 font-medium">Total Orders</span>
                  <div className="text-2xl font-black text-white font-mono mt-1">
                    {orders.length}
                  </div>
                  <span className="text-[10px] text-slate-400">{pendingOrders.length} pending action</span>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
                  <span className="text-xs text-slate-400 font-medium">Live Products</span>
                  <div className="text-2xl font-black text-white font-mono mt-1">
                    {products.length}
                  </div>
                  <span className="text-[10px] text-slate-400">{categories.length} categories</span>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
                  <span className="text-xs text-slate-400 font-medium">Active Flash Sale</span>
                  <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                    {flashSales.length > 0 ? `${flashSales[0].discountValue}% OFF` : 'None'}
                  </div>
                  <span className="text-[10px] text-amber-300">Live countdown enabled</span>
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Store Quick Actions</h3>
                  <p className="text-xs text-slate-400">Jump directly to management tasks</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setEditingProduct({
                        name: '',
                        category: categories[0]?.name || 'Electronics',
                        description: '',
                        price: 1999,
                        originalPrice: 3999,
                        discountPercent: 50,
                        stock: 25,
                        sku: `KH-${Math.floor(1000 + Math.random() * 9000)}`,
                        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'],
                        colors: ['#111827', '#ffffff'],
                        isPublished: true,
                      });
                      setShowProductModal(true);
                    }}
                    className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} /> Add Product
                  </button>
                  <button
                    onClick={() => setActiveTab('banners')}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon size={14} /> Edit 50% Banner
                  </button>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag size={14} /> Review Orders
                  </button>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white">Recent Customer Orders</h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-red-400 hover:text-red-300 font-semibold"
                  >
                    View All ({orders.length}) →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No customer orders placed yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2.5 px-3">Order ID</th>
                          <th className="py-2.5 px-3">Customer</th>
                          <th className="py-2.5 px-3">Total</th>
                          <th className="py-2.5 px-3">Method</th>
                          <th className="py-2.5 px-3">Payment</th>
                          <th className="py-2.5 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-slate-800/30">
                            <td className="py-2.5 px-3 font-mono font-bold text-red-400">{order.id}</td>
                            <td className="py-2.5 px-3 text-slate-200">{order.customer.fullName}</td>
                            <td className="py-2.5 px-3 font-mono font-semibold">{settings.currencySymbol} {order.totalAmount.toLocaleString()}</td>
                            <td className="py-2.5 px-3 uppercase text-slate-400">{order.paymentMethod}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                order.paymentStatus === 'paid' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                              }`}>
                                {order.paymentStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 capitalize">
                                {order.orderStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 2: PRODUCT MANAGER */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                    <input
                      type="text"
                      placeholder="Search by name, SKU..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => {
                    setEditingProduct({
                      name: '',
                      category: categories[0]?.name || 'Electronics',
                      description: '',
                      price: 2499,
                      originalPrice: 4999,
                      discountPercent: 50,
                      stock: 20,
                      sku: `KH-${Math.floor(1000 + Math.random() * 9000)}`,
                      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'],
                      colors: ['#111827', '#ffffff'],
                      isPublished: true,
                    });
                    setShowProductModal(true);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm"
                >
                  <Plus size={15} />
                  <span>Add Product</span>
                </button>
              </div>

              {/* Product Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-3">Category</th>
                        <th className="py-3 px-3">Price</th>
                        <th className="py-3 px-3">Original</th>
                        <th className="py-3 px-3">Discount</th>
                        <th className="py-3 px-3">Stock</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-800/30">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.images[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'}
                                alt=""
                                className="w-10 h-10 rounded-lg object-cover bg-slate-800 border border-slate-700/60"
                              />
                              <div>
                                <span className="font-bold text-white block truncate max-w-xs">{p.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{p.sku}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-300">{p.category}</td>
                          <td className="py-3 px-3 font-mono font-bold text-red-400">
                            {settings.currencySymbol} {p.price.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-500 line-through">
                            {p.originalPrice ? `${settings.currencySymbol} ${p.originalPrice.toLocaleString()}` : '-'}
                          </td>
                          <td className="py-3 px-3">
                            {p.discountPercent ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950 text-red-400">
                                {p.discountPercent}% OFF
                              </span>
                            ) : '-'}
                          </td>
                          <td className="py-3 px-3 font-mono">
                            <span className={p.stock <= 5 ? 'text-amber-400 font-bold' : 'text-slate-300'}>
                              {p.stock}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.isPublished ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {p.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleDuplicateProduct(p)}
                                title="Duplicate"
                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Copy size={14} />
                              </button>
                              <button
                                onClick={() => {
                                  setEditingProduct({ ...p });
                                  setShowProductModal(true);
                                }}
                                title="Edit"
                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                title="Delete"
                                className="p-1.5 hover:bg-red-950 text-slate-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: CATEGORY MANAGER */}
          {activeTab === 'categories' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Categories Management</h3>
                  <p className="text-xs text-slate-400">Add, edit, and organize product categories with assigned product protections</p>
                </div>
                <button
                  onClick={() => {
                    setEditingCategory({
                      name: '',
                      nameNepali: '',
                      icon: 'Package',
                      color: 'bg-red-50 text-red-600',
                    });
                    setShowCategoryModal(true);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Plus size={15} /> Add Category
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => {
                  const assignedCount = products.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).length;
                  return (
                    <div key={cat.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${cat.color || 'bg-red-950 text-red-400'}`}>
                          {cat.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{cat.name}</h4>
                          <span className="text-[11px] text-slate-400">{cat.nameNepali || cat.name}</span>
                          <span className="block text-[10px] text-slate-500 font-mono mt-0.5">
                            {assignedCount} {assignedCount === 1 ? 'product' : 'products'} assigned
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingCategory({ ...cat });
                            setShowCategoryModal(true);
                          }}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 hover:bg-red-950 text-slate-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 4: BANNER MANAGER (WITH 50% OFF PROMOTION & LIVE PREVIEW) */}
          {activeTab === 'banners' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">Banner & 50% OFF Promotional Slider</h3>
                  <p className="text-xs text-slate-400">Configure promotional slides, the prominent FLAT 50% OFF badge, and target links</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => setBannerPreviewDevice('mobile')}
                      className={`p-1.5 rounded-lg text-xs ${bannerPreviewDevice === 'mobile' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      title="Mobile View"
                    >
                      <Smartphone size={15} />
                    </button>
                    <button
                      onClick={() => setBannerPreviewDevice('tablet')}
                      className={`p-1.5 rounded-lg text-xs ${bannerPreviewDevice === 'tablet' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      title="Tablet View"
                    >
                      <Tablet size={15} />
                    </button>
                    <button
                      onClick={() => setBannerPreviewDevice('desktop')}
                      className={`p-1.5 rounded-lg text-xs ${bannerPreviewDevice === 'desktop' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      title="Desktop View"
                    >
                      <Monitor size={15} />
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setEditingBanner({
                        title: 'Tihar Special — Mega Deals',
                        subtitle: 'Up to 50% OFF on all original tech accessories across Nepal!',
                        headlineNepali: 'चाडपर्व उत्सव, अफरै अफर!',
                        discountBadge: 'FLAT 50% OFF',
                        buttonText: 'Shop 50% Off Deals →',
                        desktopImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85',
                        displayPosition: 'hero',
                        linkType: 'flash_sale',
                        order: banners.length + 1,
                        isActive: true,
                      });
                      setShowBannerModal(true);
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Plus size={15} /> Add Slide Banner
                  </button>
                </div>
              </div>

              {/* Live Responsive Preview Box */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Live Banner Preview ({bannerPreviewDevice})
                </span>
                <div
                  className={`mx-auto rounded-2xl overflow-hidden shadow-2xl relative transition-all duration-300 ${
                    bannerPreviewDevice === 'mobile'
                      ? 'max-w-xs'
                      : bannerPreviewDevice === 'tablet'
                      ? 'max-w-md'
                      : 'w-full'
                  }`}
                >
                  {banners[0] && (
                    <div className="relative min-h-[220px] sm:min-h-[260px] bg-gradient-to-r from-red-950 via-red-900 to-amber-950 p-6 flex flex-col justify-center text-white">
                      <img
                        src={banners[0].desktopImage}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30"
                      />
                      <div className="relative z-10 max-w-lg space-y-2">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-md">
                          <Flame size={14} className="text-red-600" />
                          {banners[0].discountBadge || 'FLAT 50% OFF'}
                        </span>
                        <h4 className="text-lg sm:text-2xl font-black text-white leading-tight">
                          {banners[0].title}
                        </h4>
                        <p className="text-xs text-red-100 line-clamp-2">
                          {banners[0].subtitle}
                        </p>
                        <button className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl shadow-lg mt-2 inline-flex items-center gap-1">
                          {banners[0].buttonText || 'Shop Now →'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Banners List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.desktopImage}
                          alt=""
                          className="w-16 h-12 object-cover rounded-lg bg-slate-800 border border-slate-700/60"
                        />
                        <div>
                          <span className="text-xs font-bold text-white block">{b.title}</span>
                          <span className="text-[10px] text-red-400 font-semibold">{b.discountBadge || 'No Badge'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingBanner({ ...b });
                            setShowBannerModal(true);
                          }}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(b.id)}
                          className="p-1.5 hover:bg-red-950 text-slate-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60">
                      <span>Position: <strong>{b.displayPosition}</strong> (Order: {b.order})</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${b.isActive ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                        {b.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 5: FLASH SALE MANAGER */}
          {activeTab === 'flash_sale' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Flash Sale Management</h3>
                  <p className="text-xs text-slate-400">Control flash campaign discounts, live countdown clock, and participating products</p>
                </div>
                <button
                  onClick={() => {
                    const current = flashSales[0];
                    setEditingFlashSale({
                      title: current?.title || 'Biggest Deals, Lowest Prices! Limited time only 🎁',
                      subtitle: current?.subtitle || 'धमाका फ्ल्यास सेल — Grab before stock runs out!',
                      productIds: current?.productIds || products.slice(0, 4).map((p) => p.id),
                      discountType: 'percentage',
                      discountValue: current?.discountValue || 50,
                      endDate: current?.endDate || new Date(Date.now() + 48 * 3600000).toISOString().slice(0, 16),
                      status: 'active',
                    });
                    setShowFlashSaleModal(true);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Zap size={15} /> Configure Flash Sale
                </button>
              </div>

              {flashSales.map((fs) => (
                <div key={fs.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white animate-pulse">
                          LIVE CAMPAIGN
                        </span>
                        <h4 className="text-sm font-black text-white">{fs.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{fs.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Flash Discount</span>
                      <span className="text-2xl font-black text-red-500 font-mono">
                        {fs.discountValue}% OFF
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 block mb-1">Ends At (ISO):</span>
                      <span className="font-mono text-amber-400 font-bold">{new Date(fs.endDate).toLocaleString()}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 block mb-1">Participating Products:</span>
                      <span className="font-bold text-white">{fs.productIds.length} items on sale</span>
                    </div>
                  </div>

                  {/* Products Grid in Flash Sale */}
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Included Flash Sale Products
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {products
                        .filter((p) => fs.productIds.includes(p.id))
                        .map((p) => (
                          <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center gap-2.5">
                            <img src={p.images[0]} alt="" className="w-9 h-9 rounded-lg object-cover bg-slate-800" />
                            <div className="truncate">
                              <span className="text-xs font-bold text-white block truncate">{p.name}</span>
                              <span className="text-[10px] text-red-400 font-mono font-bold">
                                {settings.currencySymbol} {p.price.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 6: HOMEPAGE SECTION MANAGER */}
          {activeTab === 'homepage_sections' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white">Homepage Sections Visibility</h3>
                <p className="text-xs text-slate-400">Toggle or rearrange sections displayed on the storefront homepage</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
                {[
                  { key: 'showAnnouncementBar', label: 'Top Slim Announcement Bar', desc: 'Promotional ticker at the top of the site' },
                  { key: 'showHeroSlider', label: 'Hero Promotional Banner & 50% OFF Slider', desc: 'Main carousel highlighting campaigns and big discounts' },
                  { key: 'showCategoryGrid', label: 'Quick Category Icons Grid', desc: 'Horizontal scroll icons for categories' },
                  { key: 'showFlashSale', label: 'Flash Sale Section with Live Countdown', desc: 'Urgency countdown timer with featured deal cards' },
                  { key: 'showFeatured', label: 'Featured Products Section', desc: 'Handpicked products highlighted for users' },
                  { key: 'showPopular', label: 'Popular Products in Nepal', desc: 'Trending items and best sellers' },
                  { key: 'showNewArrivals', label: 'New Arrivals Section', desc: 'Latest additions to the Khojau catalog' },
                  { key: 'showNewsletter', label: 'Newsletter & Trust Guarantee Bar', desc: 'Genuine trust badges and store newsletter' },
                ].map((item) => {
                  const isChecked = sectionsForm[item.key as keyof HomepageSections];
                  return (
                    <div key={item.key} className="p-4 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">{item.label}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const updated = { ...sectionsForm, [item.key]: e.target.checked };
                            setSectionsForm(updated);
                            handleSaveGlobalConfiguration('Homepage Sections', { homepageSections: updated });
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 7: WEBSITE CONTENT MANAGER */}
          {activeTab === 'website_content' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Website Content & Text Editor</h3>
                  <p className="text-xs text-slate-400">Edit every headline, announcement, empty state, and FAQs without touching code</p>
                </div>
                <button
                  onClick={() => handleSaveGlobalConfiguration('Website Content', { content: contentForm })}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                >
                  Save All Text Changes
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Top Bars & Search</h4>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Announcement Bar Text</label>
                    <textarea
                      rows={2}
                      value={contentForm.announcementText}
                      onChange={(e) => setContentForm({ ...contentForm, announcementText: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Search Bar Placeholder</label>
                    <input
                      type="text"
                      value={contentForm.searchPlaceholder}
                      onChange={(e) => setContentForm({ ...contentForm, searchPlaceholder: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Section Headings</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Flash Sale Heading</label>
                      <input
                        type="text"
                        value={contentForm.flashSaleHeading}
                        onChange={(e) => setContentForm({ ...contentForm, flashSaleHeading: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Featured Heading</label>
                      <input
                        type="text"
                        value={contentForm.featuredHeading}
                        onChange={(e) => setContentForm({ ...contentForm, featuredHeading: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Popular Heading</label>
                      <input
                        type="text"
                        value={contentForm.popularHeading}
                        onChange={(e) => setContentForm({ ...contentForm, popularHeading: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">New Arrivals Heading</label>
                      <input
                        type="text"
                        value={contentForm.newArrivalsHeading}
                        onChange={(e) => setContentForm({ ...contentForm, newArrivalsHeading: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Cart & Order Confirmation</h4>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Empty Cart Message</label>
                    <input
                      type="text"
                      value={contentForm.emptyCartMessage}
                      onChange={(e) => setContentForm({ ...contentForm, emptyCartMessage: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Order Success Message</label>
                    <textarea
                      rows={2}
                      value={contentForm.orderSuccessMessage}
                      onChange={(e) => setContentForm({ ...contentForm, orderSuccessMessage: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Footer About Text</h4>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Store Description</label>
                    <textarea
                      rows={4}
                      value={contentForm.footerAboutText}
                      onChange={(e) => setContentForm({ ...contentForm, footerAboutText: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8: LOGO AND BRANDING MANAGER */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Logo and Branding Manager</h3>
                  <p className="text-xs text-slate-400">Configure brand name, slogan, primary color theme, and mascot logo</p>
                </div>
                <button
                  onClick={() => handleSaveGlobalConfiguration('Branding', { branding: brandingForm, storeName: brandingForm.websiteName, slogan: brandingForm.tagline })}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                >
                  Save Branding
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Store / Website Name</label>
                    <input
                      type="text"
                      value={brandingForm.websiteName}
                      onChange={(e) => setBrandingForm({ ...brandingForm, websiteName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Tagline / Slogan</label>
                    <input
                      type="text"
                      value={brandingForm.tagline}
                      onChange={(e) => setBrandingForm({ ...brandingForm, tagline: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Primary Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={brandingForm.primaryColor}
                        onChange={(e) => setBrandingForm({ ...brandingForm, primaryColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <input
                        type="text"
                        value={brandingForm.primaryColor}
                        onChange={(e) => setBrandingForm({ ...brandingForm, primaryColor: e.target.value })}
                        className="w-32 bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-mono text-white"
                      />
                      <span className="text-[11px] text-slate-400">Default: #dc2626 (KHOJAU NEPAL Red)</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Mascot & Logo Preview</h4>
                  <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center space-y-3">
                    <MascotLogo size="lg" showText={true} />
                    <span className="text-xs text-slate-400">Official KHOJAU NEPAL shopping bag mascot with smile</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-300 font-bold">Display Mascot Logo</span>
                    <input
                      type="checkbox"
                      checked={brandingForm.useMascotLogo}
                      onChange={(e) => setBrandingForm({ ...brandingForm, useMascotLogo: e.target.checked })}
                      className="w-4 h-4 text-red-600 rounded bg-slate-800 border-slate-700"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 9: CUSTOMER AND ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                    <input
                      type="text"
                      placeholder="Search Order ID, name, phone..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="all">All Statuses</option>
                    <option value="placed">Placed</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <span className="text-xs text-slate-400">
                  Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
                </span>
              </div>

              <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                  <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl">
                    <p className="text-xs text-slate-400">No customer orders matching the filter.</p>
                  </div>
                ) : (
                  filteredOrders.map((order) => (
                    <div key={order.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-black text-red-400">{order.id}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.paymentStatus === 'paid' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                            }`}>
                              Payment: {order.paymentStatus}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 capitalize">
                              Order: {order.orderStatus}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 block mt-1">
                            Placed on {new Date(order.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {/* Status Updater */}
                        <div className="flex items-center gap-2">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value, order.paymentStatus)}
                            className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                          >
                            <option value="placed">Status: Placed</option>
                            <option value="confirmed">Status: Confirmed</option>
                            <option value="processing">Status: Processing</option>
                            <option value="shipped">Status: Shipped</option>
                            <option value="delivered">Status: Delivered</option>
                            <option value="cancelled">Status: Cancelled</option>
                          </select>

                          {order.paymentStatus !== 'paid' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, order.orderStatus, 'paid')}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Verify Paid
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Customer Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Customer:</span>
                          <strong className="text-white text-xs">{order.customer.fullName}</strong>
                          <span className="block text-slate-300">{order.customer.phoneNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">Delivery Address:</span>
                          <span className="text-slate-200">{order.customer.deliveryAddress}, {order.customer.city}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">Payment Summary:</span>
                          <span className="text-slate-300 uppercase block">{order.paymentMethod}</span>
                          <span className="font-mono font-bold text-red-400 text-sm">
                            Total: {settings.currencySymbol} {order.totalAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Ordered Items */}
                      <div className="pt-2 border-t border-slate-800/60 flex flex-wrap gap-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 p-1.5 bg-slate-950 rounded-lg border border-slate-800 text-[11px]">
                            <img src={item.image} alt="" className="w-6 h-6 rounded object-cover" />
                            <span className="text-slate-200 font-medium">{item.name} × {item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* SECTION 10: PAYMENT SETTINGS (ESEWA, KHALTI, BANK QR, COD) */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Payment Gateways & QR Configuration</h3>
                  <p className="text-xs text-slate-400">Configure merchant accounts for eSewa, Khalti, Bank Mobile Banking Fonepay, and COD</p>
                </div>
                <button
                  onClick={() => handleSaveGlobalConfiguration('Payment Gateways', {})}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                >
                  Save Payment Settings
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* eSewa */}
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <span>🟢 eSewa Digital Wallet</span>
                    </h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentForm.esewa.enabled}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          esewa: { ...paymentForm.esewa, enabled: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">eSewa Merchant / Mobile ID</label>
                    <input
                      type="text"
                      value={paymentForm.esewa.merchantId}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        esewa: { ...paymentForm.esewa, merchantId: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Merchant Display Name</label>
                    <input
                      type="text"
                      value={paymentForm.esewa.merchantName}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        esewa: { ...paymentForm.esewa, merchantName: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Khalti */}
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                      <span>🟣 Khalti Digital Wallet</span>
                    </h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentForm.khalti.enabled}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          khalti: { ...paymentForm.khalti, enabled: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-purple-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Khalti Merchant / Mobile ID</label>
                    <input
                      type="text"
                      value={paymentForm.khalti.merchantId}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        khalti: { ...paymentForm.khalti, merchantId: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Merchant Display Name</label>
                    <input
                      type="text"
                      value={paymentForm.khalti.merchantName}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        khalti: { ...paymentForm.khalti, merchantName: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Bank Fonepay QR */}
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                      <span>🏦 Bank Mobile Banking / Fonepay QR</span>
                    </h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentForm.bankQr.enabled}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankQr: { ...paymentForm.bankQr, enabled: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={paymentForm.bankQr.bankName}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        bankQr: { ...paymentForm.bankQr, bankName: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Account Name & Number</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={paymentForm.bankQr.accountName}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankQr: { ...paymentForm.bankQr, accountName: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={paymentForm.bankQr.accountNumber}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankQr: { ...paymentForm.bankQr, accountNumber: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Cash on Delivery */}
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      <span>💵 Cash On Delivery (COD)</span>
                    </h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentForm.cod.enabled}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          cod: { ...paymentForm.cod, enabled: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-amber-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Minimum Order Amount for COD</label>
                    <input
                      type="number"
                      value={paymentForm.cod.minOrderAmount}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        cod: { ...paymentForm.cod, minOrderAmount: Number(e.target.value) }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">COD Instructions</label>
                    <input
                      type="text"
                      value={paymentForm.cod.instructions}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        cod: { ...paymentForm.cod, instructions: e.target.value }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 11: DELIVERY SETTINGS */}
          {activeTab === 'delivery' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Delivery & Shipping Settings</h3>
                  <p className="text-xs text-slate-400">Configure standard delivery fees, free shipping threshold, and store location</p>
                </div>
                <button
                  onClick={() => handleSaveGlobalConfiguration('Delivery Settings', {
                    standardDeliveryFee: settingsForm.standardDeliveryFee,
                    freeDeliveryThreshold: settingsForm.freeDeliveryThreshold,
                    address: settingsForm.address,
                    phone: settingsForm.phone,
                    email: settingsForm.email,
                  })}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                >
                  Save Delivery Settings
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 max-w-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Standard Delivery Fee ({settingsForm.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={settingsForm.standardDeliveryFee}
                      onChange={(e) => setSettingsForm({ ...settingsForm, standardDeliveryFee: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Free Delivery Threshold ({settingsForm.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={settingsForm.freeDeliveryThreshold}
                      onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryThreshold: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">Orders above this qualify for free delivery</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Store Address / Hub</label>
                    <input
                      type="text"
                      value={settingsForm.address}
                      onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Support Phone</label>
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Support Email</label>
                      <input
                        type="text"
                        value={settingsForm.email}
                        onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 12: WEBSITE SETTINGS */}
          {activeTab === 'website_settings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">General Website Settings</h3>
                  <p className="text-xs text-slate-400">Configure currency symbol, welcome animation, and AI assistant behavior</p>
                </div>
                <button
                  onClick={() => handleSaveGlobalConfiguration('Website Settings', {
                    currencySymbol: settingsForm.currencySymbol,
                    currencyCode: settingsForm.currencyCode,
                    enableWelcomeAnimation: settingsForm.enableWelcomeAnimation,
                    welcomeDurationSeconds: settingsForm.welcomeDurationSeconds,
                    aiAssistantEnabled: settingsForm.aiAssistantEnabled,
                    allowGuestCheckout: settingsForm.allowGuestCheckout,
                  })}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                >
                  Save Website Settings
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 max-w-2xl">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Currency Symbol</label>
                    <input
                      type="text"
                      value={settingsForm.currencySymbol}
                      onChange={(e) => setSettingsForm({ ...settingsForm, currencySymbol: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">e.g. NPR or Rs.</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Currency Code</label>
                    <input
                      type="text"
                      value={settingsForm.currencyCode}
                      onChange={(e) => setSettingsForm({ ...settingsForm, currencyCode: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">Full-Screen Welcome Animation</h4>
                      <p className="text-[11px] text-slate-400">Animated shopping bag mascot & slogan on first visit</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsForm.enableWelcomeAnimation}
                        onChange={(e) => setSettingsForm({ ...settingsForm, enableWelcomeAnimation: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-red-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                  </div>

                  {settingsForm.enableWelcomeAnimation && (
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Animation Duration (seconds)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={settingsForm.welcomeDurationSeconds}
                        onChange={(e) => setSettingsForm({ ...settingsForm, welcomeDurationSeconds: Number(e.target.value) })}
                        className="w-32 bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white font-mono"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <h4 className="text-xs font-bold text-white">Khojau Sathi AI Assistant</h4>
                      <p className="text-[11px] text-slate-400">Nepali e-commerce shopping helper widget</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsForm.aiAssistantEnabled}
                        onChange={(e) => setSettingsForm({ ...settingsForm, aiAssistantEnabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-red-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 13: ADMIN ACCOUNT AND SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white">Change Admin Password & Account Security</h3>
                <p className="text-xs text-slate-400">
                  Update your administrator password securely using your current password
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-lg space-y-4">
                <form onSubmit={handleChangeCredentials} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Administrator Email / Username (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="admin@khojau.com"
                      value={adminUsernameInput}
                      onChange={(e) => setAdminUsernameInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        required
                        placeholder="Enter current password"
                        value={currentPasswordInput}
                        onChange={(e) => setCurrentPasswordInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-9 pr-9 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                      />
                      <Lock size={14} className="absolute left-3 top-3 text-slate-500" />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                        aria-label="Toggle current password visibility"
                      >
                        {showCurrentPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      New Password (min 6 characters)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        placeholder="Enter new password"
                        value={adminPasswordInput}
                        onChange={(e) => setAdminPasswordInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-9 pr-9 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                      />
                      <Key size={14} className="absolute left-3 top-3 text-slate-500" />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                        aria-label="Toggle new password visibility"
                      >
                        {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        placeholder="Re-enter new password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-9 pr-9 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                      />
                      <ShieldCheck size={14} className="absolute left-3 top-3 text-slate-500" />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {confirmPasswordInput && adminPasswordInput !== confirmPasswordInput && (
                      <p className="text-[11px] text-red-400 mt-1 font-medium">
                        Passwords must be the same.
                      </p>
                    )}
                    {confirmPasswordInput && adminPasswordInput === confirmPasswordInput && (
                      <p className="text-[11px] text-emerald-400 mt-1 font-medium">
                        ✓ Passwords match
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Update Admin Password
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* PRODUCT MODAL (Add / Edit) */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={editingProduct.category || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">SKU</label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Price (NPR)</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Original Price</label>
                  <input
                    type="number"
                    value={editingProduct.originalPrice || ''}
                    onChange={(e) => {
                      const orig = Number(e.target.value);
                      const discount = orig > Number(editingProduct.price || 0)
                        ? Math.round(((orig - Number(editingProduct.price || 0)) / orig) * 100)
                        : 0;
                      setEditingProduct({ ...editingProduct, originalPrice: orig, discountPercent: discount });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Stock Qty</label>
                  <input
                    type="number"
                    value={editingProduct.stock ?? 10}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Image URL</label>
                <input
                  type="text"
                  value={editingProduct.images?.[0] || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, images: [e.target.value] })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isPublished !== false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isPublished: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-red-600"
                  />
                  <span>Published on Storefront</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!editingProduct.isFlashSale}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isFlashSale: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-red-600"
                  />
                  <span>Mark as Flash Sale Deal</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {showCategoryModal && editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingCategory.id ? 'Edit Category' : 'Add New Category'}
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Category Name (English)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smartwatches"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Category Name (Nepali)</label>
                <input
                  type="text"
                  placeholder="e.g. स्मार्टवाच"
                  value={editingCategory.nameNepali || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, nameNepali: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANNER MODAL */}
      {showBannerModal && editingBanner && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingBanner.id ? 'Edit Banner Slide' : 'Add New Slide Banner'}
              </h3>
              <button onClick={() => setShowBannerModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Banner Title</label>
                <input
                  type="text"
                  required
                  value={editingBanner.title || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Promotional Discount Badge</label>
                  <input
                    type="text"
                    placeholder="FLAT 50% OFF"
                    value={editingBanner.discountBadge || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, discountBadge: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Button CTA Text</label>
                  <input
                    type="text"
                    placeholder="Shop Now →"
                    value={editingBanner.buttonText || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, buttonText: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={editingBanner.subtitle || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Desktop Image URL</label>
                <input
                  type="text"
                  required
                  value={editingBanner.desktopImage || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, desktopImage: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBanner.isActive !== false}
                    onChange={(e) => setEditingBanner({ ...editingBanner, isActive: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-red-600"
                  />
                  <span>Active in Storefront Slider</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBannerModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FLASH SALE MODAL */}
      {showFlashSaleModal && editingFlashSale && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Configure Flash Sale</h3>
              <button onClick={() => setShowFlashSaleModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveFlashSale} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Sale Title</label>
                <input
                  type="text"
                  required
                  value={editingFlashSale.title || ''}
                  onChange={(e) => setEditingFlashSale({ ...editingFlashSale, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Discount % Value</label>
                  <input
                    type="number"
                    value={editingFlashSale.discountValue ?? 50}
                    onChange={(e) => setEditingFlashSale({ ...editingFlashSale, discountValue: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={editingFlashSale.endDate ? editingFlashSale.endDate.slice(0, 16) : ''}
                    onChange={(e) => setEditingFlashSale({ ...editingFlashSale, endDate: new Date(e.target.value).toISOString() })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Select Participating Products</label>
                <div className="max-h-48 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-2 divide-y divide-slate-800/60">
                  {products.map((p) => {
                    const isSelected = editingFlashSale.productIds?.includes(p.id);
                    return (
                      <label key={p.id} className="flex items-center gap-3 py-1.5 px-2 hover:bg-slate-900 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            const current = editingFlashSale.productIds || [];
                            const updated = e.target.checked
                              ? [...current, p.id]
                              : current.filter((id) => id !== p.id);
                            setEditingFlashSale({ ...editingFlashSale, productIds: updated });
                          }}
                          className="rounded bg-slate-800 border-slate-700 text-red-600"
                        />
                        <span className="text-white truncate">{p.name}</span>
                        <span className="text-slate-400 font-mono ml-auto">{settings.currencySymbol} {p.price}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowFlashSaleModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold"
                >
                  Save Flash Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
