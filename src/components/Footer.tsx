import React from 'react';
import { 
  PhoneCall, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Clock, 
  ChevronRight,
  MessageSquare,
  Sparkles,
  Lock
} from 'lucide-react';
import { StoreSettings } from '../types';
import { ZentorLogo } from './ZentorLogo';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  storeSettings: StoreSettings;
  onOpenLiveChat?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab, storeSettings, onOpenLiveChat }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Trust Value Propositions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-slate-800">
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100% Genuine Certified Stock</h4>
              <p className="text-xs text-slate-400 mt-1">Authentic verified products across fashion, home living, beauty, tech & electronics.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 rounded-xl bg-emerald-600/20 text-emerald-400 shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Nationwide Express Delivery</h4>
              <p className="text-xs text-slate-400 mt-1">Safe insured courier delivery across Lahore, Karachi, Islamabad & 150+ cities.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 rounded-xl bg-blue-600/20 text-blue-400 shrink-0">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Flexible Pakistan Payments</h4>
              <p className="text-xs text-slate-400 mt-1">Cash on Delivery, EasyPaisa, JazzCash, and Bank Transfer supported.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 rounded-xl bg-purple-600/20 text-purple-400 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Checking & Hardware Warranty</h4>
              <p className="text-xs text-slate-400 mt-1">Full replacement and technical checking warranty on all orders.</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 py-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <ZentorLogo size="lg" variant="light" customLogoUrl={storeSettings.logoUrl} />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              <strong>Zentor</strong> is Pakistan's premier multi-vendor mega marketplace. Supplying millions of authentic products across fashion, home & kitchen, beauty, consumer electronics, tech workstations, sports, and daily essentials at unmatched wholesale & retail rates.
            </p>

            <div className="pt-2 space-y-2 text-xs">
              <div className="flex items-center gap-2.5 text-slate-300">
                <PhoneCall className="w-4 h-4 text-amber-400" />
                <span className="font-bold">WhatsApp / Direct Call:</span>
                <a href={`https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '')}`} className="text-amber-400 hover:underline">
                  {storeSettings.whatsappNumber || '+923015973935'}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-slate-300">
                <Mail className="w-4 h-4 text-amber-400" />
                <span className="font-bold">Official Admin Email:</span>
                <a href={`mailto:${storeSettings.adminEmail || 'zentor.admin@gmail.com'}`} className="text-slate-200 font-mono hover:text-amber-400">
                  {storeSettings.adminEmail || 'zentor.admin@gmail.com'}
                </a>
              </div>
            </div>
          </div>

          {/* Marketplace Categories */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                14 Departments
              </h4>
              <button 
                onClick={() => setActiveTab('categories')} 
                className="text-[10px] text-amber-400 hover:underline font-bold"
              >
                View All &rarr;
              </button>
            </div>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Fashion & Clothing
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Electronics & Phones
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Beauty & Personal Care
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Home & Living
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Health & Wellness
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Grocery & Daily Food
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Customer Support
            </h4>
            <ul className="space-y-2 text-xs">
              {onOpenLiveChat && (
                <li>
                  <button onClick={onOpenLiveChat} className="text-amber-400 font-bold hover:text-amber-300 flex items-center gap-1 transition-colors">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> ⚡ 24/7 AI Live Chat Agent
                  </button>
                </li>
              )}
              <li>
                <button onClick={() => setActiveTab('tracking')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Live Order Tracking
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('wholesale')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Wholesale Inquiry
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('policy-warranty')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Warranty Policy
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('policy-shipping')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Shipping & Delivery Rates
                </button>
              </li>
              <li>
                <a 
                  href="/deployment-guide.html" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-amber-400 font-bold hover:text-amber-300 flex items-center gap-1 transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" /> 📥 Export & PDF Manual
                </a>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Contact Support Team
                </button>
              </li>
            </ul>
          </div>

          {/* Payment & Trust Verification */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Payment & Security
            </h4>
            <p className="text-xs text-slate-400">
              Encrypted checkout with verified support for EasyPaisa, JazzCash, Meezan Bank, and Nationwide Cash on Delivery (COD).
            </p>

            <div className="pt-1 space-y-2">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="leading-tight">
                  <strong className="text-white block text-[11px]">256-Bit SSL Encrypted</strong>
                  <span className="text-[10px] text-slate-400">Zero-Trust Protected Orders</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
                <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="leading-tight">
                  <strong className="text-white block text-[11px]">TCS & Trax Verified</strong>
                  <span className="text-[10px] text-slate-400">Tracked Express Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright & Disclaimer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong>Zentor</strong> (Zentor Multi-Vendor Mega Marketplace PK). All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <button onClick={() => setActiveTab('policy-terms')} className="hover:text-slate-300">Terms of Service</button>
            <span>•</span>
            <button onClick={() => setActiveTab('policy-privacy')} className="hover:text-slate-300">Privacy Policy</button>
            <span>•</span>
            <button onClick={() => setActiveTab('policy-returns')} className="hover:text-slate-300">Return Policy</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
