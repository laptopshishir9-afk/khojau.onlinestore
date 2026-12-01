import React, { useState } from 'react';
import { X, Trash2, Tag, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem } from '../../types/index.ts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  appliedCoupon: { code: string; discount: number } | null;
  onApplyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  onRemoveCoupon: () => void;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  freeDeliveryThreshold,
  standardDeliveryFee,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  if (!isOpen) return null;

  // Calculate Subtotal
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const deliveryCharge = subtotal >= freeDeliveryThreshold || subtotal === 0 ? 0 : standardDeliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryCharge);
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplying(true);
    setCouponError('');
    setCouponSuccess('');

    const res = await onApplyCoupon(couponInput.trim());
    setIsApplying(false);

    if (res.success) {
      setCouponSuccess(res.message);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Header Matching Screen 6 */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              <X size={22} />
            </button>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span>Your Cart</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                {totalItemCount}
              </span>
            </h2>
          </div>

          {cartItems.length > 0 && (
            <button
              onClick={onClearCart}
              className="text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                <ShoppingBag size={40} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Your cart is empty</h3>
                <p className="text-xs text-slate-500 mt-1">
                  खोजी गर्नुहोस् र आफ्ना मनपर्ने ग्याजेटहरू कार्टमा थप्नुहोस्!
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 transition-colors cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <>
              {/* Delivery Goal Bar */}
              <div className="p-3 bg-orange-50/70 border border-orange-200/50 rounded-2xl text-xs">
                {subtotal >= freeDeliveryThreshold ? (
                  <p className="font-bold text-emerald-700 flex items-center gap-1.5">
                    <span>🎉 बधाई छ! तपाईंले नेपालभरि निशुल्क डेलिभरी पाउनुभयो!</span>
                  </p>
                ) : (
                  <p className="text-slate-700 font-medium">
                    Add <span className="font-bold text-orange-700">NPR {(freeDeliveryThreshold - subtotal).toLocaleString()}</span> more for <span className="font-bold text-orange-700">FREE Delivery</span>!
                  </p>
                )}
              </div>

              {/* Items */}
              <div className="divide-y divide-slate-100">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="py-3 flex gap-3 items-center">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 p-2 shrink-0 flex items-center justify-center">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                          {item.product.name}
                        </h4>
                        {item.product.discountPercent && (
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.2 rounded shrink-0">
                            -{item.product.discountPercent}%
                          </span>
                        )}
                      </div>

                      {item.selectedColor && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Color: <span className="font-semibold text-slate-600">{item.selectedColor}</span>
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        {/* Stepper */}
                        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center font-bold text-xs text-slate-600 hover:bg-slate-200 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-7 text-center font-bold text-xs font-mono">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="w-6 h-6 flex items-center justify-center font-bold text-xs text-slate-600 hover:bg-slate-200 cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {/* Price */}
                        <span className="text-sm font-extrabold text-slate-900 font-mono">
                          NPR {(item.product.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer Area with Coupon & Total Matching Screen 6 */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/50 space-y-4">
            {/* Coupon Code Input */}
            <div>
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-mono uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Tag size={14} className="absolute right-3 top-3 text-slate-400" />
                </div>
                <button
                  type="submit"
                  disabled={isApplying}
                  className="px-4 h-10 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {isApplying ? 'Checking...' : 'Apply'}
                </button>
              </form>

              {couponError && (
                <p className="text-[11px] font-semibold text-red-600 mt-1">{couponError}</p>
              )}
              {couponSuccess && (
                <p className="text-[11px] font-semibold text-emerald-600 mt-1">{couponSuccess}</p>
              )}

              {appliedCoupon && (
                <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl text-xs mt-2 border border-emerald-200">
                  <span className="font-bold">🏷️ {appliedCoupon.code} Applied</span>
                  <button
                    onClick={onRemoveCoupon}
                    className="text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Price Breakdown Matching Screen 6 */}
            <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200/60 font-medium">
              <div className="flex justify-between">
                <span>Subtotal ({totalItemCount} items)</span>
                <span className="font-mono text-slate-900 font-bold">NPR {subtotal.toLocaleString()}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount</span>
                  <span className="font-mono">-NPR {discount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span className="font-mono text-slate-900">
                  {deliveryCharge === 0 ? <span className="text-emerald-600 font-bold">FREE (NPR 0)</span> : `NPR ${deliveryCharge}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="font-mono text-orange-600 text-lg">
                  NPR {total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={() => {
                onProceedToCheckout();
                onClose();
              }}
              className="w-full py-3.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-black text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
