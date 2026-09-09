import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { LiveChatAgent } from './components/LiveChatAgent';
import { SEOHead } from './components/SEOHead';
import { AuthModal } from './components/AuthModal';

// Marketplace Modals
import { ProductCompareModal } from './components/ProductCompareModal';
import { QuickViewModal } from './components/QuickViewModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ReviewModal } from './components/ReviewModal';
import { ThemeCustomizerModal } from './components/ThemeCustomizerModal';

// Pages
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { WholesalePage } from './pages/WholesalePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { PolicyPages } from './pages/PolicyPages';
import { BecomeSellerPage } from './pages/BecomeSellerPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { StorePage } from './pages/StorePage';
import { StoresDirectoryPage } from './pages/StoresDirectoryPage';
import { AccountPage } from './pages/AccountPage';

import { Product, CartItem, Order, StoreSettings, CategoryItem, MarketplaceBanner } from './types';
import { INITIAL_LAPTOPS, INITIAL_STORE_SETTINGS as DEFAULT_STORE_SETTINGS, CATEGORIES } from './data/initialLaptops';

function MainMarketplaceApp() {
  const { user, openAuthModal } = useAuth();
  const { resolvedMode, toggleThemeMode } = useTheme();

  const [activeTab, setActiveTab] = useState<string>('home');

  const [laptops, setLaptops] = useState<Product[]>(INITIAL_LAPTOPS);
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [banners, setBanners] = useState<MarketplaceBanner[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedLaptop, setSelectedLaptop] = useState<Product | null>(INITIAL_LAPTOPS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [discountCode, setDiscountCode] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('Lahore');
  const [selectedStoreSlug, setSelectedStoreSlug] = useState<string>('');

  // Marketplace Features State
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [liveChatOpen, setLiveChatOpen] = useState(false);

  // Load products, categories, banners & settings from Express backend API
  const refreshCatalogData = () => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.products)) {
          setLaptops(data.products);
          if (data.products.length > 0) {
            setSelectedLaptop(prev => prev ? data.products.find((p: Product) => p.id === prev.id) || data.products[0] : data.products[0]);
          }
        }
      })
      .catch(() => console.log('Using fallback multi-vendor dataset'));

    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});

    fetch('/api/banners')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.banners)) {
          setBanners(data.banners);
        }
      })
      .catch(() => {});

    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.settings) {
          setStoreSettings(data.settings);
        }
      })
      .catch(() => {});
  };

  // Detect optional repository sub-path if running on GitHub Pages (e.g. /my-repo-name/)
  const getBasePath = () => {
    const segments = window.location.pathname.split('/').filter(Boolean);
    const knownRoutes = ['shop', 'store', 'product', 'cart', 'checkout', 'confirm-order', 'track-order', 'categories', 'stores', 'all-stores', 'wholesale', 'account', 'become-seller', 'seller-dashboard', 'admin', 'contact', 'warranty', 'return', 'terms', 'privacy', 'category'];
    if (segments.length > 0 && !knownRoutes.includes(segments[0])) {
      return '/' + segments[0];
    }
    return '';
  };

  // Helper: map current view state to clean canonical URL path
  const getPathForState = (tab: string, storeSlug: string, laptop: Product | null) => {
    const basePath = getBasePath();
    let subPath = '/';
    switch (tab) {
      case 'store':
        subPath = storeSlug ? `/store/${encodeURIComponent(storeSlug)}` : '/stores';
        break;
      case 'product-detail':
        subPath = laptop ? `/product/${encodeURIComponent(laptop.id)}` : '/shop';
        break;
      case 'shop':
        subPath = '/shop';
        break;
      case 'categories':
        subPath = '/categories';
        break;
      case 'stores':
      case 'all-stores':
        subPath = '/stores';
        break;
      case 'wholesale':
        subPath = '/wholesale';
        break;
      case 'cart':
        subPath = '/cart';
        break;
      case 'checkout':
        subPath = '/checkout';
        break;
      case 'confirm-order':
      case 'confirmation':
        subPath = '/confirm-order';
        break;
      case 'tracking':
        subPath = '/track-order';
        break;
      case 'account':
        subPath = '/account';
        break;
      case 'become-seller':
      case 'seller-registration':
        subPath = '/become-seller';
        break;
      case 'seller-dashboard':
        subPath = '/seller-dashboard';
        break;
      case 'admin':
        subPath = '/admin';
        break;
      case 'contact':
        subPath = '/contact';
        break;
      case 'warranty':
        subPath = '/warranty';
        break;
      case 'return':
        subPath = '/return';
        break;
      case 'terms':
        subPath = '/terms';
        break;
      case 'privacy':
        subPath = '/privacy';
        break;
      case 'home':
      default:
        subPath = '/';
        break;
    }
    return basePath ? (subPath === '/' ? basePath : `${basePath}${subPath}`) : subPath;
  };

  // Helper: parse current URL path into route state
  const parseRouteFromUrl = (currentLaptops: Product[]) => {
    const search = window.location.search;
    const searchParams = new URLSearchParams(search);
    const redirectedPath = searchParams.get('p');

    const basePath = getBasePath();
    let rawPath = redirectedPath || window.location.pathname;
    if (basePath && rawPath.startsWith(basePath)) {
      rawPath = rawPath.slice(basePath.length);
    }
    rawPath = rawPath.replace(/\/+$/, '') || '/';

    if (rawPath.startsWith('/store/')) {
      const slug = decodeURIComponent(rawPath.replace('/store/', ''));
      if (slug) {
        return { tab: 'store', storeSlug: slug, laptop: null, category: null };
      }
    } else if (rawPath.startsWith('/product/')) {
      const prodId = decodeURIComponent(rawPath.replace('/product/', ''));
      const matched = currentLaptops.find(p => String(p.id) === prodId);
      return { tab: 'product-detail', storeSlug: '', laptopId: prodId, laptop: matched || null, category: null };
    } else if (rawPath === '/shop') {
      return { tab: 'shop', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/categories') {
      return { tab: 'categories', storeSlug: '', laptop: null, category: null };
    } else if (rawPath.startsWith('/category/')) {
      const cat = decodeURIComponent(rawPath.replace('/category/', ''));
      return { tab: 'shop', storeSlug: '', laptop: null, category: cat };
    } else if (rawPath === '/stores' || rawPath === '/all-stores') {
      return { tab: 'stores', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/wholesale') {
      return { tab: 'wholesale', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/cart') {
      return { tab: 'cart', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/checkout') {
      return { tab: 'checkout', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/confirm-order' || rawPath.includes('confirm-order') || (search.includes('orderId=') && search.includes('token='))) {
      return { tab: 'confirm-order', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/track-order' || rawPath === '/tracking' || rawPath.includes('track-order') || search.includes('track')) {
      return { tab: 'tracking', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/account') {
      return { tab: 'account', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/become-seller' || rawPath === '/seller-registration') {
      return { tab: 'become-seller', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/seller-dashboard' || rawPath === '/seller-hub') {
      return { tab: 'seller-dashboard', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/admin') {
      return { tab: 'admin', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/contact') {
      return { tab: 'contact', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/warranty') {
      return { tab: 'warranty', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/return') {
      return { tab: 'return', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/terms') {
      return { tab: 'terms', storeSlug: '', laptop: null, category: null };
    } else if (rawPath === '/privacy') {
      return { tab: 'privacy', storeSlug: '', laptop: null, category: null };
    }
    return { tab: 'home', storeSlug: '', laptop: null, category: null };
  };

  useEffect(() => {
    refreshCatalogData();

    // Initial URL synchronization on page load
    const initial = parseRouteFromUrl(laptops);
    if (initial.tab && initial.tab !== 'home') {
      setActiveTab(initial.tab);
    }
    if (initial.storeSlug) {
      setSelectedStoreSlug(initial.storeSlug);
    }
    if (initial.category) {
      setSelectedCategory(initial.category);
    }
    if (initial.laptop) {
      setSelectedLaptop(initial.laptop);
    }
  }, []);

  // Update product selection when catalog loads if initial URL was a product
  useEffect(() => {
    if (activeTab === 'product-detail' && laptops.length > 0) {
      const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
      if (rawPath.startsWith('/product/')) {
        const prodId = decodeURIComponent(rawPath.replace('/product/', ''));
        const matched = laptops.find(p => String(p.id) === prodId);
        if (matched && (!selectedLaptop || selectedLaptop.id !== matched.id)) {
          setSelectedLaptop(matched);
        }
      }
    }
  }, [laptops]);

  // Synchronize Browser Address Bar & History PushState on tab/store/product change
  useEffect(() => {
    const targetPath = getPathForState(activeTab, selectedStoreSlug, selectedLaptop);
    const currentPath = window.location.pathname;
    
    if (currentPath !== targetPath) {
      const preserveSearch = (activeTab === 'confirm-order' || activeTab === 'tracking') ? window.location.search : '';
      window.history.pushState(
        { activeTab, selectedStoreSlug, laptopId: selectedLaptop?.id },
        '',
        targetPath + preserveSearch
      );
    }
  }, [activeTab, selectedStoreSlug, selectedLaptop?.id]);

  // Listen to Browser Back and Forward Navigation (PopState)
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRouteFromUrl(laptops);
      if (route.tab) setActiveTab(route.tab);
      if (route.storeSlug) setSelectedStoreSlug(route.storeSlug);
      if (route.category) setSelectedCategory(route.category);
      if (route.laptop) {
        setSelectedLaptop(route.laptop);
      } else if (route.laptopId) {
        const match = laptops.find(p => String(p.id) === route.laptopId);
        if (match) setSelectedLaptop(match);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [laptops]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, selectedLaptop, selectedStoreSlug]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product) return;
    setCart(prev => {
      const existing = prev.find(item => {
        const itemProd = item.laptop || item.product;
        return itemProd && itemProd.id === product.id;
      });
      if (existing) {
        return prev.map(item => {
          const itemProd = item.laptop || item.product;
          return itemProd && itemProd.id === product.id
            ? { ...item, laptop: product, product: product, quantity: item.quantity + quantity }
            : item;
        });
      }
      return [...prev, { laptop: product, product: product, quantity }];
    });
  };

  const handleBuyNow = (product: Product) => {
    handleAddToCart(product, 1);
    setActiveTab('checkout');
  };

  const handleSelectLaptop = (product: Product) => {
    setSelectedLaptop(product);
    setActiveTab('product-detail');
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const handleToggleCompare = (product: Product) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      } else {
        if (prev.length >= 4) {
          alert('You can compare a maximum of 4 products simultaneously.');
          return prev;
        }
        return [...prev, product];
      }
    });
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 selection:bg-amber-500 selection:text-slate-950">
      <SEOHead 
        storeSettings={storeSettings} 
        activeTab={activeTab} 
        selectedProduct={activeTab === 'product-detail' ? selectedLaptop : null}
      />

      {/* Global Header */}
      <Header
        cartCount={cartCount}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedSubCategory={selectedSubCategory}
        setSelectedSubCategory={setSelectedSubCategory}
        setSelectedBrand={setSelectedBrand}
        categories={categories}
        laptops={laptops}
        onSelectLaptop={handleSelectLaptop}
        storeSettings={storeSettings}
        compareCount={compareList.length}
        onOpenCompare={() => setCompareModalOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenLiveChat={() => setLiveChatOpen(true)}
        theme={resolvedMode}
        toggleTheme={toggleThemeMode}
      />

      {/* Main View Router */}
      <main className="flex-1 pb-16 md:pb-0">
        {activeTab === 'home' && (
          <HomePage
            laptops={laptops}
            categories={categories}
            banners={banners}
            onSelectLaptop={handleSelectLaptop}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            setActiveTab={setActiveTab}
            setSelectedCategory={setSelectedCategory}
            setSelectedSubCategory={setSelectedSubCategory}
            setSelectedBrand={setSelectedBrand}
            storeSettings={storeSettings}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onQuickView={(p) => setQuickViewProduct(p)}
            setSelectedStoreSlug={setSelectedStoreSlug}
          />
        )}

        {activeTab === 'shop' && (
          <ShopPage
            laptops={laptops}
            categories={categories}
            onSelectLaptop={handleSelectLaptop}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedSubCategory={selectedSubCategory}
            setSelectedSubCategory={setSelectedSubCategory}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            storeSettings={storeSettings}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onQuickView={(p) => setQuickViewProduct(p)}
            setSelectedStoreSlug={setSelectedStoreSlug}
          />
        )}

        {activeTab === 'product-detail' && selectedLaptop && (
          <ProductDetailPage
            laptop={selectedLaptop}
            allLaptops={laptops}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSelectLaptop={handleSelectLaptop}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onOpenReviewModal={(p) => setReviewProduct(p)}
            isWishlisted={wishlist.some(p => p.id === selectedLaptop.id)}
            isCompared={compareList.some(p => p.id === selectedLaptop.id)}
            setActiveTab={setActiveTab}
            storeSettings={storeSettings}
            onVisitStore={(slug) => {
              setSelectedStoreSlug(slug);
              setActiveTab('store');
            }}
          />
        )}

        {activeTab === 'store' && selectedStoreSlug && (
          <StorePage
            storeSlug={selectedStoreSlug}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSelectLaptop={handleSelectLaptop}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onQuickView={(p) => setQuickViewProduct(p)}
            wishlist={wishlist}
            compareList={compareList}
            setActiveTab={setActiveTab}
            storeSettings={storeSettings}
          />
        )}

        {activeTab === 'account' && (
          <AccountPage
            setActiveTab={setActiveTab}
            onTrackOrder={(order) => {
              setLastOrder(order);
              setActiveTab('tracking');
            }}
          />
        )}

        {(activeTab === 'become-seller' || activeTab === 'seller-registration') && (
          <BecomeSellerPage 
            categories={categories} 
            setActiveTab={setActiveTab} 
            setSelectedStoreSlug={setSelectedStoreSlug}
            onSelectProduct={handleSelectLaptop}
          />
        )}

        {activeTab === 'seller-dashboard' && (
          <SellerDashboardPage
            categories={categories}
            setActiveTab={setActiveTab}
            setSelectedStoreSlug={setSelectedStoreSlug}
            onSelectProduct={handleSelectLaptop}
          />
        )}

        {(activeTab === 'stores' || activeTab === 'all-stores') && (
          <StoresDirectoryPage
            setActiveTab={setActiveTab}
            setSelectedStoreSlug={setSelectedStoreSlug}
            storeSettings={storeSettings}
            categories={categories}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesPage
            categories={categories}
            setActiveTab={setActiveTab}
            setSelectedCategory={setSelectedCategory}
            setSelectedSubCategory={setSelectedSubCategory}
            setSelectedBrand={setSelectedBrand}
          />
        )}

        {activeTab === 'wholesale' && (
          <WholesalePage storeSettings={storeSettings} />
        )}

        {activeTab === 'cart' && (
          <CartPage
            cart={cart}
            setCart={setCart}
            setActiveTab={setActiveTab}
            storeSettings={storeSettings}
            discountCode={discountCode}
            setDiscountCode={setDiscountCode}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
          />
        )}

        {activeTab === 'checkout' && (
          <CheckoutPage
            cart={cart}
            setCart={setCart}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
            discountCode={discountCode}
            setActiveTab={setActiveTab}
            setLastOrder={setLastOrder}
            storeSettings={storeSettings}
          />
        )}

        {(activeTab === 'confirmation' || activeTab === 'confirm-order') && (
          <OrderConfirmationPage
            order={lastOrder}
            initialOrder={lastOrder}
            setActiveTab={setActiveTab}
            storeSettings={storeSettings}
            onNavigateToTrack={(orderId) => {
              if (orderId) {
                setLastOrder(prev => prev?.orderId === orderId ? prev : ({ orderId } as any));
              }
              setActiveTab('tracking');
            }}
            onNavigateHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'tracking' && (
          <OrderTrackingPage
            storeSettings={storeSettings}
            lastOrder={lastOrder}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardPage
            laptops={laptops}
            setLaptops={setLaptops}
            categories={categories}
            setCategories={setCategories}
            banners={banners}
            setBanners={setBanners}
            storeSettings={storeSettings}
            setStoreSettings={setStoreSettings}
          />
        )}

        {activeTab === 'contact' && (
          <ContactUsPage storeSettings={storeSettings} />
        )}

        {activeTab === 'warranty' && <PolicyPages policyType="warranty" />}
        {activeTab === 'return' && <PolicyPages policyType="return" />}
        {activeTab === 'terms' && <PolicyPages policyType="terms" />}
        {activeTab === 'privacy' && <PolicyPages policyType="privacy" />}
      </main>

      {/* Persistent Marketplace Modals & Drawers */}
      <AuthModal />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlist={wishlist}
        onAddToCart={handleAddToCart}
        onRemoveFromWishlist={(id) => setWishlist(prev => prev.filter(p => p.id !== id))}
        onSelectProduct={(p) => {
          handleSelectLaptop(p);
          setWishlistOpen(false);
        }}
      />

      <ProductCompareModal
        isOpen={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        products={compareList}
        onRemoveProduct={(id) => setCompareList(prev => prev.filter(p => p.id !== id))}
        onAddToCart={handleAddToCart}
      />

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onSelectProduct={(p) => {
            handleSelectLaptop(p);
            setQuickViewProduct(null);
          }}
          isWishlisted={wishlist.some(p => p.id === quickViewProduct.id)}
          onToggleWishlist={handleToggleWishlist}
          storeSettings={storeSettings}
        />
      )}

      {reviewProduct && (
        <ReviewModal
          isOpen={Boolean(reviewProduct)}
          onClose={() => setReviewProduct(null)}
          product={reviewProduct}
          onSubmitReview={async (rev) => {
            try {
              await fetch(`/api/products/${reviewProduct.id}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(rev)
              });
            } catch (err) {}
          }}
        />
      )}

      {/* Marketplace Appearance & Color Theme Customizer */}
      <ThemeCustomizerModal />

      {/* Floating 24/7 AI Live Chat Agent */}
      <LiveChatAgent 
        storeSettings={storeSettings} 
        products={laptops}
        onSelectProduct={(prod) => {
          handleSelectLaptop(prod);
        }}
        setActiveTab={setActiveTab}
        isOpen={liveChatOpen}
        onToggleOpen={setLiveChatOpen}
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        user={user}
        openAuthModal={openAuthModal}
      />

      {/* Persistent Global Footer */}
      <Footer 
        setActiveTab={setActiveTab} 
        storeSettings={storeSettings} 
        onOpenLiveChat={() => setLiveChatOpen(true)}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainMarketplaceApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
