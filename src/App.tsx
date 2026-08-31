import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LiveChatAgent } from './components/LiveChatAgent';
import { SEOHead } from './components/SEOHead';
import { AuthModal } from './components/AuthModal';

// Marketplace Modals
import { ProductCompareModal } from './components/ProductCompareModal';
import { QuickViewModal } from './components/QuickViewModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ReviewModal } from './components/ReviewModal';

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
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<string>('home');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('zentor_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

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

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('zentor_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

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

  useEffect(() => {
    refreshCatalogData();

    // Detect direct deep links (e.g. from email links /confirm-order?orderId=...&token=...)
    const path = window.location.pathname;
    const search = window.location.search;
    if (path.includes('confirm-order') || (search.includes('orderId=') && search.includes('token='))) {
      setActiveTab('confirm-order');
    } else if (path.includes('track-order') || search.includes('track')) {
      setActiveTab('tracking');
    }
  }, []);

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
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Main View Router */}
      <main className="flex-1">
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
          <BecomeSellerPage categories={categories} setActiveTab={setActiveTab} />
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
    <AuthProvider>
      <MainMarketplaceApp />
    </AuthProvider>
  );
}

export default App;
