import React from 'react';
import { ShieldCheck, RotateCcw, FileText, Lock, CheckCircle2 } from 'lucide-react';

interface PolicyPagesProps {
  policyType: 'warranty' | 'return' | 'terms' | 'privacy';
}

export const PolicyPages: React.FC<PolicyPagesProps> = ({ policyType }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      {policyType === 'warranty' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center font-bold shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-widest block">ZENTOR BUYER PROTECTION</span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Official Checking Warranty & Guarantee Policy</h1>
            </div>
          </div>

          <p className="font-semibold text-slate-800 dark:text-slate-200">
            At Zentor Mega Marketplace, every verified seller and product listing undergoes a comprehensive quality and authenticity review before shipment. To ensure complete peace of mind, we provide a 30-Day Official Checking Warranty on eligible tech and electronics.
          </p>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">1. What is Covered under Warranty:</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>Motherboard defects, boot failures, or unexpected power shutdowns.</li>
              <li>Display screen dead pixels, flickering, or backlight failure.</li>
              <li>Keyboard key malfunctions, trackpad errors, and backlight issues.</li>
              <li>RAM and NVMe SSD reading/writing hardware errors.</li>
              <li>Battery charging failure or drastic discharge below 85% capacity.</li>
              <li>Wi-Fi card, Bluetooth adapter, and physical USB/Type-C port failures.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">2. Exclusions (What is Not Covered):</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>Physical damage, screen cracks, or drops after delivery.</li>
              <li>Liquid spillage, water ingress, or chemical exposure.</li>
              <li>Electrical surge damage caused by unstable power outlets or ungrounded extension cords.</li>
              <li>Removal or tampering of Zentor or vendor warranty security stickers.</li>
              <li>Unauthorized software BIOS flashing or third-party repair attempts.</li>
            </ul>
          </div>

          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-700 dark:text-amber-300 font-medium">
            Warranty Claim Process: Simply contact our support team on WhatsApp (+923319060667) with your order number and a brief video explaining the issue. We will arrange return courier pickup or replacement.
          </div>
        </div>
      )}

      {policyType === 'return' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-bold shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest block">EASY RETURNS</span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Return & Refund Policy</h1>
            </div>
          </div>

          <p>
            We want you to be 100% satisfied with your purchase. If your item arrives damaged, defective, or does not match the advertised specifications, you are eligible for a replacement or refund within 7 days of delivery.
          </p>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Eligibility Conditions:</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
              <li>Item must be reported within 7 days from the courier delivery date.</li>
              <li>Product must be returned in its original condition with all included accessories and packaging.</li>
              <li>Zentor verification seals must remain intact.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Refund Timeline:</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Once our inspection team receives and verifies the returned unit, refunds will be credited back via EasyPaisa, JazzCash, or Bank Transfer within 24 - 48 hours.
            </p>
          </div>
        </div>
      )}

      {policyType === 'terms' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center font-bold shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-purple-600 uppercase tracking-widest block">LEGAL AGREEMENT</span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Terms & Conditions</h1>
            </div>
          </div>

          <p>
            Welcome to Zentor Mega Marketplace. By placing an order or browsing our catalogue, you agree to comply with Pakistani commercial laws and store terms outlined herein.
          </p>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">1. Product Authenticity & Quality Grades</h3>
            <p className="text-slate-600 dark:text-slate-400">
              All items on Zentor are sourced directly from verified manufacturers, distributors, and certified importers. Grade A / A+ pre-owned corporate stock undergoes multi-point testing to guarantee 100% operational hardware performance.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">2. Pricing & Payments</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Prices are listed in Pakistani Rupees (PKR / Rs.) and include standard taxes. We reserve the right to modify prices based on currency fluctuations or stock availability.
            </p>
          </div>
        </div>
      )}

      {policyType === 'privacy' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-2xl flex items-center justify-center font-bold shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-600 uppercase tracking-widest block">DATA PROTECTION</span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Privacy Policy</h1>
            </div>
          </div>

          <p>
            Zentor Mega Marketplace respects your privacy. We strictly collect customer contact numbers, addresses, and order details solely for shipment fulfillment and warranty record verification. We NEVER sell or rent your personal information to third-party advertisers.
          </p>
        </div>
      )}
    </div>
  );
};
