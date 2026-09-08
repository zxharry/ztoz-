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
  Trash2,
  Palette,
  Sun,
  Moon,
  Laptop,
  Sparkles,
  Check,
  FileText,
  Wrench,
  PlusCircle,
  Send,
  RefreshCw,
  Sliders,
  MessageSquare
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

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

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'profile' | 'security' | 'theme' | 'rfqs' | 'warranty'>('orders');
  const { 
    themeMode, 
    setThemeMode, 
    colorTheme, 
    setColorTheme, 
    allColorThemes, 
    activeColorTheme, 
    openThemeModal 
  } = useTheme();
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);

  // RFQ Quotations State
  const [myRfqs, setMyRfqs] = useState<any[]>([]);
  const [loadingRfqs, setLoadingRfqs] = useState<boolean>(false);

  // Warranty Claims State
  const [myClaims, setMyClaims] = useState<any[]>([]);
  const [loadingClaims, setLoadingClaims] = useState<boolean>(false);
  const [showClaimForm, setShowClaimForm] = useState<boolean>(false);
  const [claimProduct, setClaimProduct] = useState('');
  const [claimSerial, setClaimSerial] = useState('');
  const [claimCategory, setClaimCategory] = useState('Screen / Display');
  const [claimDesc, setClaimDesc] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);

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

  // Load customer RFQs
  const fetchMyRfqs = () => {
    if (!user?.email && !user?.phone) return;
    setLoadingRfqs(true);
    fetch(`/api/rfq/my?email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.rfqs)) {
          setMyRfqs(data.rfqs);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingRfqs(false));
  };

  // Load customer Warranty Claims
  const fetchMyClaims = () => {
    if (!user?.email && !user?.phone) return;
    setLoadingClaims(true);
    fetch(`/api/warranty/my-claims?email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.claims)) {
          setMyClaims(data.claims);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingClaims(false));
  };

  useEffect(() => {
    if (activeSubTab === 'rfqs') {
      fetchMyRfqs();
    } else if (activeSubTab === 'warranty') {
      fetchMyClaims();
    }
  }, [activeSubTab, user?.email, user?.phone]);

  const handleSubmitWarrantyClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimProduct || !claimSerial || !claimDesc) {
      showToast('error', 'Please fill in device name, serial number and fault description');
      return;
    }

    setClaimSubmitting(true);
    try {
      const res = await fetch('/api/warranty/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: claimProduct,
          serialNumber: claimSerial,
          issueCategory: claimCategory,
          description: claimDesc,
          customerName: user?.name || 'Customer',
          customerEmail: user?.email || '',
          customerPhone: user?.phone || ''
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', data.message || 'Warranty claim submitted successfully!');
        setClaimProduct('');
        setClaimSerial('');
        setClaimDesc('');
        setShowClaimForm(false);
        fetchMyClaims();
      } else {
        showToast('error', data.message || 'Failed to submit warranty claim');
      }
    } catch {
      showToast('error', 'Network error submitting warranty claim');
    } finally {
      setClaimSubmitting(false);
    }
  };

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

        <button
          onClick={() => setActiveSubTab('theme')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'theme'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Colors & Theme</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rfqs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'rfqs'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Quotations (RFQs)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('warranty')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeSubTab === 'warranty'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Warranty Claims</span>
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
              placeholder="0301 5973935"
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

      {/* Theme & Appearance Customizer Subtab */}
      {activeSubTab === 'theme' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-amber-500" />
                <span>Marketplace Themes & Visual Identity</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Customize how Zentor looks for your account. Changes are automatically saved to your browser.
              </p>
            </div>
            <button
              onClick={openThemeModal}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Open Theme Modal</span>
            </button>
          </div>

          {/* Mode Selector */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
              1. Appearance Mode
            </h4>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'light'
                    ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <Sun className="w-5 h-5 text-amber-500" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'dark'
                    ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <Moon className="w-5 h-5 text-indigo-500" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('system')}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'system'
                    ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <Laptop className="w-5 h-5 text-slate-400" />
                <span>Auto / System</span>
              </button>
            </div>
          </div>

          {/* Color Palettes Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                2. Select Marketplace Color Theme ({allColorThemes.length} Options)
              </h4>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Active: <strong style={{ color: activeColorTheme.primaryHex }}>{activeColorTheme.name}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {allColorThemes.map((theme) => {
                const isSelected = colorTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setColorTheme(theme.id)}
                    className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer group ${
                      isSelected
                        ? 'border-2 shadow-md bg-slate-50 dark:bg-slate-800/80 scale-[1.01]'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
                    }`}
                    style={{ borderColor: isSelected ? theme.primaryHex : undefined }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl select-none">{theme.emoji}</span>
                        <div>
                          <h5 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            {theme.name}
                            {theme.id === 'amber' && (
                              <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold">Default</span>
                            )}
                          </h5>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{theme.description}</span>
                        </div>
                      </div>
                      {isSelected && (
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-slate-950 font-bold shrink-0 shadow-xs"
                          style={{ backgroundColor: theme.primaryHex }}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Color Swatch Bars */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                      <div className="flex-1 h-3 rounded-full shadow-inner" style={{ backgroundColor: theme.primaryHex }} />
                      <div className="w-12 h-3 rounded-full opacity-75 shadow-inner" style={{ backgroundColor: theme.accentHex }} />
                      <span className="text-[10px] font-mono text-slate-400">{theme.primaryHex}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: MY RFQS / QUOTATIONS */}
      {activeSubTab === 'rfqs' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-500" />
                <span>My Bulk Quotations & RFQs</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Track your wholesale price negotiations, seller counter-offers, and volume deals.
              </p>
            </div>
            <button
              onClick={fetchMyRfqs}
              disabled={loadingRfqs}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRfqs ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
          </div>

          {loadingRfqs ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Fetching your quotation requests...
            </div>
          ) : myRfqs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <FileText className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="font-black text-sm text-slate-900 dark:text-white">No Quotation Requests Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Need multiple units for your office, lab, or reseller stock? Click "Request RFQ" on any product detail page to negotiate bulk rates.
              </p>
              <button
                onClick={() => setActiveTab('shop')}
                className="px-6 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-md"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRfqs.map((rfq) => {
                const statusColor = rfq.status === 'accepted'
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                  : rfq.status === 'countered'
                  ? 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 border-sky-500/30'
                  : rfq.status === 'rejected'
                  ? 'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border-red-500/30'
                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-500/30';

                const whatsappMsg = `Assalam-o-Alaikum, I am inquiring about my RFQ quote #${rfq.id.slice(-6).toUpperCase()} for ${rfq.quantity}x ${rfq.productName}.`;
                const whatsappUrl = `https://wa.me/923015973935?text=${encodeURIComponent(whatsappMsg)}`;

                return (
                  <div
                    key={rfq.id}
                    className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <span className="font-mono text-[10px] text-slate-400">QUOTE ID: #{rfq.id.slice(-8).toUpperCase()}</span>
                        <h4 className="font-black text-slate-900 dark:text-white text-base mt-0.5">
                          {rfq.productName}
                        </h4>
                        <span className="text-xs text-slate-500">Store: {rfq.storeName || 'Zentor Hub'}</span>
                      </div>
                      <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black uppercase border ${statusColor}`}>
                        {rfq.status === 'countered' ? 'Counter-Offer Received' : rfq.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Requested Quantity</span>
                        <span className="font-black text-slate-900 dark:text-white text-sm">{rfq.quantity} units</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Your Target Price</span>
                        <span className="font-black text-slate-900 dark:text-white text-sm">PKR {Number(rfq.targetPricePerUnit).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Total Offered Value</span>
                        <span className="font-black text-amber-600 dark:text-amber-400 text-sm">PKR {Number(rfq.totalOfferedAmount).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Submitted Date</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300">{new Date(rfq.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {rfq.status === 'countered' && rfq.counterPricePerUnit && (
                      <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs space-y-1">
                        <span className="font-black text-sky-800 dark:text-sky-300 block">
                          Seller Counter Offer: PKR {Number(rfq.counterPricePerUnit).toLocaleString()} / unit (Total: PKR {(Number(rfq.counterPricePerUnit) * Number(rfq.quantity)).toLocaleString()})
                        </span>
                        {rfq.counterNotes && (
                          <p className="text-slate-600 dark:text-slate-300 italic">"{rfq.counterNotes}"</p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Discuss on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 6: WARRANTY & RMA CLAIMS */}
      {activeSubTab === 'warranty' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-500" />
                <span>Hardware Warranty & RMA Claims</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                All Zentor certified laptops come with 7-Day checking and 1-month service warranty protection.
              </p>
            </div>
            <button
              onClick={() => setShowClaimForm(!showClaimForm)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl transition-all cursor-pointer shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{showClaimForm ? 'Hide Claim Form' : 'Submit Warranty Claim'}</span>
            </button>
          </div>

          {/* New Claim Submission Form */}
          {showClaimForm && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border-2 border-amber-500/40 shadow-lg space-y-4">
              <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span>File a New Hardware RMA Claim</span>
              </h4>
              <form onSubmit={handleSubmitWarrantyClaim} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Laptop / Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lenovo ThinkPad T14 Gen 2"
                      value={claimProduct}
                      onChange={(e) => setClaimProduct(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white outline-hidden focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Device Serial Number / Service Tag *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Printed on base of laptop (e.g. PF-2A99X1)"
                      value={claimSerial}
                      onChange={(e) => setClaimSerial(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white outline-hidden focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                    Fault Issue Category
                  </label>
                  <select
                    value={claimCategory}
                    onChange={(e) => setClaimCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white outline-hidden focus:border-amber-500"
                  >
                    <option value="Screen / Display">Screen / Display (Dead pixels, lines, flicker)</option>
                    <option value="Motherboard / Power">Motherboard / Power (Won't turn on, unexpected shutdown)</option>
                    <option value="Battery / Charging">Battery / Charging (Won't charge, poor backup)</option>
                    <option value="Keyboard / Touchpad">Keyboard / Touchpad (Keys unresponsive)</option>
                    <option value="Wi-Fi / Bluetooth">Wi-Fi / Bluetooth (Connectivity drops)</option>
                    <option value="Ports / Audio / Webcam">Ports / Audio / Webcam</option>
                    <option value="Other Fault">Other Technical Fault</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                    Detailed Fault Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe exactly what happens and steps to reproduce the issue..."
                    value={claimDesc}
                    onChange={(e) => setClaimDesc(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white outline-hidden focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowClaimForm(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={claimSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {claimSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>Submit Claim to Tech Lab</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Claims List */}
          {loadingClaims ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Fetching your warranty records...
            </div>
          ) : myClaims.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="font-black text-sm text-slate-900 dark:text-white">All Systems Healthy</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have no active warranty or RMA claims on file. If any device develops an issue during your checking period, click above to file a claim.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myClaims.map((claim) => {
                const statusColor = claim.status === 'completed'
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                  : claim.status === 'approved'
                  ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300'
                  : claim.status === 'under_review'
                  ? 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300'
                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300';

                const whatsappMsg = `Assalam-o-Alaikum, I want an update on my Warranty RMA claim #${claim.id.slice(-6).toUpperCase()} for ${claim.productName} (S/N: ${claim.serialNumber}).`;
                const whatsappUrl = `https://wa.me/923015973935?text=${encodeURIComponent(whatsappMsg)}`;

                return (
                  <div
                    key={claim.id}
                    className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <span className="font-mono text-[10px] text-slate-400">CLAIM ID: #{claim.id.slice(-8).toUpperCase()}</span>
                        <h4 className="font-black text-slate-900 dark:text-white text-base mt-0.5">
                          {claim.productName}
                        </h4>
                        <span className="font-mono text-xs text-amber-600 dark:text-amber-400">S/N: {claim.serialNumber}</span>
                      </div>
                      <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black uppercase ${statusColor}`}>
                        {claim.status === 'under_review' ? 'Diagnostic Scheduled' : claim.status}
                      </span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-500">Category:</span>
                        <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full font-bold text-slate-800 dark:text-slate-200">
                          {claim.issueCategory}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-500 block mb-0.5">Reported Fault:</span>
                        <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl leading-relaxed">
                          {claim.description}
                        </p>
                      </div>

                      {claim.resolutionNotes && (
                        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs">
                          <span className="font-black text-emerald-800 dark:text-emerald-300 block">
                            Technician Resolution:
                          </span>
                          <p className="text-slate-700 dark:text-slate-200 mt-1">{claim.resolutionNotes}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Send Video of Fault on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
