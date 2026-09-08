import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  ShoppingBag, 
  PhoneCall, 
  Menu, 
  X, 
  ShieldCheck, 
  Tag, 
  Truck, 
  User, 
  ChevronDown,
  Sparkles,
  Layers,
  HelpCircle,
  Settings,
  Heart,
  GitCompare,
  MessageSquare,
  Flame,
  Grid,
  Sun,
  Moon,
  ChevronRight,
  Boxes,
  Store,
  Palette
} from 'lucide-react';
import { Product, StoreSettings, CategoryItem } from '../types';
import { ZentorLogo } from './ZentorLogo';
import { CATEGORIES } from '../data/initialLaptops';
import { useAuth, isAuthorizedAdminEmail } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  cartCount: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSubCategory?: string;
  setSelectedSubCategory?: (sub: string) => void;
  setSelectedBrand: (brand: string) => void;
  categories?: CategoryItem[];
  laptops?: Product[];
  onSelectLaptop?: (product: Product) => void;
  isAdmin?: boolean;
  setIsAdmin?: (val: boolean) => void;
  storeSettings: StoreSettings;
  compareCount?: number;
  onOpenCompare?: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  onOpenLiveChat?: () => void;
  theme?: 'dark' | 'light';
  toggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedSubCategory = 'all',
  setSelectedSubCategory,
  setSelectedBrand,
  categories = CATEGORIES,
  laptops = [],
  onSelectLaptop = (_l: Product) => {},
  isAdmin = false,
  setIsAdmin,
  storeSettings,
  compareCount = 0,
  onOpenCompare,
  wishlistCount = 0,
  onOpenWishlist,
  onOpenLiveChat,
  theme = 'dark',
  toggleTheme
}) => {
  const { user, openAuthModal, sellerStore } = useAuth();
  const { 
    resolvedMode, 
    toggleThemeMode, 
    activeColorTheme, 
    allColorThemes,
    colorTheme,
    setColorTheme,
    openThemeModal 
  } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [categoryDropdown, setCategoryDropdown] = useState(false);
  const [hoveredCatIndex, setHoveredCatIndex] = useState<number | null>(0);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setCategoryDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCategoryDropdown(false);
      }
    };

    if (categoryDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [categoryDropdown]);

  // Department icon mapper
  const getCatIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('fashion') || n.includes('cloth')) return '👗';
    if (n.includes('beauty') || n.includes('care')) return '💄';
    if (n.includes('electronic') || n.includes('phone') || n.includes('laptop')) return '💻';
    if (n.includes('home') || n.includes('living')) return '🏠';
    if (n.includes('health') || n.includes('wellness')) return '💊';
    if (n.includes('grocery') || n.includes('food')) return '🥑';
    if (n.includes('baby') || n.includes('kid')) return '🧸';
    if (n.includes('sport') || n.includes('outdoor')) return '⚽';
    if (n.includes('automotive') || n.includes('car')) return '🚗';
    if (n.includes('book') || n.includes('stationery')) return '📚';
    if (n.includes('pet')) return '🐾';
    if (n.includes('jewelry') || n.includes('watch')) return '💎';
    if (n.includes('tool') || n.includes('hardware')) return '🔧';
    if (n.includes('deal') || n.includes('offer')) return '🏷️';
    return '📦';
  };

  // Search auto suggestions
  const searchSuggestions = searchQuery.trim().length >= 2
    ? laptops.filter(l => 
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (l.category && l.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (l.subCategory && l.subCategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (l.processor && l.processor.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (l.sku && l.sku.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  const handleSelectCat = (catName: string) => {
    setSelectedCategory(catName);
    if (setSelectedSubCategory) setSelectedSubCategory('all');
    setSelectedBrand('all');
    setActiveTab('shop');
    setCategoryDropdown(false);
  };

  const handleSelectSub = (catName: string, subName: string) => {
    setSelectedCategory(catName);
    if (setSelectedSubCategory) setSelectedSubCategory(subName);
    setSelectedBrand('all');
    setActiveTab('shop');
    setCategoryDropdown(false);
  };

  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors w-full">
      {/* 1. TOP ANNOUNCEMENT TICKER */}
      <div className="bg-slate-950 text-slate-100 text-[11px] py-1 px-3 sm:px-6 font-medium border-b border-slate-800/80 w-full">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          {/* Announcement text */}
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] uppercase tracking-wider shrink-0">
              Zentor
            </span>
            <span className="text-slate-300 truncate text-[10px] sm:text-[11px]">
              {storeSettings.announcementText || '⚡ Zentor Mega Sale • 14 Departments • Nationwide COD Delivery'}
            </span>
          </div>

          {/* Desktop Top Links (WhatsApp removed from top as requested) */}
          <div className="hidden sm:flex items-center gap-3 sm:gap-4 text-[11px] font-bold shrink-0">
            {/* Theme Toggle in Top Bar */}
            {toggleTheme && (
              <button
                onClick={toggleTheme}
                className="text-slate-300 hover:text-amber-400 flex items-center gap-1.5 transition-colors cursor-pointer"
                title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            )}

            <span className="text-slate-700">|</span>

            {user?.role === 'seller' ? (
              <button
                id="header-seller-dashboard-btn"
                onClick={() => {
                  setActiveTab('seller-dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors font-bold cursor-pointer"
                title="Open Seller Dashboard"
              >
                <Store className="w-3 h-3 text-amber-400" />
                <span>Seller Hub</span>
              </button>
            ) : user?.sellerStatus === 'pending' ? (
              <button
                id="header-seller-pending-btn"
                onClick={() => {
                  setActiveTab('seller-dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors font-bold cursor-pointer"
                title="Your Seller Application is Under Review"
              >
                <Store className="w-3 h-3 text-amber-400" />
                <span>Seller (Review)</span>
              </button>
            ) : (
              <button
                id="header-seller-registration-btn"
                onClick={() => {
                  setActiveTab('become-seller');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors font-bold cursor-pointer"
                title="Register as a Seller on Zentor"
              >
                <Store className="w-3 h-3 text-amber-400" />
                <span>Sell on Zentor</span>
              </button>
            )}

            <span className="text-slate-700">|</span>

            <button
              onClick={() => setActiveTab('tracking')}
              className="text-slate-300 hover:text-amber-400 flex items-center gap-1 transition-colors"
            >
              <Truck className="w-3 h-3 text-amber-400" />
              <span>Track Order</span>
            </button>

            <span className="text-slate-700">|</span>

            {user ? (
              <button
                onClick={() => setActiveTab('account')}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors font-bold"
              >
                <User className="w-3 h-3" />
                <span className="truncate max-w-[100px]">{user.name}</span>
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="text-slate-300 hover:text-amber-400 flex items-center gap-1 transition-colors font-bold"
              >
                <User className="w-3 h-3" />
                <span>Sign In</span>
              </button>
            )}

            {user && (user.role === 'admin' || isAuthorizedAdminEmail(user.email)) && (
              <>
                <span className="text-slate-700">|</span>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors font-bold cursor-pointer"
                  title="Owner & Administrator Dashboard"
                >
                  <Settings className="w-3 h-3" />
                  <span>Admin</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Right Shortcut (Track or Account) */}
          <div className="flex sm:hidden items-center gap-2 text-[10px] font-bold shrink-0">
            {user ? (
              <button
                onClick={() => setActiveTab('account')}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <User className="w-3 h-3" />
                <span className="truncate max-w-[80px]">{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="text-slate-300 hover:text-amber-400"
              >
                Sign In
              </button>
            )}
            <span className="text-slate-700">|</span>
            <button
              onClick={() => setActiveTab('tracking')}
              className="text-slate-300 hover:text-amber-400 flex items-center gap-0.5"
            >
              <Truck className="w-2.5 h-2.5 text-amber-400" />
              <span>Track</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER ROW */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Logo */}
          <div 
            onClick={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0 cursor-pointer select-none"
          >
            <ZentorLogo 
              size="md" 
              customLogoUrl={storeSettings.logoUrl} 
            />
          </div>

          {/* Search Bar with Category Selector */}
          <div className="flex-1 max-w-2xl relative hidden md:block">
            <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
              
              {/* Category selector */}
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    if (setSelectedSubCategory) setSelectedSubCategory('all');
                    if (activeTab !== 'shop') setActiveTab('shop');
                  }}
                  className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 py-2.5 pl-3 pr-8 border-r border-slate-200 dark:border-slate-700 cursor-pointer focus:outline-hidden appearance-none max-w-[150px] truncate"
                >
                  <option value="all" className="bg-white dark:bg-slate-900">All Departments</option>
                  {displayCategories.map((c) => (
                    <option key={c.id} value={c.name} className="bg-white dark:bg-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
              </div>

              {/* Input */}
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search 14 departments: fashion, laptops, perfumes, gym, home..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 250)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setActiveTab('shop');
                      setSearchFocused(false);
                    }
                  }}
                  className="w-full bg-transparent px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Submit Search button */}
              <button
                onClick={() => {
                  setActiveTab('shop');
                  setSearchFocused(false);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2.5 text-xs font-black flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>

            {/* Live Autocomplete Dropdown */}
            {searchFocused && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50">
                <div className="p-2 bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span>Instant Marketplace Results ({searchSuggestions.length})</span>
                  <span className="text-[10px] text-amber-500 font-mono">Press Enter to see all</span>
                </div>
                {searchSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    onMouseDown={() => {
                      onSelectLaptop(prod);
                      setSearchFocused(false);
                    }}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/50 last:border-0 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img 
                        src={prod.images?.[0] || ''} 
                        alt={prod.name} 
                        className="w-10 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700" 
                      />
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{prod.name}</h4>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {prod.category} {prod.subCategory ? `• ${prod.subCategory}` : ''} • {prod.brand}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                        PKR {prod.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Tools & Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Marketplace Color Theme Customizer Button */}
            <button
              onClick={openThemeModal}
              className="hidden sm:flex p-2 sm:px-2.5 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/50 items-center gap-1.5 text-xs font-bold transition-all shadow-2xs cursor-pointer group"
              title={`Marketplace Theme: ${activeColorTheme.name} (Click to choose colors)`}
              aria-label="Customize Marketplace Color Theme"
            >
              <span 
                className="w-3.5 h-3.5 rounded-full border border-white/30 shadow-xs shrink-0 transition-transform group-hover:scale-125"
                style={{ backgroundColor: activeColorTheme.primaryHex }}
              />
              <Palette className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-amber-500 transition-colors" />
              <span className="hidden xl:inline text-[11px] font-black">{activeColorTheme.name.split(' ')[0]}</span>
            </button>

            {/* UI Theme Mode Toggle Button */}
            <button
              onClick={toggleThemeMode}
              className="p-2 sm:px-2.5 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/50 flex items-center gap-1 text-xs font-bold transition-all shadow-2xs cursor-pointer"
              title={resolvedMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme mode"
            >
              {resolvedMode === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden xl:inline text-[11px]">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="hidden xl:inline text-[11px]">Dark</span>
                </>
              )}
            </button>

            {/* Compare Tool Button */}
            {onOpenCompare && (
              <button
                onClick={onOpenCompare}
                className="relative p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-600 transition-colors hidden sm:flex items-center gap-1.5 text-xs font-bold"
                title="Product Comparison"
              >
                <GitCompare className="w-4 h-4 text-amber-500" />
                <span className="hidden lg:inline">Compare</span>
                {compareCount > 0 && (
                  <span className="bg-amber-500 text-slate-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {compareCount}
                  </span>
                )}
              </button>
            )}

            {/* Wishlist Button */}
            {onOpenWishlist && (
              <button
                onClick={onOpenWishlist}
                className="relative p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-500 transition-colors hidden sm:flex items-center gap-1.5 text-xs font-bold"
                title="Saved Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'text-red-500 fill-current' : 'text-slate-500'}`} />
                <span className="hidden lg:inline">Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* AI Live Agent Quick Button */}
            {onOpenLiveChat && (
              <button
                onClick={onOpenLiveChat}
                className="relative p-2 sm:px-3 sm:py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-slate-950 dark:hover:bg-amber-500 dark:hover:text-slate-950 transition-all hidden md:flex items-center gap-1.5 text-xs font-black shadow-xs cursor-pointer group"
                title="Open AI Live Support"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 group-hover:text-slate-950" />
                <span>AI Live Chat</span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              onClick={() => setActiveTab('cart')}
              className="bg-slate-950 hover:bg-slate-900 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-black text-xs px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-md flex items-center gap-2 transition-all group"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-amber-400 dark:text-slate-950" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="mt-2 md:hidden">
          <div className="relative flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
            <input
              type="text"
              placeholder="Search 14 departments, brands, products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setActiveTab('shop');
              }}
              className="w-full bg-transparent pl-3 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setActiveTab('shop')}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-2 shrink-0 transition-colors"
            >
              <Search className="w-3.5 h-3.5 font-bold" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. SECONDARY MARKETPLACE NAVIGATION BAR */}
      <div className="hidden md:block bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200/80 dark:border-slate-800/80 px-4 py-2 relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Departments Mega Menu Dropdown */}
          <div className="flex items-center gap-3">
            <div className="relative" ref={categoryDropdownRef}>
              <button
                type="button"
                id="all-departments-dropdown-btn"
                onClick={() => setCategoryDropdown(!categoryDropdown)}
                className={`px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black transition-all cursor-pointer shadow-xs ${
                  categoryDropdown
                    ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-400/50'
                    : 'bg-slate-950 hover:bg-slate-900 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950'
                }`}
                aria-expanded={categoryDropdown}
                title="Browse All 14 Departments & Subcategories"
              >
                <Grid className="w-3.5 h-3.5 text-amber-400 dark:text-slate-950" />
                <span>All 14 Departments</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${categoryDropdown ? 'rotate-180 opacity-100' : 'opacity-75'}`} />
              </button>

              {/* Mega Menu Overlay Container */}
              {categoryDropdown && (
                <div 
                  className="absolute top-full left-0 mt-2 w-[740px] max-w-[90vw] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 transition-all grid grid-cols-12 gap-4 animate-in fade-in slide-in-from-top-2 duration-150"
                  onMouseLeave={() => setCategoryDropdown(false)}
                >
                  {/* Left Column: Department List */}
                  <div className="col-span-6 max-h-[440px] overflow-y-auto pr-1 space-y-1 scrollbar-thin">
                    <div className="flex items-center justify-between px-2 pb-2 mb-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                        Browse Departments ({displayCategories.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('all');
                          if (setSelectedSubCategory) setSelectedSubCategory('all');
                          setActiveTab('shop');
                          setCategoryDropdown(false);
                        }}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        View All Items &rarr;
                      </button>
                    </div>

                    {displayCategories.map((cat, idx) => {
                      const isHovered = hoveredCatIndex === idx;
                      const isCurrentlySelected = selectedCategory === cat.name;
                      return (
                        <div
                          key={cat.id}
                          onMouseEnter={() => setHoveredCatIndex(idx)}
                          onClick={() => handleSelectCat(cat.name)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                            isHovered
                              ? 'bg-amber-500 text-slate-950 shadow-xs'
                              : isCurrentlySelected
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="text-base shrink-0">{getCatIcon(cat.name)}</span>
                            <span className="truncate">{cat.name}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {cat.subcategories && cat.subcategories.length > 0 && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                                isHovered ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                              }`}>
                                {cat.subcategories.length}
                              </span>
                            )}
                            <ChevronRight className={`w-3.5 h-3.5 ${isHovered ? 'text-slate-950' : 'text-slate-400'}`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Subcategories & Quick Action */}
                  <div className="col-span-6 bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
                    {hoveredCatIndex !== null && displayCategories[hoveredCatIndex] ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getCatIcon(displayCategories[hoveredCatIndex].name)}</span>
                          <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">
                              {displayCategories[hoveredCatIndex].name}
                            </h4>
                            <p className="text-[11px] text-slate-400 line-clamp-1">
                              {displayCategories[hoveredCatIndex].description || 'High quality products & verified stock'}
                            </p>
                          </div>
                        </div>

                        {/* Subcategory Pills */}
                        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              Select Subcategory:
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectCat(displayCategories[hoveredCatIndex].name);
                              }}
                              className="text-[10px] font-black text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                            >
                              All {displayCategories[hoveredCatIndex].name} &rarr;
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto pr-1">
                            {(displayCategories[hoveredCatIndex].subcategories || []).map((sub, sIdx) => (
                              <button
                                key={sIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectSub(displayCategories[hoveredCatIndex].name, sub);
                                }}
                                className="bg-white dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors shadow-2xs text-left cursor-pointer"
                              >
                                {sub}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        Hover a department to view subcategories
                      </div>
                    )}

                    <div className="pt-4 mt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('categories');
                          setCategoryDropdown(false);
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-400 text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Boxes className="w-3.5 h-3.5" />
                        <span>Open 14-Department Visual Directory</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Navigation Links */}
            <nav className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <button
                onClick={() => {
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'home' 
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black shadow-2xs' 
                    : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                Home
              </button>

              <button
                onClick={() => {
                  setSelectedCategory('all');
                  if (setSelectedSubCategory) setSelectedSubCategory('all');
                  setActiveTab('shop');
                }}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'shop' && selectedCategory === 'all' 
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black shadow-2xs' 
                    : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                Explore Catalog
              </button>

              <button
                onClick={() => {
                  setSelectedCategory('Deals & Offers');
                  if (setSelectedSubCategory) setSelectedSubCategory('all');
                  setActiveTab('shop');
                }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 font-black ${
                  selectedCategory === 'Deals & Offers' 
                    ? 'bg-red-500/15 text-red-600 dark:text-red-400 shadow-2xs' 
                    : 'text-red-500 hover:text-red-600 hover:bg-red-500/10 dark:hover:bg-red-500/20'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                <span>Mega Deals</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('stores');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'stores' 
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black shadow-2xs' 
                    : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-amber-500" />
                <span>Stores</span>
              </button>

              <button
                onClick={() => setActiveTab('wholesale')}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-black ${
                  activeTab === 'wholesale' 
                    ? 'bg-amber-500/20 shadow-2xs ring-1 ring-amber-500/30' 
                    : 'hover:bg-amber-500/10'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Wholesale Hub</span>
              </button>

              <button
                onClick={() => setActiveTab('tracking')}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'tracking' 
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black shadow-2xs' 
                    : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Truck className="w-3.5 h-3.5 text-slate-400" />
                <span>Track Order</span>
              </button>
            </nav>
          </div>

          {/* Right Highlights & Trust Assurances */}
          <div className="flex items-center gap-3 lg:gap-4 shrink-0 text-xs font-bold">
            <div className="flex items-center gap-2 bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>100% Genuine Certified</span>
            </div>

            <div className="flex items-center gap-2 bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-1.5 rounded-xl border border-amber-500/20">
              <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Nationwide Fast Delivery</span>
            </div>

            {storeSettings.whatsappNumber && (
              <a
                href={`https://wa.me/${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="hidden xl:flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                title="Direct WhatsApp Support"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
                <span className="font-mono">{storeSettings.whatsappNumber}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 4. MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Mobile Theme Toggle Card */}
          {toggleTheme && (
            <div className="bg-slate-100 dark:bg-slate-800/80 p-3 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Appearance Mode: <span className="text-amber-500 capitalize">{theme}</span>
                </span>
              </div>

              <button
                onClick={toggleTheme}
                className="bg-amber-500 text-slate-950 font-black text-xs px-3 py-1.5 rounded-xl shadow-xs cursor-pointer"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          )}

          <div className="space-y-1">
            <button
              onClick={() => {
                setActiveTab('home');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              🏠 Home
            </button>

            <button
              onClick={() => {
                setActiveTab('categories');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 flex items-center gap-1.5"
            >
              <Boxes className="w-4 h-4" />
              <span>Browse All 14 Departments</span>
            </button>

            <button
              onClick={() => {
                setSelectedCategory('all');
                if (setSelectedSubCategory) setSelectedSubCategory('all');
                setActiveTab('shop');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              🛍️ All Products Catalog
            </button>

            <button
              onClick={() => {
                setActiveTab('stores');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-amber-500" />
              <span>🏬 Verified Stores Directory</span>
            </button>

            {/* Quick Departments List inside Mobile Drawer */}
            <div className="py-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider px-2 block mb-1">
                Top Departments:
              </span>
              <div className="grid grid-cols-2 gap-1">
                {displayCategories.slice(0, 8).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      handleSelectCat(cat.name);
                      setMobileMenuOpen(false);
                    }}
                    className="text-left p-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 truncate flex items-center gap-1.5"
                  >
                    <span>{getCatIcon(cat.name)}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {user?.role === 'seller' || user?.sellerStatus === 'approved' || !!sellerStore ? (
              <button
                onClick={() => {
                  setActiveTab('seller-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-500 hover:bg-amber-50 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-amber-500" />
                <span>🏪 Seller Dashboard & Store Manager</span>
              </button>
            ) : user?.sellerStatus === 'pending' ? (
              <button
                onClick={() => {
                  setActiveTab('seller-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-500 hover:bg-amber-50 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-amber-500" />
                <span>🏪 Seller Application (Under Review)</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab('become-seller');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-500 hover:bg-amber-50 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-amber-500" />
                <span>🏪 Register as a Seller (Sell on Zentor)</span>
              </button>
            )}

            <button
              onClick={() => {
                setActiveTab('wholesale');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800"
            >
              ⚡ Wholesale Portal
            </button>
            <button
              onClick={() => {
                setActiveTab('tracking');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              🚚 Track Order
            </button>
            {onOpenLiveChat && (
              <button
                onClick={() => {
                  onOpenLiveChat();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-xl font-black text-xs text-amber-500 hover:bg-amber-50 dark:hover:bg-slate-800 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>AI Live Chat Assistant (24/7)</span>
                </span>
                <span className="text-[9px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md font-black uppercase">Low Latency</span>
              </button>
            )}
            {user && (user.role === 'admin' || isAuthorizedAdminEmail(user.email)) && (
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-xl font-black text-xs text-purple-400 hover:bg-purple-50 dark:hover:bg-slate-800 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-purple-400" />
                  <span>Admin Control Portal</span>
                </span>
                <span className="text-[10px] bg-purple-600 text-white px-2 py-0.5 rounded-md font-black uppercase">Owner</span>
              </button>
            )}
          </div>

          {/* Mobile Theme & Palette Selector */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-200">
                <Palette className="w-3.5 h-3.5 text-amber-500" />
                <span>Marketplace Color Theme</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  openThemeModal();
                  setMobileMenuOpen(false);
                }}
                className="text-[10px] font-black text-amber-600 dark:text-amber-400 hover:underline"
              >
                More &rarr;
              </button>
            </div>

            {/* 7 Swatch Dots for instant 1-tap switching */}
            <div className="flex items-center justify-between gap-1 overflow-x-auto py-1">
              {allColorThemes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setColorTheme(t.id)}
                  className={`relative w-8 h-8 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                    colorTheme === t.id 
                      ? 'ring-2 ring-white dark:ring-slate-900 scale-110 shadow-md' 
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: t.primaryHex }}
                  title={t.name}
                >
                  <span className="text-xs select-none">{t.emoji}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800/80 text-[11px]">
              <span className="text-slate-500 font-medium">Active: <strong style={{ color: activeColorTheme.primaryHex }}>{activeColorTheme.name}</strong></span>
              <button
                type="button"
                onClick={toggleThemeMode}
                className="font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-amber-500"
              >
                {resolvedMode === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
            {onOpenCompare && (
              <button
                onClick={() => {
                  onOpenCompare();
                  setMobileMenuOpen(false);
                }}
                className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <GitCompare className="w-4 h-4 text-amber-500" /> Compare ({compareCount})
              </button>
            )}
            {onOpenWishlist && (
              <button
                onClick={() => {
                  onOpenWishlist();
                  setMobileMenuOpen(false);
                }}
                className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <Heart className="w-4 h-4 text-red-500" /> Wishlist ({wishlistCount})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
