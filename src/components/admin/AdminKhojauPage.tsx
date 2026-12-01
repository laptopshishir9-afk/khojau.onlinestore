import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import { MascotLogo } from '../common/MascotLogo.tsx';
import { AdminDashboard } from './AdminDashboard.tsx';
import {
  Product,
  Category,
  FlashSale,
  Banner,
  Coupon,
  Order,
  StoreSettings,
  PaymentGatewayConfig,
  LibraryImage,
} from '../../types/index.ts';

interface AdminKhojauPageProps {
  products: Product[];
  categories: Category[];
  flashSales: FlashSale[];
  banners: Banner[];
  coupons: Coupon[];
  orders: Order[];
  settings: StoreSettings;
  paymentGateways: PaymentGatewayConfig;
  libraryImages: LibraryImage[];
  onRefreshData: () => Promise<void>;
  onExitToStore: () => void;
}

export const AdminKhojauPage: React.FC<AdminKhojauPageProps> = ({
  products,
  categories,
  flashSales,
  banners,
  coupons,
  orders,
  settings,
  paymentGateways,
  libraryImages,
  onRefreshData,
  onExitToStore,
}) => {
  const [adminToken, setAdminToken] = useState<string>(() => {
    return sessionStorage.getItem('khojau_admin_token') || '';
  });
  const [username, setUsername] = useState('admin@khojau.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Synchronize token
  useEffect(() => {
    if (adminToken) {
      sessionStorage.setItem('khojau_admin_token', adminToken);
    } else {
      sessionStorage.removeItem('khojau_admin_token');
    }
  }, [adminToken]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        setAdminToken(data.token);
        setPassword('');
      } else {
        setErrorMsg(data.error || 'Invalid administrator username or password.');
      }
    } catch {
      setErrorMsg('Server connection error. Please verify the backend service is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminToken('');
    sessionStorage.removeItem('khojau_admin_token');
  };

  // If already authenticated, show the complete Admin Dashboard
  if (adminToken) {
    return (
      <AdminDashboard
        isOpen={true}
        onClose={onExitToStore}
        adminToken={adminToken}
        onLogout={handleLogout}
        products={products}
        categories={categories}
        flashSales={flashSales}
        banners={banners}
        coupons={coupons}
        orders={orders}
        settings={settings}
        paymentGateways={paymentGateways}
        libraryImages={libraryImages}
        onRefreshData={onRefreshData}
      />
    );
  }

  // Otherwise, render dedicated professional Admin Login Screen at /adminkhojau (Part 6)
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between text-slate-100 font-sans selection:bg-red-600 selection:text-white">
      {/* Top Header */}
      <header className="p-6 flex items-center justify-between border-b border-slate-900">
        <button
          onClick={onExitToStore}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to KHOJAU NEPAL Storefront</span>
        </button>

        <span className="text-xs font-mono text-slate-500">
          Route: /adminkhojau
        </span>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          {/* Subtle Red Brand Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500" />

          {/* Logo & Heading */}
          <div className="flex flex-col items-center text-center space-y-3 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-red-600/15 border border-red-500/30 text-red-500 flex items-center justify-center shadow-inner">
              <ShieldCheck size={32} />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                KHOJAU NEPAL Administrator Portal
              </h2>
              <p className="text-xs text-slate-400">
                Authorized Personnel Only · Secure Store Controls
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3.5 bg-red-950/70 border border-red-800 text-red-300 font-semibold rounded-xl text-center">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                Administrator Username / Email
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@khojau.com"
                  className="w-full h-11 px-3.5 pl-10 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                />
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                Administrator Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-11 px-3.5 pl-10 pr-10 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                />
                <Lock size={16} className="absolute left-3.5 top-3 text-slate-500" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span>Authenticating Session...</span>
              ) : (
                <>
                  <span>Sign In to Admin Dashboard</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-8 pt-4 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-500">
              Access to this administration console is logged and monitored for store security.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-xs text-slate-600 border-t border-slate-900">
        KHOJAU NEPAL E-Commerce Management System · Dedicated Admin Endpoint
      </footer>
    </div>
  );
};
