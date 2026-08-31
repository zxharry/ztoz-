import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Order, User } from '../types';
import {
  User as UserIcon,
  ShoppingBag,
  Store,
  Shield,
  KeyRound,
  Truck,
  CheckCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
  ChevronRight,
  LogOut,
  Phone,
  Mail,
  MapPin,
  Clock,
  Trash2
} from 'lucide-react';

interface AccountPageProps {
  setActiveTab: (tab: string) => void;
  onTrackOrder: (order: Order) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ setActiveTab, onTrackOrder }) => {
  const {
    user,
    token,
    logout,
    updateProfile,
    changePassword,
    openAuthModal
  } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'profile' | 'security'>('orders');
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);

  // Profile Edit State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password Edit State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Feedback Toasts
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user]);

  // Load customer orders
  useEffect(() => {
    if (!token) {
      setLoadingOrders(false);
      return;
    }

    setLoadingOrders(true);
    fetch('/api/my-orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.orders)) {
          setMyOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [token]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Sign In to Your Account</h2>
        <p className="text-xs text-slate-500">Access your orders, tracking information, and seller settings.</p>
        <button
          onClick={() => openAuthModal('login')}
          className="px-6 py-3 bg-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-md"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await updateProfile({ name, phone });
      if (res.success) {
        showToast('success', 'Profile information updated successfully');
      } else {
        showToast('error', res.message || 'Profile update failed');
      }
    } catch (err: any) {
      showToast('error', 'Network error');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('error', 'New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      showToast('error', 'New password must be at least 6 characters');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await changePassword(oldPassword, newPassword);
      if (res.success) {
        showToast('success', 'Password updated successfully');
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        showToast('error', res.message || 'Failed to update password');
      }
    } catch (err: any) {
      showToast('error', 'Network error');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Toast */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 ${
          feedback.type === 'success'
            ? 'bg-emerald-500 text-white'
            : 'bg-red-500 text-white'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Account Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-2xl border border-amber-500/20">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 dark:text-white">{user.name}</h1>
              <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                user.role === 'admin'
                  ? 'bg-purple-500/10 text-purple-500 border-purple-500/30'
                  : user.role === 'seller'
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : 'bg-blue-500/10 text-blue-500 border-blue-500/30'
              }`}>
                {user.role} Account
              </span>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Verified
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-amber-500" /> {user.email}</span>
              {user.registrationNumber && (
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md text-[11px]">
                  Reg: {user.registrationNumber}
                </span>
              )}
              {user.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-amber-500" /> {user.phone}</span>}
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {user.role === 'seller' ? (
            <button
              onClick={() => setActiveTab('seller-dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all"
            >
              <Store className="w-4 h-4" />
              <span>Seller Command Center</span>
            </button>
          ) : user.role === 'admin' ? (
            <button
              onClick={() => setActiveTab('admin')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow-md transition-all"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('become-seller')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all"
            >
              <Store className="w-4 h-4" />
              <span>Become a Seller</span>
            </button>
          )}

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Mandatory Password Change Warning Banner */}
      {user.mustChangePassword && (
        <div id="account-temp-password-notice" className="bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">
                Security Action: Initial Password Change Required
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Your account was assigned an auto-generated initial password sent to your email. Please update it with your own permanent password.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveSubTab('security')}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs shrink-0 cursor-pointer shadow-xs"
          >
            Change Password Now
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-black">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'orders'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>My Orders ({myOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'profile'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>

        <button
          onClick={() => setActiveSubTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'security'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Password & Security</span>
        </button>
      </div>

      {/* SUB-TAB 1: ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4">
          {loadingOrders ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Loading your marketplace purchase history...
            </div>
          ) : myOrders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="font-black text-sm text-slate-900 dark:text-white">No Orders Placed Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Explore thousands of tech, laptops, and lifestyle items across verified seller stores.
              </p>
              <button
                onClick={() => setActiveTab('shop')}
                className="px-6 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-md"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.map(order => (
                <div
                  key={order.orderId}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-slate-900 dark:text-white">
                          Order #{order.orderId}
                        </span>
                        <span className="bg-amber-500/10 text-amber-500 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                          {order.orderStatus}
                        </span>
                      </div>
                      <span className="text-slate-400 text-[11px] block mt-0.5">
                        Placed on {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-black text-sm text-slate-900 dark:text-white block">
                          PKR {order.grandTotal.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                        </span>
                      </div>

                      <button
                        onClick={() => onTrackOrder(order)}
                        className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Track</span>
                      </button>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3"
                      >
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=200&q=80'}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-slate-900 dark:text-white block truncate">
                            {item.name}
                          </span>
                          <span className="text-[11px] text-slate-400 block">
                            Qty: {item.quantity} • PKR {item.price.toLocaleString()}
                          </span>
                          {item.storeName && (
                            <span className="text-[10px] text-amber-500 font-bold block">
                              Sold by {item.storeName}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: PROFILE SETTINGS */}
      {activeSubTab === 'profile' && (
        <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-xs max-w-xl">
          <h3 className="font-black text-sm text-slate-900 dark:text-white">
            Personal Account Information
          </h3>

          <div>
            <label className="font-bold block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white font-semibold"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">Email Address (Non-editable)</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-500 font-semibold cursor-not-allowed"
            />
          </div>

          {user.registrationNumber && (
            <div>
              <label className="font-bold block mb-1">Manual Registration Number (System ID)</label>
              <input
                type="text"
                disabled
                value={user.registrationNumber}
                className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-amber-600 dark:text-amber-400 font-mono font-bold cursor-not-allowed"
              />
            </div>
          )}

          <div>
            <label className="font-bold block mb-1">Mobile / WhatsApp Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0331 9060667"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white font-semibold"
            />
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs transition-all disabled:opacity-50"
          >
            {profileLoading ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      )}

      {/* SUB-TAB 3: SECURITY */}
      {activeSubTab === 'security' && (
        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-xs max-w-xl">
          <h3 className="font-black text-sm text-slate-900 dark:text-white">
            Change Account Password
          </h3>

          <div>
            <label className="font-bold block mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">New Password * (min 6 characters)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">Confirm New Password *</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs transition-all disabled:opacity-50"
          >
            {passwordLoading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      )}
    </div>
  );
};
