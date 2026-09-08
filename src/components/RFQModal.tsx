import React, { useState } from 'react';
import { X, Send, CheckCircle2, Building2, Phone, Mail, Hash, DollarSign, Calendar, MessageSquare, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { Product, RFQRequest } from '../types';

interface RFQModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  onRfqSubmitted?: (rfq: RFQRequest) => void;
}

export const RFQModal: React.FC<RFQModalProps> = ({
  isOpen,
  onClose,
  product,
  userEmail = '',
  userName = '',
  userPhone = '',
  onRfqSubmitted
}) => {
  const [buyerName, setBuyerName] = useState(userName);
  const [buyerEmail, setBuyerEmail] = useState(userEmail);
  const [buyerPhone, setBuyerPhone] = useState(userPhone);
  const [buyerCompany, setBuyerCompany] = useState('');
  const [quantity, setQuantity] = useState(product.wholesaleMinQty || 5);
  const [targetPrice, setTargetPrice] = useState(
    product.wholesalePrice || Math.round((product.price || 50000) * 0.92)
  );
  const [expectedDate, setExpectedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<RFQRequest | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const totalOffer = quantity * targetPrice;
  const standardTotal = quantity * product.price;
  const savings = standardTotal - totalOffer;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!buyerName.trim() || !buyerPhone.trim() || !buyerEmail.trim()) {
      setErrorMessage('Please fill in your name, contact phone, and email address.');
      return;
    }

    if (quantity < 1) {
      setErrorMessage('Quantity must be at least 1 unit.');
      return;
    }

    if (targetPrice <= 0) {
      setErrorMessage('Please provide a valid target unit price.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/rfq/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          productImage: product.images?.[0] || '',
          storeId: product.storeId,
          storeName: product.storeName,
          sellerId: product.sellerId,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
          buyerCompany: buyerCompany.trim(),
          quantity: Number(quantity),
          targetPricePerUnit: Number(targetPrice),
          totalOfferedAmount: totalOffer,
          expectedDate,
          notes: notes.trim()
        })
      });

      const data = await response.json();
      if (data.success && data.rfq) {
        setSuccessData(data.rfq);
        if (onRfqSubmitted) {
          onRfqSubmitted(data.rfq);
        }
      } else {
        setErrorMessage(data.message || 'Failed to submit quote request. Please try again.');
      }
    } catch (err: any) {
      console.error('RFQ submission error:', err);
      setErrorMessage(err.message || 'Network error submitting quote.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Request for Quotation (RFQ)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct wholesale negotiation with seller • Bulk pricing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {successData ? (
          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-black text-slate-900 dark:text-white">
                Quotation Request Sent!
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Your RFQ (Ref: <span className="font-mono font-bold text-amber-500">#{successData.id.slice(-6).toUpperCase()}</span>) for <strong>{quantity}x {product.name}</strong> at <strong>PKR {targetPrice.toLocaleString()}/unit</strong> has been submitted to {product.storeName || 'the seller'}.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Offered Total:</span>
                <span className="font-black text-slate-900 dark:text-white">PKR {totalOffer.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expected Response:</span>
                <span className="text-emerald-500 font-semibold">Within 2 to 4 Business Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold">Pending Review</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              You can track or accept counter-offers in your Account Dashboard under "Quotations / RFQs".
            </p>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
            >
              Done & Return to Product
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            
            {/* Product Mini Header */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
              <img
                src={product.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80'}
                alt={product.name}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {product.name}
                </h4>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span>Retail: PKR {product.price.toLocaleString()}</span>
                  {product.wholesalePrice && (
                    <span className="text-amber-500 font-medium">
                      • Wholesale: PKR {product.wholesalePrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Price & Quantity Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Requested Quantity (Units) *
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Target Price / Unit (PKR) *
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min="1"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Total Math Card */}
            <div className="p-3 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Total Offered Value</span>
                <span className="text-base font-black text-slate-900 dark:text-white">
                  PKR {totalOffer.toLocaleString()}
                </span>
              </div>
              {savings > 0 && (
                <div className="text-right">
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                    Estimated Savings
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                    -PKR {savings.toLocaleString()} ({(savings / standardTotal * 100).toFixed(0)}% Off)
                  </span>
                </div>
              )}
            </div>

            {/* Contact Information */}
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Name / Business Contact *
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Asad Qureshi"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    WhatsApp Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="03001234567"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="name@business.com"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Company / Computer Shop (Optional)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={buyerCompany}
                      onChange={(e) => setBuyerCompany(e.target.value)}
                      placeholder="e.g. Apex Tech Solutions"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Negotiation Notes or Custom Requirements
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mention delivery city (e.g. Lahore / Karachi), warranty terms requested, or packaging instructions..."
                  rows={2}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs resize-none"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting RFQ...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Formal RFQ</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
