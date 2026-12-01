import React, { useState, useEffect } from 'react';
import { X, User, ShoppingBag, MapPin, Phone, Mail, LogOut, Package, CheckCircle2, Clock } from 'lucide-react';
import { User as UserType, Order } from '../../types/index.ts';

interface CustomerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType;
  onLogout: () => void;
  onOpenTrackOrder: (orderId: string) => void;
  onOpenCart: () => void;
}

export const CustomerDashboardModal: React.FC<CustomerDashboardModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  onOpenTrackOrder,
  onOpenCart,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('orders');
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    async function fetchOrders() {
      if (!user) return;
      setLoadingOrders(true);
      try {
        const res = await fetch(`/api/customer/orders?user=${encodeURIComponent(user.email)}`);
        if (res.ok) {
          const data = await res.json();
          setUserOrders(data);
        }
      } catch (err) {
        console.error('Failed to load customer orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    }
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          updates: { fullName, phoneNumber },
        }),
      });
      if (res.ok) {
        user.fullName = fullName;
        user.phoneNumber = phoneNumber;
        setProfileMsg('Profile updated successfully!');
        setIsEditingProfile(false);
      }
    } catch {
      setProfileMsg('Failed to update profile.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto border border-slate-100 flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-black text-xl shadow-inner">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[11px] font-semibold text-rose-100 uppercase tracking-wider block">
                Customer Account
              </span>
              <h3 className="text-lg font-black text-white">
                नमस्ते, {user.fullName}!
              </h3>
              <p className="text-xs text-rose-100/90">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold px-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 mr-6 flex items-center gap-2 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'orders'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Package size={16} />
            <span>My Orders ({userOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3.5 mr-6 flex items-center gap-2 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'profile'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User size={16} />
            <span>Profile & Addresses</span>
          </button>

          <button
            onClick={onOpenCart}
            className="py-3.5 mr-6 flex items-center gap-2 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ShoppingBag size={16} />
            <span>View Cart</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900">Your Order History</h4>
                <span className="text-xs text-slate-400">Total orders: {userOrders.length}</span>
              </div>

              {loadingOrders ? (
                <div className="py-12 text-center text-xs text-slate-400">Loading your orders...</div>
              ) : userOrders.length === 0 ? (
                <div className="py-12 text-center bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
                  <Package size={36} className="mx-auto text-slate-400" />
                  <p className="text-sm font-bold text-slate-700">No orders placed yet</p>
                  <p className="text-xs text-slate-500">
                    Browse our trending gadgets and place your first order!
                  </p>
                  <button
                    onClick={onClose}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm transition-all space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-red-600 text-sm">
                              #{order.id}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Delivering to: {order.customer.fullName}, {order.customer.city}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              order.paymentStatus === 'paid'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-1.5">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <img src={it.image} alt="" className="w-8 h-8 rounded-lg object-contain bg-slate-50" />
                              <span className="font-medium text-slate-800 line-clamp-1">{it.name} (x{it.quantity})</span>
                            </div>
                            <span className="font-mono font-bold text-slate-900">NPR {(it.price * it.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <div className="font-bold text-slate-900">
                          Total: <span className="text-red-600 font-mono text-sm">NPR {order.totalAmount.toLocaleString()}</span>
                        </div>

                        <button
                          onClick={() => {
                            onClose();
                            onOpenTrackOrder(order.id);
                          }}
                          className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          Track Package →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900">Profile Details</h4>

              {profileMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-700 font-semibold rounded-xl text-xs border border-emerald-200">
                  {profileMsg}
                </div>
              )}

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-9 px-3 bg-white border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Mobile Phone (Nepal)</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full h-9 px-3 bg-white border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Full Name:</span>
                    <span className="font-bold text-slate-900">{user.fullName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Email:</span>
                    <span className="font-mono font-bold text-slate-900">{user.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Mobile Phone:</span>
                    <span className="font-mono text-slate-900">{user.phoneNumber || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Member Since:</span>
                    <span className="text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Edit Profile Info
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Logout */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-400">KHOJAUNEPAL Secure Customer Portal</span>
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-red-50 hover:text-red-600 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
