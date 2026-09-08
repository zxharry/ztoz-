import React, { useState } from 'react';
import { MessageSquare, PhoneCall, X, Send, Sparkles } from 'lucide-react';
import { StoreSettings } from '../types';
import amLogo from '../assets/am_logo.jpg';

interface FloatingWhatsAppProps {
  storeSettings: StoreSettings;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ storeSettings }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const quickQuestions = [
    'Assalam-o-Alaikum, please share current trending tech & deals list.',
    'Assalam-o-Alaikum, I want to inquire about wholesale B2B bulk rates.',
    'Assalam-o-Alaikum, do you provide cash on delivery in my city?',
    'Assalam-o-Alaikum, I need assistance choosing a product or checking warranty.'
  ];

  const sendWhatsApp = (text: string) => {
    const cleanPhone = (storeSettings?.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.location.href = url;
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Expanded Quick Chat Window */}
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-950 border border-amber-500/50 flex items-center justify-center font-bold text-lg text-white overflow-hidden shrink-0">
                <img src={amLogo} alt="Zentor" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight">{storeSettings.storeName} Support</h4>
                <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  <span>Online • WhatsApp: {storeSettings.contactPhone}</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 space-y-3 text-xs max-h-80 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-xs">
              <p className="font-semibold text-slate-900 dark:text-white mb-1">Assalam-o-Alaikum! 👋</p>
              <p>Welcome to {storeSettings.storeName} Marketplace. How can we assist you today? Click a quick topic below or type your inquiry:</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quick Topics</span>
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => sendWhatsApp(q)}
                  className="w-full text-left p-2.5 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 rounded-lg text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-300 transition-all font-medium text-xs flex items-center justify-between group"
                >
                  <span className="line-clamp-2">{q}</span>
                  <Send className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 ml-1" />
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <input 
              type="text"
              placeholder="Type your inquiry..."
              value={customMsg}
              onChange={(e) => setCustomMsg(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customMsg.trim()) {
                  sendWhatsApp(customMsg);
                  setCustomMsg('');
                }
              }}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => {
                if (customMsg.trim()) {
                  sendWhatsApp(customMsg);
                  setCustomMsg('');
                } else {
                  sendWhatsApp('Assalam-o-Alaikum, I need assistance regarding an order or product offer on Zentor.');
                }
              }}
              className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shrink-0"
              title="Send to WhatsApp"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative bg-emerald-500 hover:bg-emerald-600 text-white p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="Chat on WhatsApp"
      >
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-white animate-bounce">
          LIVE
        </span>
        <MessageSquare className="w-7 h-7" />
        
        {/* Tooltip on hover */}
        <span className="absolute right-full mr-3 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
          Need Help? Chat on WhatsApp
        </span>
      </button>
    </div>
  );
};
