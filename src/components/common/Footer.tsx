import React from 'react';
import { ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';
import { MascotLogo } from './MascotLogo.tsx';
import { StoreSettings } from '../../types/index.ts';

interface FooterProps {
  settings: StoreSettings;
  onOpenTrackOrder: () => void;
  onSelectCategory: (cat: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onOpenTrackOrder,
  onSelectCategory,
}) => {
  return (
    <footer className="w-full bg-slate-900 text-slate-300 pt-10 pb-20 md:pb-10 border-t border-slate-800 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Propositions / Trust Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-10 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
              <Truck size={20} />
            </div>
            <div>
              <h4 className="font-bold text-white">Nepal-Wide Delivery</h4>
              <p className="text-[11px] text-slate-400">All 7 provinces & remote hubs</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="font-bold text-white">100% Genuine Products</h4>
              <p className="text-[11px] text-slate-400">Official brand warranties</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
              <Award size={20} />
            </div>
            <div>
              <h4 className="font-bold text-white">eSewa & Khalti QR</h4>
              <p className="text-[11px] text-slate-400">Instant secure mobile payments</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
              <RotateCcw size={20} />
            </div>
            <div>
              <h4 className="font-bold text-white">7-Day Easy Returns</h4>
              <p className="text-[11px] text-slate-400">Hassle-free replacement policy</p>
            </div>
          </div>
        </div>

        {/* Directory */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-b border-slate-800 text-xs">
          {/* Brand Info */}
          <div className="space-y-3">
            <MascotLogo size="md" textColor="white" />
            <p className="text-red-400 font-bold text-sm">
              {settings.sloganNepali || 'खोजौँ, रोजौँ, बचाऔँ!'}
            </p>
            <p className="text-slate-400 leading-relaxed text-[11px] max-w-sm">
              {settings.content?.footerAboutText ||
                'KHOJAU NEPAL (खोजौँ नेपाल) is Nepal’s premier online shopping destination for genuine tech gadgets, accessories, and lifestyle products with dynamic eSewa/Khalti QR payments and verified brand warranties.'}
            </p>
          </div>

          {/* Customer Care */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm mb-3">Customer Service</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={onOpenTrackOrder} className="hover:text-white cursor-pointer transition-colors">
                  Track Your Package
                </button>
              </li>
              <li>
                <span className="text-slate-400">Warranty Registration & Claims</span>
              </li>
              <li>
                <span className="text-slate-400">7-Day Return Policy</span>
              </li>
              <li>
                <span className="text-slate-400">Payment & QR Verification</span>
              </li>
            </ul>
          </div>

          {/* Quick Categories */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm mb-3">Popular Categories</h4>
            <div className="flex flex-wrap gap-2">
              {['Electronics', 'Accessories', 'Mobiles & Tablets', 'Fashion & Clothing'].map(cat => (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} {settings.storeName || 'KHOJAU NEPAL'}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p className="flex items-center gap-1.5">
              <span>Crafted with pride for Nepal</span>
              <span>🇳🇵</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
