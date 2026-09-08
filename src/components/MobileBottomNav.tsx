import React from 'react';
import { Home, Grid, Store, ShoppingBag, User } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  user: any;
  openAuthModal: (mode: 'login' | 'register') => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  user,
  openAuthModal
}) => {
  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: activeTab === 'home',
      onClick: () => {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: Grid,
      isActive: activeTab === 'categories' || (activeTab === 'shop' && !window.location.search),
      onClick: () => {
        setActiveTab('categories');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'stores',
      label: 'Stores',
      icon: Store,
      isActive: activeTab === 'stores',
      onClick: () => {
        setActiveTab('stores');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
      isActive: activeTab === 'cart',
      onClick: () => {
        setActiveTab('cart');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'account',
      label: user ? (user.name ? user.name.split(' ')[0] : 'Account') : 'Sign In',
      icon: User,
      isActive: activeTab === 'account' || activeTab === 'seller-dashboard' || activeTab === 'admin',
      onClick: () => {
        if (user) {
          setActiveTab('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          openAuthModal('login');
        }
      }
    }
  ];

  return (
    <nav
      id="zentor-mobile-bottom-nav"
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 md:hidden px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.3)] transition-colors"
      style={{ paddingBottom: 'calc(0.4rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all cursor-pointer min-h-[44px] ${
                item.isActive
                  ? 'text-amber-600 dark:text-amber-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    item.isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'
                  }`}
                />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 bg-red-600 text-white text-[10px] font-black min-w-4 h-4 px-1 rounded-full flex items-center justify-center animate-pulse shadow-sm">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight truncate max-w-[64px] mt-0.5">
                {item.label}
              </span>
              {item.isActive && (
                <span className="w-1 h-1 rounded-full bg-amber-500 mt-0.5"></span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
