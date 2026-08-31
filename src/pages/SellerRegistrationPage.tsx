import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SellerApplication, CategoryItem } from '../types';
import { CATEGORIES } from '../data/initialLaptops';
import {
  Store,
  ShieldCheck,
  Truck,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  Upload,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Building,
  CreditCard,
  FileText,
  User,
  Sparkles,
  Lock,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  Package,
  Award,
  DollarSign,
  Zap,
  Globe,
  Clock
} from 'lucide-react';

interface SellerRegistrationPageProps {
  categories?: CategoryItem[];
  setActiveTab: (tab: string) => void;
}

export const SellerRegistrationPage: React.FC<SellerRegistrationPageProps> = ({ 
  categories = CATEGORIES, 
  setActiveTab 
}) => {
  const { user, token, applyForSeller, register, openAuthModal } = useAuth();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [authMode, setAuthMode] = useState<'existing' | 'new'>(user ? 'existing' : 'new');

  // Account creation fields for new users
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountPhone, setAccountPhone] = useState('');

  // Seller store form data
  const [formData, setFormData] = useState<SellerApplication>({
    storeName: '',
    tagline: '',
    description: '',
    logoUrl: '',
    bannerUrl: '',
    phone: user?.phone || '',
    whatsapp: user?.phone || '',
    email: user?.email || '',
    city: 'Lahore',
    address: '',
    departments: ['Electronics', 'Fashion & Clothing'],
    returnPolicy: '7 Days Replacement Warranty for any hardware or manufacturing defects. Products must be returned in original undamaged condition with full packaging.',
    shippingPolicy: 'Dispatched within 24 hours of order confirmation. Nationwide delivery across Pakistan via express couriers with live tracking.',
    businessRegistration: '',
    taxId: '',
    bankTitle: '',
    bankAccountNumber: '',
    bankName: 'Meezan Bank',
    easyPaisaNumber: '',
    jazzCashNumber: '',
    acceptedTerms: false
  });

  const [existingApp, setExistingApp] = useState<SellerApplication | null>(null);

  // Sync user info and existing application if user is logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        whatsapp: prev.whatsapp || user.phone || ''
      }));
      setAuthMode('existing');
    }
    if (user && token) {
      fetch('/api/sellers/my-application', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(async r => {
          try {
            const text = await r.text();
            return JSON.parse(text);
          } catch {
            return { success: false };
          }
        })
        .then(data => {
          if (data && data.success && data.application) {
            setExistingApp(data.application);
            setFormData(prev => ({
              ...prev,
              ...data.application,
              phone: data.application.phone || user?.phone || prev.phone,
              email: data.application.email || user?.email || prev.email,
              acceptedTerms: true
            }));
          }
        })
        .catch(() => {});
    }
  }, [user, token]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  const handleFileUpload = async (file: File, type: 'logo' | 'banner') => {
    const isLogo = type === 'logo';
    if (isLogo) setUploadingLogo(true);
    else setUploadingBanner(true);

    try {
      const uploadData = new FormData();
      uploadData.append('image', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormData(prev => ({
          ...prev,
          [isLogo ? 'logoUrl' : 'bannerUrl']: data.url
        }));
      } else {
        // Fallback to mock object URL for client preview
        const mockUrl = URL.createObjectURL(file);
        setFormData(prev => ({
          ...prev,
          [isLogo ? 'logoUrl' : 'bannerUrl']: mockUrl
        }));
      }
    } catch {
      const mockUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        [isLogo ? 'logoUrl' : 'bannerUrl']: mockUrl
      }));
    } finally {
      if (isLogo) setUploadingLogo(false);
      else setUploadingBanner(false);
    }
  };

  const handleDepartmentToggle = (deptName: string) => {
    setFormData(prev => {
      const exists = prev.departments.includes(deptName);
      if (exists) {
        if (prev.departments.length === 1) return prev;
        return { ...prev, departments: prev.departments.filter(d => d !== deptName) };
      } else {
        return { ...prev, departments: [...prev.departments, deptName] };
      }
    });
  };

  const validateStep = (step: number): boolean => {
    setErrorMsg(null);

    if (step === 1) {
      if (!user && authMode === 'new') {
        if (!accountName.trim()) {
          setErrorMsg('Please enter your full name.');
          return false;
        }
        if (!accountEmail.trim() || !accountEmail.includes('@')) {
          setErrorMsg('Please enter a valid business email address.');
          return false;
        }
        if (!accountPassword || accountPassword.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          return false;
        }
        if (!accountPhone.trim()) {
          setErrorMsg('Please enter your active mobile / WhatsApp number.');
          return false;
        }
      }
      return true;
    }

    if (step === 2) {
      if (!formData.storeName.trim()) {
        setErrorMsg('Please provide your official Store Name.');
        return false;
      }
      if (!formData.description.trim()) {
        setErrorMsg('Please enter a brief description or bio for your store.');
        return false;
      }
      if (formData.departments.length === 0) {
        setErrorMsg('Please choose at least one product department you intend to sell in.');
        return false;
      }
      return true;
    }

    if (step === 3) {
      if (!formData.phone.trim()) {
        setErrorMsg('Please provide a business contact phone number.');
        return false;
      }
      if (!formData.whatsapp.trim()) {
        setErrorMsg('Please provide an active WhatsApp number for order alerts.');
        return false;
      }
      if (!formData.address.trim()) {
        setErrorMsg('Please enter your dispatch / warehouse address for courier pickup.');
        return false;
      }
      return true;
    }

    if (step === 4) {
      if (!formData.acceptedTerms) {
        setErrorMsg('You must agree to the Zentor Seller Agreement & Marketplace Standards to complete registration.');
        return false;
      }
      return true;
    }

    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(4, prev + 1));
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setErrorMsg(null);
    setCurrentStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!validateStep(4)) return;

    setLoading(true);

    try {
      // If user is not logged in and chose new account, register first
      if (!user && authMode === 'new') {
        const regRes = await register(accountName, accountEmail, accountPassword, accountPhone);
        if (!regRes.success) {
          setErrorMsg(regRes.message || 'Account creation failed. Please try a different email.');
          setLoading(false);
          return;
        }
        if (regRes.requiresVerification) {
          setSuccessMsg('Account created! Please verify your email via the OTP verification prompt to complete seller onboarding.');
          setLoading(false);
          return;
        }
      }

      const submissionData = {
        ...formData,
        email: formData.email || accountEmail || user?.email || '',
        phone: formData.phone || accountPhone || user?.phone || '',
        whatsapp: formData.whatsapp || accountPhone || user?.phone || ''
      };

      const result = await applyForSeller(submissionData);
      if (result.success) {
        setSuccessMsg('🎉 Application submitted successfully! Your store is now under review by our onboarding team (12-24 business hours). Navigating to your status portal...');
        setTimeout(() => {
          setActiveTab('seller-dashboard');
        }, 2200);
      } else {
        setErrorMsg(result.message || 'Registration failed. Please check your submission.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during seller registration.');
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      q: 'How much does it cost to register and sell on Zentor?',
      a: 'Registering on Zentor Marketplace has 0 upfront fee. Listing products is completely free. We charge a minimal transparent commission (5%) only when a successful sale is completed and delivered.'
    },
    {
      q: 'How and when do I get paid for my sales?',
      a: 'Payouts are processed weekly directly to your designated Pakistani Bank Account (Meezan, HBL, UBL, etc.), EasyPaisa, or JazzCash upon courier delivery confirmation.'
    },
    {
      q: 'Who handles shipping and logistics across Pakistan?',
      a: 'Zentor connects you with nationwide courier partners (TCS, Leopard, Call Courier, Trax) supporting Cash on Delivery (COD) in 150+ Pakistani cities with integrated order tracking.'
    },
    {
      q: 'Can I sell in multiple categories simultaneously?',
      a: 'Yes! Zentor is a universal shopping marketplace supporting all legal consumer categories including Electronics, Fashion, Beauty, Home & Living, Health, Sports, Automotive, and Grocery.'
    }
  ];

  const isApprovedSeller = user?.role === 'seller' || user?.sellerStatus === 'approved' || existingApp?.status === 'approved';
  const isPendingSeller = !isApprovedSeller && (user?.sellerStatus === 'pending' || existingApp?.status === 'pending');

  if (isApprovedSeller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-fade-in font-sans">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-500/30 p-8 sm:p-12 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto border border-emerald-500/20 shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-3 max-w-lg mx-auto">
            <span className="text-[10px] font-black uppercase tracking-wider px-3.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 inline-block">
              Approved Merchant
            </span>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Your Store is Live & Approved!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Congratulations! Your seller store <strong className="text-slate-900 dark:text-white font-bold">{existingApp?.storeName || 'Merchant Store'}</strong> is actively registered on Zentor Marketplace.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-left max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Store Name</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{existingApp?.storeName || 'Registered Store'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Account Email</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{user?.email || existingApp?.email}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Active City</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.city || 'Pakistan'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Listing Commission</span>
              <span className="font-bold text-amber-500 font-black">5% per Delivered Order</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setActiveTab('seller-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>Open Seller Dashboard</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('stores');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Explore Store Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isPendingSeller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-fade-in font-sans">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-500/30 p-8 sm:p-12 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
            <Clock className="w-10 h-10 text-amber-500 animate-pulse" />
          </div>

          <div className="space-y-3 max-w-lg mx-auto">
            <span className="text-[10px] font-black uppercase tracking-wider px-3.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full border border-amber-500/20 inline-block">
              Application Under Review
            </span>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Your Application is Being Reviewed
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your registration application for <strong className="text-slate-900 dark:text-white font-bold">{existingApp?.storeName || 'Your Store'}</strong> has been safely recorded and is awaiting administrative approval.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-left max-w-xl mx-auto space-y-3">
            <div className="flex items-center justify-between text-xs font-bold border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-slate-500">Estimated Turnaround:</span>
              <span className="text-amber-500 font-bold">12 to 24 Business Hours</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Store Name</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.storeName || 'Registered Store'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Contact Email</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.email || user?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Phone / WhatsApp</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.phone || existingApp?.whatsapp || user?.phone || 'On file'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.city || 'Pakistan'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setActiveTab('seller-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>View Seller Portal Status</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Browse Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-12 animate-fade-in font-sans">
      
      {/* 1. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-950 via-slate-900 to-amber-950 border border-slate-800 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-16 -top-16 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 bottom-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
            <Store className="w-3.5 h-3.5" />
            <span>Zentor Multi-Vendor Partner Program</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Register Your Store on <span className="text-amber-500">Zentor Marketplace</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Expand your business nationwide. Sell across 14 legal consumer categories with zero listing fees, integrated Cash on Delivery (COD) across 150+ Pakistani cities, and guaranteed weekly payouts.
          </p>
        </div>

        {/* Metric Pillars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-8 border-t border-slate-800/80 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-amber-400 font-black text-lg sm:text-xl">0%</div>
            <div className="text-slate-300 font-bold mt-0.5">Listing & Setup Fee</div>
            <div className="text-[11px] text-slate-400">List unlimited products</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-emerald-400 font-black text-lg sm:text-xl">150+ Cities</div>
            <div className="text-slate-300 font-bold mt-0.5">Nationwide COD</div>
            <div className="text-[11px] text-slate-400">Integrated courier logistics</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-blue-400 font-black text-lg sm:text-xl">Weekly</div>
            <div className="text-slate-300 font-bold mt-0.5">Direct Payouts</div>
            <div className="text-[11px] text-slate-400">Bank, EasyPaisa, JazzCash</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-purple-400 font-black text-lg sm:text-xl">24/7</div>
            <div className="text-slate-300 font-bold mt-0.5">Seller Portal</div>
            <div className="text-[11px] text-slate-400">Live order & inventory dashboard</div>
          </div>
        </div>
      </div>

      {/* 2. PROGRESS STEPPER */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
          
          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 1 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 1 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 1 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 1 ? <CheckCircle className="w-4 h-4" /> : '1'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Account & Owner</span>
            <span className="text-[10px] font-bold sm:hidden">Owner</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 2 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 2 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 2 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 2 ? <CheckCircle className="w-4 h-4" /> : '2'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Store & Categories</span>
            <span className="text-[10px] font-bold sm:hidden">Store</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 3 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 3 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 3 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 3 ? <CheckCircle className="w-4 h-4" /> : '3'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Dispatch & Payouts</span>
            <span className="text-[10px] font-bold sm:hidden">Payouts</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 4 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 4 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              4
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Review & Launch</span>
            <span className="text-[10px] font-bold sm:hidden">Launch</span>
          </div>

        </div>
      </div>

      {/* 3. MAIN REGISTRATION FORM */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-lg relative">
        
        {/* Existing Application Alerts */}
        {existingApp?.status === 'pending' && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-300 font-bold">
              <Clock className="w-5 h-5 shrink-0 text-amber-500 animate-pulse" />
              <span>You have a pending store application for "{existingApp.storeName}" currently under review.</span>
            </div>
            <button
              onClick={() => setActiveTab('seller-dashboard')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-xs transition-colors shrink-0"
            >
              View Review Status
            </button>
          </div>
        )}

        {existingApp?.status === 'rejected' && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-500/30 rounded-2xl flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2.5 text-red-700 dark:text-red-300 font-bold">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>Your previous application requires updates before approval:</span>
            </div>
            {existingApp.rejectionReason && (
              <p className="text-red-600 dark:text-red-400 pl-7 text-xs">
                "{existingApp.rejectionReason}"
              </p>
            )}
            <span className="text-[11px] text-slate-500 pl-7">
              Your previous details have been pre-filled below. Please revise the necessary fields and submit.
            </span>
          </div>
        )}

        {/* Error / Success Notifications */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-3">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleFinalSubmit} className="space-y-8 text-xs">
          
          {/* STEP 1: OWNER & ACCOUNT AUTH */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-500" />
                  <span>Step 1: Seller Account & Verification</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Enter your credentials to manage your store, receive order alerts, and access payout reports.
                </p>
              </div>

              {user ? (
                <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="font-black text-sm text-slate-900 dark:text-white">{user.name}</div>
                      <div className="text-slate-500 dark:text-slate-400">{user.email}</div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Logged In via Firebase Auth
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="text-xs font-bold text-amber-600 hover:text-amber-500 underline"
                  >
                    Switch Account
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 max-w-sm">
                    <button
                      type="button"
                      onClick={() => setAuthMode('new')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        authMode === 'new'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      New Seller Registration
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="flex-1 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
                    >
                      Already Have Account? Sign In
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Seller Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          placeholder="e.g. Muhammad Zulqarnain"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Business Email Address *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={accountEmail}
                          onChange={(e) => {
                            setAccountEmail(e.target.value);
                            setFormData(prev => ({ ...prev, email: e.target.value }));
                          }}
                          placeholder="seller@yourstore.pk"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Account Password (min. 6 characters) *
                      </label>
                      <div className="relative">
                        <input
                          type="password"
                          required
                          value={accountPassword}
                          onChange={(e) => setAccountPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Mobile Phone / WhatsApp Number *
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          required
                          value={accountPhone}
                          onChange={(e) => {
                            setAccountPhone(e.target.value);
                            setFormData(prev => ({ ...prev, phone: e.target.value, whatsapp: e.target.value }));
                          }}
                          placeholder="0331 9060667"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Store Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: STORE IDENTITY, BRANDING & CATEGORIES */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Store className="w-5 h-5 text-amber-500" />
                  <span>Step 2: Store Branding & Product Categories</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Define your unique store identity and select all categories in which you plan to list products.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Official Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    placeholder="e.g. Apex Tech & Trends, Lahore Mart"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  {formData.storeName && (
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      Store URL: <span className="text-amber-500 font-mono">zentor.pk/stores/{formData.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
                    </span>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Store Tagline / Catchphrase
                  </label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="e.g. 100% Genuine Tech, Direct Import & Fast Dispatch"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Store Story & Quality Commitment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell buyers about your products, quality inspection standards, warranties, and dispatch speed..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Logo & Banner Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Store Logo (Square 1:1)
                  </label>
                  <div className="flex items-center gap-3">
                    {formData.logoUrl ? (
                      <img
                        src={formData.logoUrl}
                        alt="Logo"
                        className="w-12 h-12 rounded-xl object-cover border border-amber-500"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold cursor-pointer transition-colors text-[11px]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                        />
                      </label>
                      <input
                        type="url"
                        value={formData.logoUrl}
                        onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                        placeholder="Or paste Logo URL"
                        className="w-full text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Store Cover Banner (Wide 16:9)
                  </label>
                  <div className="flex items-center gap-3">
                    {formData.bannerUrl ? (
                      <img
                        src={formData.bannerUrl}
                        alt="Banner"
                        className="w-20 h-12 rounded-xl object-cover border border-amber-500"
                      />
                    ) : (
                      <div className="w-20 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold cursor-pointer transition-colors text-[11px]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
                        />
                      </label>
                      <input
                        type="url"
                        value={formData.bannerUrl}
                        onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                        placeholder="Or paste Banner URL"
                        className="w-full text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Category Multi-Selector */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Select All Departments You Wish to Sell In * ({formData.departments.length} selected)
                  </label>
                  <span className="text-[11px] text-amber-500 font-bold">14 Departments Supported</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {displayCategories.map((cat) => {
                    const isSelected = formData.departments.includes(cat.name);
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => handleDepartmentToggle(cat.name)}
                        className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-300 font-black shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        {isSelected && <CheckCircle className="w-4 h-4 text-amber-500 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Dispatch & Payouts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DISPATCH WAREHOUSE & PAYOUT DETAILS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-500" />
                  <span>Step 3: Dispatch Warehouse & Bank Payout Details</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Specify where couriers will collect parcels and where your weekly sales revenue will be deposited.
                </p>
              </div>

              {/* Warehouse & Dispatch */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span>Courier Pickup Location & City</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Dispatch City *
                    </label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Lahore">Lahore</option>
                      <option value="Karachi">Karachi</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                      <option value="Peshawar">Peshawar</option>
                      <option value="Quetta">Quetta</option>
                      <option value="Sialkot">Sialkot</option>
                      <option value="Gujranwala">Gujranwala</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Other">Other City</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Business Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0331 9060667"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      WhatsApp Support Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      placeholder="+92 331 9060667"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Complete Physical Warehouse / Store Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Shop #45, Hafeez Center, Main Boulevard, Gulberg III, Lahore"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Earnings Payout & Bank Account */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span>Earnings Payout Accounts (Weekly Direct Transfer)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      placeholder="e.g. Meezan Bank, HBL, Bank Alfalah"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Account Title
                    </label>
                    <input
                      type="text"
                      value={formData.bankTitle}
                      onChange={(e) => setFormData({ ...formData, bankTitle: e.target.value })}
                      placeholder="e.g. Muhammad Zulqarnain"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Account Number / IBAN
                    </label>
                    <input
                      type="text"
                      value={formData.bankAccountNumber}
                      onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                      placeholder="PK00MEZN00000000000000"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      EasyPaisa Account Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.easyPaisaNumber}
                      onChange={(e) => setFormData({ ...formData, easyPaisaNumber: e.target.value })}
                      placeholder="0331 9060667"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      JazzCash Account Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.jazzCashNumber}
                      onChange={(e) => setFormData({ ...formData, jazzCashNumber: e.target.value })}
                      placeholder="0331 9060667"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Review & Policies</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW, POLICIES & LAUNCH */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-500" />
                  <span>Step 4: Store Policies & Marketplace Agreement</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Review your store policies, agree to Zentor seller guidelines, and launch your marketplace store.
                </p>
              </div>

              {/* Summary Overview Card */}
              <div className="p-4 sm:p-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Store logo" className="w-12 h-12 rounded-xl object-cover border border-amber-500" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-black text-sm text-slate-900 dark:text-white">{formData.storeName || 'Your Store Name'}</h4>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px]">{formData.city}, Pakistan • {formData.departments.length} Selected Categories</p>
                    </div>
                  </div>
                  <span className="bg-amber-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-[10px] uppercase">
                    Ready to Launch
                  </span>
                </div>
              </div>

              {/* Policies Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Return & Warranty Policy *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.returnPolicy}
                    onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Shipping & Dispatch SLA *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.shippingPolicy}
                    onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.acceptedTerms}
                  onChange={(e) => setFormData({ ...formData, acceptedTerms: e.target.checked })}
                  className="w-4 h-4 text-amber-500 rounded accent-amber-500 mt-0.5"
                />
                <div className="text-left leading-relaxed">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    I accept the Zentor Multi-Vendor Marketplace Terms & Seller Agreement *
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    I agree to list only genuine products as described, fulfill orders within 24-48 hours, honor checking warranties, and maintain high customer satisfaction standards.
                  </p>
                </div>
              </label>

              <div className="pt-4 flex justify-between items-center gap-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3.5 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Registering & Launching Store...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Complete Registration & Open Store</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>

      {/* 4. SELLER ONBOARDING ADVANTAGES & FAQ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left: Seller Guarantees */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Why Top Brands & Retailers Sell on Zentor</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 font-bold shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Instant Verification & Product Publishing</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Upload products with custom specs, images, wholesale prices, and discounts in seconds.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 font-bold shrink-0">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Guaranteed Payouts with Zero Fraud Risk</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Automated invoice reconciliation and direct bank transfers keep your cash flow smooth.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 font-bold shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Dedicated Store Webpage & SEO</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Every vendor receives an independent branded storefront (`/stores/your-store`) with custom logo and banner.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Seller FAQ Accordion */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="space-y-2 text-xs">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-3.5 text-left font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-amber-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3.5 pt-1 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
