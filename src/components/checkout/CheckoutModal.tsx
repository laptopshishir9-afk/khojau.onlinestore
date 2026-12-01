import React, { useState } from 'react';
import { X, MapPin, CheckCircle2, ChevronRight, User, Phone, Home, Building } from 'lucide-react';
import { CartItem, OrderCustomer, PaymentGatewayConfig } from '../../types/index.ts';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode?: string;
  paymentGateways: PaymentGatewayConfig;
  onSubmitOrder: (customer: OrderCustomer, paymentMethod: 'esewa' | 'khalti' | 'bank_qr' | 'cod') => Promise<void>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  discount,
  deliveryFee,
  total,
  couponCode,
  paymentGateways,
  onSubmitOrder,
}) => {
  const [customer, setCustomer] = useState<OrderCustomer>({
    fullName: 'Shishir Pokhrel',
    phoneNumber: '9867123456',
    deliveryAddress: 'Milan Chowk, Ward 8',
    city: 'Butwal',
    province: 'Lumbini Province',
    email: 'laptopshishir9@gmail.com',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'esewa' | 'khalti' | 'bank_qr' | 'cod'>('esewa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.fullName.trim() || !customer.phoneNumber.trim() || !customer.deliveryAddress.trim() || !customer.city.trim()) {
      setErrorMsg('Please complete all required customer address fields.');
      return;
    }

    if (customer.phoneNumber.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Nepal mobile number (e.g. 98xxxxxxxx).');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await onSubmitOrder(customer, paymentMethod);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order. Please check connection.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Header matching Screen 7 */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black text-slate-900">Checkout</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3-Step Progress Indicator Matching Screen 7 */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center justify-between max-w-xs mx-auto">
            {/* Step 1: Address */}
            <div className="flex flex-col items-center">
              <span className="w-7 h-7 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                1
              </span>
              <span className="text-[11px] font-bold text-orange-600 mt-1">Address</span>
            </div>
            <div className="flex-1 h-0.5 bg-orange-500 mx-2 -mt-4" />

            {/* Step 2: Payment */}
            <div className="flex flex-col items-center">
              <span className="w-7 h-7 rounded-full bg-orange-100 text-orange-800 font-bold text-xs flex items-center justify-center">
                2
              </span>
              <span className="text-[11px] font-semibold text-slate-600 mt-1">Payment</span>
            </div>
            <div className="flex-1 h-0.5 bg-slate-200 mx-2 -mt-4" />

            {/* Step 3: Complete */}
            <div className="flex flex-col items-center">
              <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 font-bold text-xs flex items-center justify-center">
                3
              </span>
              <span className="text-[11px] font-medium text-slate-400 mt-1">Complete</span>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200">
              {errorMsg}
            </div>
          )}

          {/* Delivery Address Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <MapPin size={16} className="text-orange-600" />
                <span>Delivery Address (डेलिभरी ठेगाना)</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    placeholder="e.g. Shishir Pokhrel"
                    className="w-full h-10 px-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <User size={14} className="absolute left-2.5 top-3 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Nepal Mobile Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={customer.phoneNumber}
                    onChange={(e) => setCustomer({ ...customer, phoneNumber: e.target.value })}
                    placeholder="e.g. 9867123456"
                    className="w-full h-10 px-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Phone size={14} className="absolute left-2.5 top-3 text-slate-400" />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Street Address / Chowk / Ward *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={customer.deliveryAddress}
                    onChange={(e) => setCustomer({ ...customer, deliveryAddress: e.target.value })}
                    placeholder="e.g. Milan Chowk, Ward 8, Near Hospital"
                    className="w-full h-10 px-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Home size={14} className="absolute left-2.5 top-3 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  City / Town *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="e.g. Butwal / Kathmandu"
                    className="w-full h-10 px-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Building size={14} className="absolute left-2.5 top-3 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Province
                </label>
                <select
                  value={customer.province || 'Lumbini Province'}
                  onChange={(e) => setCustomer({ ...customer, province: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Bagmati Province">Bagmati Province (काठमाडौँ, ललितपुर, भक्तपुर)</option>
                  <option value="Lumbini Province">Lumbini Province (बुटवल, भैरहवा, दाङ)</option>
                  <option value="Gandaki Province">Gandaki Province (पोखरा)</option>
                  <option value="Koshi Province">Koshi Province (विराटनगर, धरान)</option>
                  <option value="Madhesh Province">Madhesh Province (जनकपुर, वीरगञ्ज)</option>
                  <option value="Karnali Province">Karnali Province (सुर्खेत)</option>
                  <option value="Sudurpashchim Province">Sudurpashchim Province (धनगढी)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Method Selector Matching Screen 7 */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-black text-slate-900">
              Payment Method (भुक्तानी माध्यम)
            </h3>

            <div className="space-y-2.5">
              {/* eSewa */}
              {paymentGateways.esewa.enabled && (
                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'esewa'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'esewa'}
                      onChange={() => setPaymentMethod('esewa')}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600"
                    />
                    <div className="w-8 h-8 rounded-lg bg-[#60BB46] flex items-center justify-center text-white font-extrabold text-xs shadow-xs">
                      e
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">eSewa Mobile Wallet</span>
                      <span className="text-[11px] text-slate-500">Instant scan with eSewa app QR</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    Fast & Verified
                  </span>
                </label>
              )}

              {/* Khalti */}
              {paymentGateways.khalti.enabled && (
                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'khalti'
                      ? 'border-purple-600 bg-purple-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'khalti'}
                      onChange={() => setPaymentMethod('khalti')}
                      className="w-4 h-4 text-purple-600 accent-purple-600"
                    />
                    <div className="w-8 h-8 rounded-lg bg-[#5C2D91] flex items-center justify-center text-white font-extrabold text-xs shadow-xs">
                      K
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">Khalti Digital Wallet</span>
                      <span className="text-[11px] text-slate-500">Pay via Khalti QR or MPIN</span>
                    </div>
                  </div>
                </label>
              )}

              {/* Bank Transfer / Fonepay QR */}
              {paymentGateways.bankQr.enabled && (
                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'bank_qr'
                      ? 'border-blue-600 bg-blue-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'bank_qr'}
                      onChange={() => setPaymentMethod('bank_qr')}
                      className="w-4 h-4 text-blue-600 accent-blue-600"
                    />
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-[10px]">
                      QR
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">Bank Mobile Banking / Fonepay</span>
                      <span className="text-[11px] text-slate-500">NIC Asia, Nabil, Global IME, etc.</span>
                    </div>
                  </div>
                </label>
              )}

              {/* Cash on Delivery (COD) */}
              {paymentGateways.cod.enabled && (
                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-orange-600 bg-orange-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="w-4 h-4 text-orange-600 accent-orange-600"
                    />
                    <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold text-[10px]">
                      COD
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">Cash on Delivery (COD)</span>
                      <span className="text-[11px] text-slate-500">घरमै सामान आइपुगेपछि नगद भुक्तानी</span>
                    </div>
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* Order Summary Recap */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs space-y-1.5 font-medium">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
              <span className="font-mono text-slate-900">NPR {subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount ({couponCode || 'Promo'})</span>
                <span className="font-mono">-NPR {discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-mono text-slate-900">
                {deliveryFee === 0 ? 'FREE' : `NPR ${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>Payable Total:</span>
              <span className="font-mono text-orange-600 text-lg">
                NPR {total.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Button Matching Screen 7 */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-[#ea580c] hover:bg-[#c2410c] text-white font-black text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <span>Placing Order...</span>
            ) : (
              <>
                <span>{paymentMethod === 'cod' ? 'Confirm & Place Order' : 'Continue to Payment'}</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
