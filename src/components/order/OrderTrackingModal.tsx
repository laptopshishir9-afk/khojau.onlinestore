import React, { useState } from 'react';
import { X, Search, CheckCircle2, Clock, Truck, Package, MapPin } from 'lucide-react';
import { Order } from '../../types/index.ts';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOrderId?: string;
  allOrders?: Order[];
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  onClose,
  initialOrderId = '',
  allOrders = [],
}) => {
  const [searchQuery, setSearchQuery] = useState(initialOrderId);
  const [foundOrder, setFoundOrder] = useState<Order | null>(
    initialOrderId ? allOrders.find(o => o.id === initialOrderId) || null : null
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setErrorMsg('');

    try {
      // First check local list
      const clean = searchQuery.trim().toUpperCase();
      const local = allOrders.find(o => o.id === clean || o.customer.phoneNumber === searchQuery.trim());
      if (local) {
        setFoundOrder(local);
        setLoading(false);
        return;
      }

      // Fetch from API
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = await res.json();
        setFoundOrder(data);
      } else {
        // Try searching by phone
        const phoneRes = await fetch(`/api/orders?phone=${encodeURIComponent(searchQuery.trim())}`);
        if (phoneRes.ok) {
          const list = await phoneRes.json();
          if (list.length > 0) {
            setFoundOrder(list[0]);
          } else {
            setErrorMsg(`Order "${searchQuery}" not found. Please double-check your order ID or phone number.`);
            setFoundOrder(null);
          }
        }
      }
    } catch (err) {
      setErrorMsg('Failed to query order status. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package size={20} className="text-orange-600" />
            <h2 className="text-lg font-black text-slate-900">Track Your Order (अर्डर ट्र्याक)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-5 border-b border-slate-100 bg-slate-50">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Order No. (#KH2026...) or Phone Number"
              className="flex-1 h-11 px-4 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 h-11 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </form>

          {errorMsg && (
            <p className="text-xs text-red-600 font-semibold mt-2">{errorMsg}</p>
          )}
        </div>

        {/* Order Details View */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {foundOrder ? (
            <>
              {/* Order Header Summary */}
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-orange-700 uppercase tracking-wider block">
                    Order Reference
                  </span>
                  <span className="text-base font-black text-slate-900 font-mono">
                    {foundOrder.id}
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    Placed on: {new Date(foundOrder.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex flex-col sm:items-end">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-600 text-white">
                    {foundOrder.orderStatus}
                  </span>
                  <span className="text-xs font-bold text-slate-700 font-mono mt-1">
                    NPR {foundOrder.totalAmount.toLocaleString()} ({foundOrder.paymentMethod.toUpperCase()})
                  </span>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin size={14} className="text-orange-600" />
                  <span>Destination: {foundOrder.customer.fullName}</span>
                </span>
                <p className="text-slate-600 pl-5">
                  {foundOrder.customer.deliveryAddress}, {foundOrder.customer.city}
                </p>
                <p className="text-slate-500 pl-5 font-mono">
                  Phone: {foundOrder.customer.phoneNumber}
                </p>
              </div>

              {/* Step-by-Step Live Tracking Timeline */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Order Journey Timeline
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-orange-200">
                  {foundOrder.timeline.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Step Circle */}
                      <div
                        className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          step.completed
                            ? 'bg-orange-600 text-white ring-4 ring-orange-100'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {step.completed ? '✓' : idx + 1}
                      </div>

                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h5 className="text-xs sm:text-sm font-bold text-slate-900">
                            {step.title}
                          </h5>
                          <span className="text-[10px] font-mono text-slate-400">
                            {step.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ordered Items Summary */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-3">
                  Items in this order
                </h4>
                <div className="space-y-2">
                  {foundOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1">
                      <div className="flex items-center gap-2">
                        <img src={item.image} alt="" className="w-8 h-8 rounded-lg object-contain bg-slate-50" />
                        <span className="font-medium text-slate-800 line-clamp-1">{item.name} × {item.quantity}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-900">NPR {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Package size={44} className="mx-auto text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">Track any order across Nepal</p>
              <p className="text-xs max-w-xs mx-auto">
                Enter your order number from SMS/Email or enter your 10-digit mobile number to view shipping status.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
