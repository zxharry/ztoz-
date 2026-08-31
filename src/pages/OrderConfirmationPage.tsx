import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  ShieldCheck, 
  Package, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { Order, StoreSettings } from '../types';

interface OrderConfirmationPageProps {
  order?: Order | null;
  initialOrder?: Order | null;
  setActiveTab?: (tab: string) => void;
  storeSettings?: StoreSettings;
  onNavigateToTrack?: (orderId: string) => void;
  onNavigateHome?: () => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  order: passedOrder,
  initialOrder,
  setActiveTab,
  storeSettings,
  onNavigateToTrack,
  onNavigateHome
}) => {
  const effectivePassedOrder = passedOrder || initialOrder || null;
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'verifying' | 'success' | 'already_confirmed' | 'placed_awaiting_verification' | 'expired' | 'error' | 'manual_entry'>('verifying');
  const [errorMessage, setErrorMessage] = useState('');
  const [order, setOrder] = useState<Order | null>(effectivePassedOrder);
  const [orderIdParam, setOrderIdParam] = useState(effectivePassedOrder?.orderId || '');
  const [tokenParam, setTokenParam] = useState(effectivePassedOrder?.confirmation?.confirmationToken || '');
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId') || urlParams.get('order') || urlParams.get('id');
    const token = urlParams.get('token') || urlParams.get('t');

    if (orderId && token) {
      setOrderIdParam(orderId);
      setTokenParam(token);
      verifyOrder(orderId, token);
    } else if (effectivePassedOrder) {
      setOrder(effectivePassedOrder);
      setOrderIdParam(effectivePassedOrder.orderId);
      if (effectivePassedOrder.orderStatus === 'Confirmed' || effectivePassedOrder.confirmation?.status === 'Confirmed') {
        setStatus('success');
      } else {
        setStatus('placed_awaiting_verification');
      }
      setLoading(false);
    } else if (orderId) {
      setOrderIdParam(orderId);
      setStatus('manual_entry');
      setLoading(false);
    } else {
      setStatus('manual_entry');
      setLoading(false);
    }
  }, [effectivePassedOrder]);

  const verifyOrder = async (orderId: string, token: string) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/orders/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, token, responseNote: 'Confirmed via Customer 1-Click Verification Page' })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setOrder(data.order);
        if (data.message && data.message.includes('already')) {
          setStatus('already_confirmed');
        } else {
          setStatus('success');
        }
      } else if (res.status === 410) {
        setStatus('expired');
        setErrorMessage(data.message || 'This confirmation link has expired.');
      } else {
        setStatus('error');
        setErrorMessage(data.message || 'Invalid or unverified confirmation link.');
      }
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Connection error while confirming order.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!orderIdParam) return;
    setResending(true);
    setResendSuccess(false);
    try {
      const res = await fetch(`/api/orders/${orderIdParam}/resend-confirmation-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setResendSuccess(true);
      } else {
        alert(data.message || 'Failed to resend confirmation email.');
      }
    } catch (err: any) {
      alert(err.message || 'Network error.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div id="order-confirmation-container" className="min-h-screen bg-slate-900 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">

        {/* Brand Banner */}
        <div className="text-center mb-8">
          <button 
            onClick={onNavigateHome}
            className="inline-block text-2xl font-black tracking-tight text-amber-400 hover:text-amber-300 transition-colors"
          >
            ZENTOR<span className="text-slate-100 text-lg font-light ml-1.5">MARKETPLACE</span>
          </button>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            Order Verification & Fulfillment Engine
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700 rounded-2xl p-10 text-center shadow-xl backdrop-blur-sm"
          >
            <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mx-auto mb-6" />
            <h2 className="text-xl font-bold text-slate-100 mb-2">Verifying Your Order #{orderIdParam}...</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Please wait while our system verifies your secure 1-click token and prepares your parcel for dispatch.
            </p>
          </motion.div>
        )}

        {/* Success, Already Confirmed, or Placed Awaiting Confirmation View */}
        {!loading && (status === 'success' || status === 'already_confirmed' || status === 'placed_awaiting_verification') && order && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl"
          >
            {/* Header Ribbon */}
            {status === 'placed_awaiting_verification' ? (
              <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 p-8 text-center text-white relative">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-inner">
                  <Mail className="w-10 h-10 text-white" />
                </div>
                <span className="bg-amber-950/60 text-amber-200 text-xs font-black uppercase px-3 py-1 rounded-full border border-amber-400/30 tracking-wider inline-block mb-2">
                  Confirmation Email Dispatched
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Order Placed Successfully!
                </h1>
                <p className="text-amber-100 text-sm mt-2 max-w-lg mx-auto">
                  Assalam-o-Alaikum <strong>{order.customer?.fullName}</strong>, we sent a 1-click confirmation link to <strong>{order.customer?.email || 'your email'}</strong>. Please click the button below to confirm now:
                </p>
                {order.confirmation?.confirmationToken && (
                  <div className="mt-4">
                    <button
                      onClick={() => verifyOrder(order.orderId, order.confirmation!.confirmationToken!)}
                      className="bg-slate-900 hover:bg-slate-950 text-amber-400 border border-amber-400 font-extrabold text-sm py-2.5 px-6 rounded-xl shadow-lg transition-all transform hover:scale-105 active:scale-95 inline-flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Click to Confirm Order Instantly
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-8 text-center text-white relative">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-inner">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
                <span className="bg-emerald-900/60 text-emerald-200 text-xs font-black uppercase px-3 py-1 rounded-full border border-emerald-400/30 tracking-wider inline-block mb-2">
                  {status === 'already_confirmed' ? 'Already Verified' : 'Order Confirmed'}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {status === 'already_confirmed' ? 'Your Order is Verified & Active!' : 'Thank You! Your Order is Confirmed'}
                </h1>
                <p className="text-emerald-100 text-sm mt-2 max-w-lg mx-auto">
                  Assalam-o-Alaikum <strong>{order.customer?.fullName}</strong>, we have verified your request. Our warehouse is preparing your package for express dispatch.
                </p>
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Order Meta Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-900/60 border border-slate-700/50 rounded-xl text-center">
                <div>
                  <div className="text-xs text-slate-400 font-medium">Order ID</div>
                  <div className="text-sm font-bold text-amber-400 mt-0.5">{order.orderId}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Status</div>
                  <div className="text-sm font-bold text-emerald-400 mt-0.5">{order.orderStatus}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Grand Total</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">PKR {Number(order.grandTotal).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Payment</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">{order.paymentMethod?.toUpperCase()}</div>
                </div>
              </div>

              {/* Delivery Destination */}
              <div className="bg-slate-900/40 border border-slate-700/40 rounded-xl p-4 flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <span className="font-semibold text-slate-200 block">Shipping Destination:</span>
                  <div className="text-slate-300 font-medium">{order.customer?.fullName} • {order.customer?.mobile}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{order.customer?.address}, {order.customer?.city}</div>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-400" />
                  Ordered Items ({order.items?.length || 0})
                </h3>
                <div className="divide-y divide-slate-700/60 border border-slate-700/60 rounded-xl bg-slate-900/30 overflow-hidden">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-slate-700 bg-slate-800" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 font-bold">
                            {idx + 1}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-bold text-slate-100">{item.name}</div>
                          {item.specs && <div className="text-xs text-slate-400">{item.specs}</div>}
                          <div className="text-xs text-slate-500 mt-0.5">Quantity: {item.quantity || 1}</div>
                        </div>
                      </div>
                      <div className="text-sm font-bold text-amber-400 whitespace-nowrap">
                        PKR {((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7-Day Warranty & Unboxing Note */}
              <div className="bg-emerald-950/40 border border-emerald-800/40 rounded-xl p-4 flex items-start space-x-3 text-emerald-200">
                <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-emerald-300 block font-bold mb-1">🛡️ 7-Day Checking Warranty Included</strong>
                  Every parcel is insured. Please inspect courier packing seals upon delivery and record a continuous unboxing video for prompt warranty claims.
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                {onNavigateToTrack && (
                  <button
                    onClick={() => onNavigateToTrack(order.orderId)}
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20"
                  >
                    <Truck className="w-4 h-4" />
                    Track Order Status Live
                  </button>
                )}
                <a
                  href={`https://wa.me/923319060667?text=${encodeURIComponent(`Assalam-o-Alaikum Zentor Team, I confirmed my Order #${order.orderId}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 border border-slate-600 transition-all"
                >
                  <Phone className="w-4 h-4 text-emerald-400" />
                  WhatsApp Support
                </a>
              </div>

            </div>
          </motion.div>
        )}

        {/* Expired or Error State */}
        {!loading && (status === 'expired' || status === 'error') && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl text-center"
          >
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">
              {status === 'expired' ? 'Confirmation Link Expired' : 'Unable to Confirm Order'}
            </h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
              {errorMessage || 'The verification link you clicked may have expired or is invalid. You can request a fresh confirmation link below.'}
            </p>

            {orderIdParam && (
              <div className="max-w-md mx-auto bg-slate-900/60 p-4 rounded-xl border border-slate-700 mb-6">
                <div className="text-xs text-slate-400 mb-2">Order ID: <strong className="text-amber-400">{orderIdParam}</strong></div>
                {resendSuccess ? (
                  <div className="text-emerald-400 text-xs font-bold py-2 bg-emerald-950/40 border border-emerald-800/40 rounded-lg">
                    ✅ Fresh confirmation email sent! Please check your inbox.
                  </div>
                ) : (
                  <button
                    onClick={handleResendConfirmation}
                    disabled={resending}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm"
                  >
                    <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
                    {resending ? 'Sending Link...' : 'Resend Confirmation Email'}
                  </button>
                )}
              </div>
            )}

            <div className="flex justify-center gap-4">
              <a
                href="https://wa.me/923319060667"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <Phone className="w-4 h-4" />
                Contact Helpline on WhatsApp
              </a>
            </div>
          </motion.div>
        )}

        {/* Manual Lookup / Entry Fallback */}
        {!loading && status === 'manual_entry' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl"
          >
            <div className="text-center mb-6">
              <Package className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-slate-100">Verify Your Order</h2>
              <p className="text-sm text-slate-400 mt-1">
                Enter your Order ID and verification token received in your order email:
              </p>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (orderIdParam && tokenParam) {
                  verifyOrder(orderIdParam, tokenParam);
                }
              }}
              className="space-y-4 max-w-md mx-auto"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Order ID (e.g. ZTR-123456)</label>
                <input
                  type="text"
                  value={orderIdParam}
                  onChange={(e) => setOrderIdParam(e.target.value.toUpperCase())}
                  placeholder="ZTR-..."
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirmation Token</label>
                <input
                  type="text"
                  value={tokenParam}
                  onChange={(e) => setTokenParam(e.target.value)}
                  placeholder="Paste token from email..."
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm Order Now
              </button>
            </form>
          </motion.div>
        )}

      </div>
    </div>
  );
};
