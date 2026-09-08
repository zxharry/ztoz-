import React, { useState } from 'react';
import { X, Video, MessageSquare, CheckCircle2, ShieldCheck, Eye, Sparkles, Phone } from 'lucide-react';
import { Product } from '../types';

interface VideoDemoRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export const VideoDemoRequestModal: React.FC<VideoDemoRequestModalProps> = ({
  isOpen,
  onClose,
  product
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [inspectPoints, setInspectPoints] = useState({
    screen: true,
    hinges: true,
    keyboard: true,
    battery: true,
    ports: false
  });

  if (!isOpen) return null;

  const handleLaunchWhatsApp = () => {
    const checks = [
      inspectPoints.screen ? 'Display & Pixel Test' : '',
      inspectPoints.hinges ? 'Hinges & Body Corners' : '',
      inspectPoints.keyboard ? 'Keyboard Backlight & Keys' : '',
      inspectPoints.battery ? 'Battery Health & Charger' : '',
      inspectPoints.ports ? 'USB/Type-C & HDMI Ports' : ''
    ].filter(Boolean).join(', ');

    const text = `Assalam o Alaikum! I am interested in buying this laptop on Zentor Marketplace:%0A%0A` +
      `💻 *Device:* ${product.name}%0A` +
      `🏷️ *SKU:* ${product.sku || 'N/A'}%0A` +
      `💰 *Price:* PKR ${product.price.toLocaleString()}%0A` +
      (product.storeName ? `🏬 *Seller Store:* ${product.storeName}%0A` : '') +
      `📹 *Requested Video Inspection:* Please send a 30-second WhatsApp video showing: ${checks}.%0A%0A` +
      (customerName ? `Buyer Name: ${customerName}%0A` : '') +
      `Ready to place order once verified. Thank you!`;

    const sellerPhone = product.sellerPhone || '923015973935';
    window.open(`https://wa.me/${sellerPhone.replace(/[^0-9]/g, '') || '923015973935'}?text=${text}`, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Request 30-Sec Live Video Inspection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                100% Transparency • Inspect the exact unit before shipping
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/50 rounded-2xl flex items-center gap-3">
            <img
              src={product.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80'}
              alt={product.name}
              className="w-12 h-12 rounded-xl object-cover border border-indigo-200 dark:border-indigo-800"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {product.name}
              </h4>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                PKR {product.price.toLocaleString()} • {product.condition || 'Pre-Owned'}
              </p>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-2">
              Select What You Want Verified in the Video:
            </label>
            <div className="space-y-2">
              {[
                { key: 'screen', label: 'Display & Brightness (Pixel test, no lines or spots)' },
                { key: 'hinges', label: 'Body Hinges & Corners (Casing condition, no dents)' },
                { key: 'keyboard', label: 'Keyboard Backlight & Keypad response' },
                { key: 'battery', label: 'Battery Health screen & Original Charger' },
                { key: 'ports', label: 'Side USB, Type-C, and HDMI Ports inspection' }
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer text-xs"
                >
                  <input
                    type="checkbox"
                    checked={(inspectPoints as any)[item.key]}
                    onChange={(e) =>
                      setInspectPoints((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 rounded-md"
                  />
                  <span className="text-slate-700 dark:text-slate-300 font-medium">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Your Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Bilal"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Your WhatsApp
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0300XXXXXXX"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              Our sellers dispatch videos directly via WhatsApp within 15–30 minutes during shop hours (11am – 9pm).
            </span>
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleLaunchWhatsApp}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send Request on WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
