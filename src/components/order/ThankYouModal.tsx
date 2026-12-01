import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Check, Package, ShoppingBag } from 'lucide-react';
import { Order } from '../../types/index.ts';

interface ThankYouModalProps {
  order: Order;
  onTrackOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}

export const ThankYouModal: React.FC<ThankYouModalProps> = ({
  order,
  onTrackOrder,
  onContinueShopping,
}) => {
  useEffect(() => {
    // Fire celebratory confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ea580c', '#f59e0b', '#10b981', '#6366f1'],
      });
    } catch (e) {}
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden my-auto p-6 sm:p-8 flex flex-col items-center text-center">
        {/* Namaste Hands Illustration with Sunburst Matching Screen 9 */}
        <div className="relative w-36 h-36 flex items-center justify-center mb-4">
          {/* Radiating golden rays */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full text-amber-300 animate-pulse-slow opacity-80"
              fill="currentColor"
            >
              {[...Array(12)].map((_, i) => (
                <rect
                  key={i}
                  x="48"
                  y="6"
                  width="4"
                  height="12"
                  rx="2"
                  transform={`rotate(${i * 30} 50 50)`}
                />
              ))}
            </svg>
          </div>

          {/* Golden Namaste Hands SVG */}
          <div className="relative z-10 w-24 h-24 flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full drop-shadow-md"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Left & Right Palm Lockup */}
              <path
                d="M48 24C48 20 46 16 43 18C39 20 37 36 38 48C39 56 42 66 45 74C46 76 49 76 50 74C50 74 48 56 48 24Z"
                fill="#F59E0B"
                stroke="#D97706"
                strokeWidth="2"
              />
              <path
                d="M52 24C52 20 54 16 57 18C61 20 63 36 62 48C61 56 58 66 55 74C54 76 51 76 50 74C50 74 52 56 52 24Z"
                fill="#FBBF24"
                stroke="#D97706"
                strokeWidth="2"
              />
              {/* Sleeve Wrists */}
              <path
                d="M38 72 L46 92 L54 92 L62 72 Z"
                fill="#EA580C"
                stroke="#C2410C"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Devanagari Title Matching Screen 9 */}
        <h2 className="text-3xl sm:text-4xl font-black text-orange-600 mb-1">
          धन्यवाद!
        </h2>

        {/* Slogan & Confirmation Subtitle */}
        <p className="text-base font-bold text-slate-800 mb-2">
          Thank you for shopping with Khojau!
        </p>
        <p className="text-xs text-slate-500 max-w-xs leading-relaxed mb-6">
          Your order has been received. We'll update you when your payment and order are confirmed.
        </p>

        {/* Summary Card Matching Screen 9 */}
        <div className="w-full bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-3 mb-6 text-left">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Order Number</span>
            <span className="font-black text-slate-900 font-mono text-sm">{order.id}</span>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
            <span className="text-slate-500 font-medium">Total Amount</span>
            <span className="font-black text-orange-600 font-mono text-base">
              NPR {order.totalAmount.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
            <span className="text-slate-500 font-medium">Delivery To</span>
            <span className="font-semibold text-slate-800">
              {order.customer.fullName}, {order.customer.city}
            </span>
          </div>
        </div>

        {/* Action Buttons Matching Screen 9 */}
        <div className="w-full space-y-3">
          <button
            onClick={() => onTrackOrder(order.id)}
            className="w-full py-3.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-extrabold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Package size={18} />
            <span>Track My Order</span>
          </button>

          <button
            onClick={onContinueShopping}
            className="w-full py-3 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};
