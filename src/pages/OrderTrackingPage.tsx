import React, { useState } from 'react';
import { 
  Truck, 
  Search, 
  CheckCircle2, 
  Clock, 
  Package, 
  AlertCircle, 
  PhoneCall, 
  MapPin, 
  Calendar 
} from 'lucide-react';
import { Order, StoreSettings } from '../types';

interface OrderTrackingPageProps {
  storeSettings: StoreSettings;
  lastOrder: Order | null;
}

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({ storeSettings, lastOrder }) => {
  const [orderId, setOrderId] = useState(lastOrder ? lastOrder.orderId : '');
  const [mobile, setMobile] = useState(lastOrder ? lastOrder.customer.mobile : '');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(lastOrder);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const trackingStages = [
    'Received',
    'Confirmed',
    'Processing',
    'Dispatched',
    'Out for Delivery',
    'Delivered'
  ];

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/orders/track?orderId=${encodeURIComponent(orderId)}&mobile=${encodeURIComponent(mobile)}`);
      const data = await res.json();

      if (data.success && data.order) {
        setSearchedOrder(data.order);
      } else {
        // Fallback: check if matches last order in memory
        if (lastOrder && (lastOrder.orderId.includes(orderId.trim()) || orderId.trim().includes(lastOrder.orderId))) {
          setSearchedOrder(lastOrder);
        } else {
          setError('No order found matching the provided Order Number & Mobile Number.');
          setSearchedOrder(null);
        }
      }
    } catch (err) {
      if (lastOrder && (lastOrder.orderId.includes(orderId.trim()) || orderId.trim().includes(lastOrder.orderId))) {
        setSearchedOrder(lastOrder);
      } else {
        setError('No order found matching the provided Order Number & Mobile Number.');
        setSearchedOrder(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStageIndex = searchedOrder 
    ? trackingStages.indexOf(searchedOrder.orderStatus)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-center space-y-3">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto text-white">
          <Truck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Order Tracking System</h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
          Enter your Zentor Order Number (e.g. ZNT-8041) and Mobile Number to view real-time courier status.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end text-xs">
          <div className="sm:col-span-5">
            <label className="font-bold text-slate-800 block mb-1">Order Reference Number *</label>
            <input 
              type="text" 
              required
              placeholder="e.g. ZNT-8041 or 8041"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono font-bold text-slate-900 uppercase focus:bg-white"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="font-bold text-slate-800 block mb-1">Mobile Contact Number (Optional)</label>
            <input 
              type="text" 
              placeholder="0300-1234567"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-slate-900 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Track</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Track Output Visual Progress Bar */}
      {searchedOrder && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-100 gap-2">
            <div>
              <span className="text-xs text-slate-400 font-semibold block">Tracking Order Reference</span>
              <h3 className="text-2xl font-black text-slate-900">#{searchedOrder.orderId}</h3>
              <p className="text-xs text-slate-500">Customer: {searchedOrder.customer.fullName} ({searchedOrder.customer.city})</p>
            </div>

            <div className="sm:text-right">
              <span className="text-xs text-slate-400 font-semibold block">Current Status</span>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase inline-block">
                {searchedOrder.orderStatus}
              </span>
            </div>
          </div>

          {/* Progress Tracker Bar */}
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Shipment Progress</span>
            
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {trackingStages.map((stage, idx) => {
                const isPassed = currentStageIndex >= idx;
                const isCurrent = currentStageIndex === idx;

                return (
                  <div key={stage} className="flex flex-col items-center text-center space-y-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                      isPassed ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}>
                      {isPassed ? <CheckCircle2 className="w-4 h-4" /> : (idx + 1)}
                    </div>
                    <span className={`text-[11px] font-bold ${
                      isCurrent ? 'text-blue-600 underline' : isPassed ? 'text-slate-900' : 'text-slate-400'
                    }`}>
                      {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline History Logs */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Tracking Timeline Updates</h4>
            <div className="space-y-2 text-xs">
              {searchedOrder.trackingLogs.map((log, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0"></div>
                  <div className="flex-1">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{log.status}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {new Date(log.time).toLocaleDateString()} {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] mt-0.5">{log.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WhatsApp Direct Help */}
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-blue-900">
            <div>
              <p className="font-bold">Need assistance regarding this order?</p>
              <p className="text-blue-700">Contact dispatch team directly on WhatsApp with order #{searchedOrder.orderId}</p>
            </div>
            <a
              href={`https://wa.me/${storeSettings.whatsappNumber.replace('+', '')}?text=${encodeURIComponent(`Assalam-o-Alaikum, I need an update on my order #${searchedOrder.orderId}.`)}`}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>WhatsApp Dispatch</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
