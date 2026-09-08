import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Zap, 
  RotateCcw, 
  ExternalLink, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Laptop, 
  CheckCircle2, 
  ChevronRight,
  Bot,
  User,
  Copy,
  Check,
  Store,
  Building2,
  PackageCheck,
  Search,
  Volume2,
  VolumeX
} from 'lucide-react';
import { StoreSettings, Product, ChatMessage } from '../types';

interface LiveChatAgentProps {
  storeSettings: StoreSettings;
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
  setActiveTab?: (tab: string) => void;
  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;
}

export const LiveChatAgent: React.FC<LiveChatAgentProps> = ({
  storeSettings,
  products = [],
  onSelectProduct,
  setActiveTab,
  isOpen: controlledIsOpen,
  onToggleOpen
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isChatOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;

  const setChatOpen = (open: boolean) => {
    if (onToggleOpen) {
      onToggleOpen(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  const initialWelcome = `Assalam-o-Alaikum! 👋 Welcome to **${storeSettings.storeName || 'Zentor Marketplace'}**.\n\nI am your **AI Live Assistant** powered by **Gemini 3.7 Flash**. I have real-time access to all products, prices, seller info, stock, and policies:\n\n• 💻 **Laptops & Gadgets** recommendations & specs\n• 📦 **Live Order Tracking** (just give your Order ID like \`ZENTOR-1001\`)\n• 🚚 **Nationwide Cash on Delivery (COD)** in 150+ cities & delivery rates\n• 💳 **EasyPaisa, JazzCash & Meezan Bank** transfer info\n• 🛡️ **7-Day Replacement Checking Warranty** & returns\n• 🏪 **Sell on Zentor** (5% commission, weekly payouts)\n• 🏢 **Wholesale & Bulk Orders** (discounts up to 30%)\n\nHow can I help you today? Ask in **English**, **Urdu (اردو)**, or **Roman Urdu**!`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: initialWelcome,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMsg, setInputMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTabMode, setActiveTabMode] = useState<'ai' | 'whatsapp'>('ai');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickPrompts = [
    { label: '📦 Track My Order', prompt: 'I want to track my order. Can you check my order status?' },
    { label: '💻 Best Laptops Under 100k', prompt: 'Show me the best laptops under PKR 100,000 in stock with specs.' },
    { label: '🚚 COD & Delivery Time', prompt: 'What are your delivery rates and Cash on Delivery policy across Pakistan?' },
    { label: '💳 Payment Methods', prompt: 'What payment methods do you accept (EasyPaisa, JazzCash, Bank)?' },
    { label: '🏪 Sell on Zentor', prompt: 'How can I register as a seller to sell products on Zentor marketplace?' },
    { label: '🏢 Wholesale Deals', prompt: 'What are your wholesale MOQ, bulk discounts, and B2B ordering procedures?' },
    { label: '🛡️ Warranty & Returns', prompt: 'What is your 7-day checking warranty and replacement policy?' }
  ];

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isChatOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [messages, isChatOpen]);

  // Handle TTS speak
  const handleToggleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const cleanText = text.replace(/[*#_`]/g, '').replace(/•/g, ', ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Copy message text
  const handleCopyText = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(msgId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Send message to Gemini 3.7 Flash Backend
  const handleSendMessage = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMsg('');
    setIsLoading(true);

    try {
      // Build conversation payload
      const payload = [...messages, userMessage].map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload })
      });

      const data = await res.json();

      if (data && data.reply) {
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          latency: data.latency || 'ultra-fast'
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error(data.error || 'No response from server');
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I am having a brief network delay. You can also chat directly with our team on WhatsApp at **${storeSettings.whatsappNumber || '+92 301 5973935'}**.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Chat history cleared! Welcome back to **${storeSettings.storeName || 'Zentor Marketplace'}**.\n\nAsk me anything about products, 14 departments, orders, shipping rates, or selling on Zentor!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const sendWhatsAppDirect = (text?: string) => {
    const cleanPhone = (storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '');
    const messageToSend = text || `Assalam-o-Alaikum, I am visiting ${storeSettings.storeName} and need assistance.`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageToSend)}`;
    window.open(url, '_blank');
  };

  // Helper to find matching products mentioned in a message
  const findMatchingProducts = (text: string): Product[] => {
    if (!products || products.length === 0 || !text) return [];
    const lower = text.toLowerCase();
    const matched: Product[] = [];

    for (const prod of products) {
      if (matched.length >= 3) break;
      const nameLower = prod.name.toLowerCase();
      // Match by exact brand + model or product title substring
      if (lower.includes(nameLower) || (prod.brand && lower.includes(prod.brand.toLowerCase()) && lower.includes((prod.model || '').toLowerCase()) && (prod.model || '').length > 3)) {
        if (!matched.some(m => m.id === prod.id)) {
          matched.push(prod);
        }
      }
    }
    return matched;
  };

  // Helper to format simple markdown (bold, bullets, code, paragraphs)
  const formatChatText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Code tags `code`
      const formattedParts = line.split(/(`.*?`|\*\*.*?\*\*)/g).map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-bold text-slate-900 dark:text-amber-300">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={pIdx} className="bg-slate-100 dark:bg-slate-700/70 text-amber-600 dark:text-amber-300 px-1 py-0.5 rounded font-mono text-[11px] font-bold">{part.slice(1, -1)}</code>;
        }
        return part;
      });

      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <div key={idx} className="flex items-start gap-1.5 ml-1 my-1">
            <span className="text-amber-500 font-bold shrink-0 mt-0.5">•</span>
            <span className="leading-relaxed">{formattedParts}</span>
          </div>
        );
      }

      if (line.startsWith('### ') || line.startsWith('## ')) {
        return (
          <h4 key={idx} className="font-black text-slate-900 dark:text-white mt-2 mb-1 text-[13px]">
            {line.replace(/^#+\s*/, '')}
          </h4>
        );
      }

      if (!line.trim()) {
        return <div key={idx} className="h-1.5" />;
      }

      return <p key={idx} className="my-1 leading-relaxed">{formattedParts}</p>;
    });
  };

  return (
    <div className="fixed bottom-20 right-3.5 sm:bottom-6 sm:right-6 z-50">
      {/* Floating Chat Window */}
      {isChatOpen && (
        <div 
          id="zentor-live-chat-window"
          className="mb-3 sm:mb-4 w-[calc(100vw-28px)] max-w-md sm:w-[440px] h-[72vh] sm:h-[610px] max-h-[78vh] sm:max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white p-4 flex items-center justify-between border-b border-amber-500/20 shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 font-black flex items-center justify-center shadow-md">
                  <Bot className="w-6 h-6" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-sm text-white tracking-tight">
                    {storeSettings.storeName || 'Zentor'} AI Assistant
                  </h3>
                  <span className="bg-gradient-to-r from-amber-500/20 to-amber-400/10 text-amber-300 border border-amber-400/40 text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                    Gemini 3.7 Flash
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <span className="text-emerald-400 font-bold">● Active Grounded AI</span>
                  <span>•</span>
                  <span>24/7 Store Support</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Restart / Clear Conversation"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setChatOpen(false)}
                title="Close Chat"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Support Mode Switcher */}
          <div className="bg-slate-100 dark:bg-slate-950 px-4 py-2 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 text-xs shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTabMode('ai')}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  activeTabMode === 'ai'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                ✨ AI Assistant
              </button>
              <button
                onClick={() => {
                  setActiveTabMode('whatsapp');
                  sendWhatsAppDirect();
                }}
                className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                  activeTabMode === 'whatsapp'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                WhatsApp Live
              </button>
            </div>

            <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
              Helpline: {storeSettings.contactPhone || '03015973935'}
            </span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/60 dark:bg-slate-900/60 text-xs">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              const matchedProducts = isAssistant ? findMatchingProducts(msg.content) : [];

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  {isAssistant && (
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className="max-w-[85%] space-y-1.5">
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isAssistant
                          ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 shadow-xs rounded-tl-sm'
                          : 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium shadow-sm rounded-tr-sm'
                      }`}
                    >
                      {formatChatText(msg.content)}

                      {/* Interactive Matched Products Previews */}
                      {matchedProducts.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700/80 space-y-2">
                          <p className="text-[11px] font-black text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <Laptop className="w-3.5 h-3.5" />
                            Mentioned In Stock:
                          </p>
                          <div className="grid grid-cols-1 gap-1.5">
                            {matchedProducts.map(p => (
                              <div
                                key={p.id}
                                onClick={() => onSelectProduct && onSelectProduct(p)}
                                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 cursor-pointer transition-all group"
                              >
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <img 
                                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=200&q=80'} 
                                    alt={p.name}
                                    className="w-9 h-9 rounded-lg object-cover bg-white shrink-0"
                                  />
                                  <div className="truncate">
                                    <h5 className="font-bold text-[11px] text-slate-900 dark:text-white truncate group-hover:text-amber-500 transition-colors">
                                      {p.name}
                                    </h5>
                                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black">
                                      PKR {p.price.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-[10px] font-bold text-amber-500 group-hover:translate-x-0.5 transition-transform flex items-center shrink-0 ml-2">
                                  View <ChevronRight className="w-3 h-3" />
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Assistant Actions Toolbar (WhatsApp handoff, copy, text-to-speech) */}
                      {isAssistant && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const cleanContent = msg.content
                                .replace(/\*\*/g, '')
                                .replace(/\n+/g, ' ')
                                .trim();
                              const snippet = cleanContent.length > 80 ? cleanContent.slice(0, 80) + '...' : cleanContent;
                              sendWhatsAppDirect(`Assalam-o-Alaikum, I need support regarding:\n"${snippet}"`);
                            }}
                            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                            title="Chat with human support agent on WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>WhatsApp Agent</span>
                          </button>

                          <div className="flex items-center gap-1 text-slate-400">
                            <button
                              onClick={() => handleToggleSpeak(msg.content)}
                              className="p-1.5 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                              title={isSpeaking ? "Stop Voice" : "Read Aloud"}
                            >
                              {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-amber-500" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              onClick={() => handleCopyText(msg.id, msg.content)}
                              className="p-1.5 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                              title="Copy Answer"
                            >
                              {copiedMessageId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div
                      className={`flex items-center gap-1.5 text-[10px] text-slate-400 px-1 ${
                        isAssistant ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isAssistant && (
                        <>
                          <span>•</span>
                          <span className="text-amber-500 font-semibold">Gemini 3.7 Flash</span>
                        </>
                      )}
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-7 h-7 rounded-xl bg-slate-800 text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 justify-start animate-pulse">
                <div className="w-7 h-7 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Gemini 3.7 Flash is querying store database...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-3 py-2 bg-slate-100/80 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(qp.prompt)}
                  disabled={isLoading}
                  className="whitespace-nowrap bg-white dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 dark:hover:bg-amber-500 dark:hover:text-slate-950 text-slate-700 dark:text-slate-300 font-semibold px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 transition-all shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Quick Action Shortcuts */}
          {setActiveTab && (
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-[10px] text-slate-500 dark:text-slate-400">
              <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0">Explore:</span>
              <button 
                onClick={() => { setActiveTab('order-tracking'); setChatOpen(false); }}
                className="hover:text-amber-500 whitespace-nowrap cursor-pointer"
              >
                Track Order
              </button>
              <span>•</span>
              <button 
                onClick={() => { setActiveTab('become-seller'); setChatOpen(false); }}
                className="hover:text-amber-500 whitespace-nowrap cursor-pointer"
              >
                Seller Registration
              </button>
              <span>•</span>
              <button 
                onClick={() => { setActiveTab('wholesale'); setChatOpen(false); }}
                className="hover:text-amber-500 whitespace-nowrap cursor-pointer"
              >
                Wholesale Store
              </button>
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputMsg);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Ask about products, orders (ZENTOR-1001), COD, specs..."
                disabled={isLoading}
                className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-500 transition-all"
              />

              <button
                type="submit"
                disabled={!inputMsg.trim() || isLoading}
                className="bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 font-black p-2.5 rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center cursor-pointer"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400 px-1">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Powered by <strong>Gemini 3.7 Flash</strong></span>
              </span>
              <button
                onClick={() => sendWhatsAppDirect(`Assalam-o-Alaikum, I need support with Zentor products and orders.`)}
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <MessageSquare className="w-3 h-3" />
                WhatsApp Live ({storeSettings.whatsappNumber || '+92 301 5973935'})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        id="zentor-live-chat-trigger-btn"
        onClick={() => setChatOpen(!isChatOpen)}
        className="group relative bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 p-3 sm:p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 border-2 border-slate-950 cursor-pointer"
        aria-label="Open Zentor Live AI Assistant"
      >
        <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-slate-950 animate-bounce flex items-center gap-0.5 shadow-sm">
          <Zap className="w-2.5 h-2.5 fill-slate-950" />
          AI 3.7
        </span>

        {isChatOpen ? (
          <X className="w-5 h-5 sm:w-7 sm:h-7" />
        ) : (
          <MessageSquare className="w-5 h-5 sm:w-7 sm:h-7" />
        )}

        {/* Hover Tooltip */}
        <span className="absolute right-full mr-3 bg-slate-950 text-white text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:flex items-center gap-1.5 border border-amber-500/30">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Ask Live AI Assistant</span>
        </span>
      </button>
    </div>
  );
};
