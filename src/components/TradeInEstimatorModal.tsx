import React, { useState } from 'react';
import { X, RefreshCw, Smartphone, Laptop, CheckCircle2, ArrowRight, MessageSquare, ShieldCheck, Sparkles, HelpCircle } from 'lucide-react';
import { Product } from '../types';

interface TradeInEstimatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetProduct?: Product;
}

export const TradeInEstimatorModal: React.FC<TradeInEstimatorModalProps> = ({
  isOpen,
  onClose,
  targetProduct
}) => {
  const [brand, setBrand] = useState('Dell');
  const [cpuType, setCpuType] = useState('Core i5 8th-10th Gen');
  const [ram, setRam] = useState('16GB');
  const [storage, setStorage] = useState('256GB - 512GB SSD');
  const [condition, setCondition] = useState<'mint' | 'good' | 'battery_issue' | 'screen_flaw'>('good');
  const [contactWhatsApp, setContactWhatsApp] = useState('');

  if (!isOpen) return null;

  // Realistically calculated trade-in valuation formula based on Pakistani market (Hafeez Centre / Techno City averages)
  const calculateEstimate = () => {
    let base = 25000;

    // CPU adjustments
    if (cpuType.includes('Apple M1')) base = 120000;
    else if (cpuType.includes('Apple M2')) base = 180000;
    else if (cpuType.includes('Core i7 11th-13th')) base = 95000;
    else if (cpuType.includes('Core i7 8th-10th')) base = 58000;
    else if (cpuType.includes('Core i5 11th-12th')) base = 75000;
    else if (cpuType.includes('Core i5 8th-10th')) base = 48000;
    else if (cpuType.includes('Ryzen 5 / 7 5000+')) base = 85000;
    else if (cpuType.includes('Core i5/i7 6th-7th')) base = 32000;

    // RAM adjustments
    if (ram === '32GB+') base += 10000;
    else if (ram === '16GB') base += 5000;
    else if (ram === '8GB') base += 0;

    // Storage adjustments
    if (storage.includes('1TB')) base += 8000;

    // Condition Multipliers
    let multiplier = 1.0;
    if (condition === 'mint') multiplier = 1.1;
    else if (condition === 'good') multiplier = 0.95;
    else if (condition === 'battery_issue') multiplier = 0.8;
    else if (condition === 'screen_flaw') multiplier = 0.65;

    const mid = Math.round(base * multiplier / 500) * 500;
    const min = Math.round((mid * 0.92) / 500) * 500;
    const max = Math.round((mid * 1.08) / 500) * 500;

    return { min, max, mid };
  };

  const estimate = calculateEstimate();
  const netUpgradePrice = targetProduct ? Math.max(0, targetProduct.price - estimate.mid) : 0;

  const handleWhatsAppConsult = () => {
    const text = `Assalam o Alaikum! I want to trade in my laptop on Zentor Marketplace:%0A%0A` +
      `💻 *My Current Laptop:* ${brand} (${cpuType}, ${ram} RAM, ${storage})%0A` +
      `✨ *Condition:* ${condition.toUpperCase()}%0A` +
      `💰 *Estimated Value:* PKR ${estimate.min.toLocaleString()} - ${estimate.max.toLocaleString()}%0A` +
      (targetProduct ? `🎯 *Buying Instead:* ${targetProduct.name} (PKR ${targetProduct.price.toLocaleString()})%0A` : '') +
      `Please inspect my photos/specs and provide the final trade-in voucher value.`;

    window.open(`https://wa.me/923015973935?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Laptop Trade-In & Upgrade Estimator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Exchange your old laptop for instant cash or credit towards your next device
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[75vh]">
          
          {/* Target Product Banner */}
          {targetProduct && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <Laptop className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[240px]">
                  Upgrading to: {targetProduct.name}
                </span>
              </div>
              <span className="font-black text-amber-600 dark:text-amber-400 whitespace-nowrap">
                PKR {targetProduct.price.toLocaleString()}
              </span>
            </div>
          )}

          {/* Form Controls */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Laptop Brand
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="Dell">Dell</option>
                  <option value="HP">HP</option>
                  <option value="Lenovo">Lenovo (ThinkPad/IdeaPad)</option>
                  <option value="Apple">Apple (MacBook Pro/Air)</option>
                  <option value="Asus">Asus (ROG/ZenBook)</option>
                  <option value="Acer">Acer</option>
                  <option value="MSI">MSI Gaming</option>
                  <option value="Microsoft">Microsoft Surface</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Processor / Generation
                </label>
                <select
                  value={cpuType}
                  onChange={(e) => setCpuType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="Core i5 8th-10th Gen">Intel Core i5 (8th-10th Gen)</option>
                  <option value="Core i5 11th-12th Gen">Intel Core i5 (11th-12th Gen)</option>
                  <option value="Core i7 8th-10th Gen">Intel Core i7 (8th-10th Gen)</option>
                  <option value="Core i7 11th-13th Gen">Intel Core i7 (11th-13th Gen)</option>
                  <option value="Core i5/i7 6th-7th Gen">Intel Core i5/i7 (6th-7th Gen)</option>
                  <option value="Ryzen 5 / 7 5000+ Series">AMD Ryzen 5 / 7 (5000+)</option>
                  <option value="Apple M1 Chip">Apple Silicon M1</option>
                  <option value="Apple M2 Chip">Apple Silicon M2</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Installed RAM
                </label>
                <select
                  value={ram}
                  onChange={(e) => setRam(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="8GB">8GB RAM</option>
                  <option value="16GB">16GB RAM</option>
                  <option value="32GB+">32GB or More</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Primary Storage
                </label>
                <select
                  value={storage}
                  onChange={(e) => setStorage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="256GB - 512GB SSD">256GB - 512GB SSD</option>
                  <option value="1TB NVMe SSD">1TB NVMe SSD</option>
                  <option value="500GB - 1TB HDD">Traditional HDD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Physical Condition & Working State
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'mint', label: 'Grade A+ Mint', desc: 'No scratches, 10/10' },
                  { id: 'good', label: 'Good (9/10)', desc: 'Light normal wear' },
                  { id: 'battery_issue', label: 'Low Battery', desc: 'Needs AC adapter' },
                  { id: 'screen_flaw', label: 'Minor Flaw', desc: 'Spot/dent on body' }
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCondition(c.id as any)}
                    className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                      condition === c.id
                        ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-[11px] font-black text-slate-900 dark:text-white block">
                      {c.label}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {c.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Valuation Result Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-3 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Estimated Trade-In Credit
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono">
                Market Verified
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                PKR {estimate.min.toLocaleString()} - {estimate.max.toLocaleString()}
              </span>
            </div>

            {targetProduct && (
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Net Estimated Upgrade Cost:</span>
                <span className="font-black text-emerald-400 text-sm">
                  PKR {netUpgradePrice.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              Final physical valuation is verified at pickup or store inspection. Trade-in credit applies instantly towards checkout or bank transfer.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={handleWhatsAppConsult}
              className="w-full sm:flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Confirm with Trade-In Specialist</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
