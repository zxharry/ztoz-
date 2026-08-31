import React, { useState, useEffect } from 'react';
import { SellerStore, StoreSettings, CategoryItem } from '../types';
import {
  Store,
  Search,
  MapPin,
  Star,
  ShieldCheck,
  Package,
  ArrowRight,
  Sparkles,
  Building2,
  CheckCircle2,
  Filter,
  Layers
} from 'lucide-react';

interface StoresDirectoryPageProps {
  setActiveTab: (tab: string) => void;
  setSelectedStoreSlug: (slug: string) => void;
  storeSettings?: StoreSettings;
  categories?: CategoryItem[];
}

export const StoresDirectoryPage: React.FC<StoresDirectoryPageProps> = ({
  setActiveTab,
  setSelectedStoreSlug,
  storeSettings,
  categories = []
}) => {
  const [stores, setStores] = useState<SellerStore[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    fetch('/api/stores')
      .then(r => r.json())
      .then(data => {
        if (data.success && Array.isArray(data.stores)) {
          setStores(data.stores);
        }
      })
      .catch(err => console.error('Error fetching stores:', err))
      .finally(() => setLoading(false));
  }, []);

  const cities = Array.from(new Set(stores.map(s => s.city).filter(Boolean)));
  
  const allDepartments = Array.from(
    new Set(
      stores.flatMap(s => s.departments || [])
    )
  );

  const filteredStores = stores.filter(store => {
    if (selectedCity !== 'all' && store.city !== selectedCity) return false;
    if (selectedDept !== 'all' && !(store.departments || []).includes(selectedDept)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        store.storeName.toLowerCase().includes(q) ||
        (store.tagline && store.tagline.toLowerCase().includes(q)) ||
        (store.description && store.description.toLowerCase().includes(q)) ||
        (store.city && store.city.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleVisitStore = (store: SellerStore) => {
    setSelectedStoreSlug(store.slug || store.id);
    setActiveTab('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10 animate-fade-in font-sans">
      
      {/* 1. HERO HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-950 via-slate-900 to-amber-950 border border-slate-800 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-16 -top-16 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            <span>Official & Multi-Vendor Merchant Directory</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Explore Verified Stores on <span className="text-amber-500">Zentor</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Shop directly from certified Pakistani brands and independent verified vendors. Enjoy guaranteed authentic products, 7-day checking warranties, and nationwide Cash on Delivery.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
            <button
              onClick={() => {
                setActiveTab('become-seller');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Register Your Own Store</span>
            </button>
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold px-3 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Certified Marketplace Merchants</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SEARCH & FILTER BAR */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search stores by name, city, keywords..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-amber-500 font-medium"
          />
        </div>

        {/* City & Department Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {cities.length > 0 && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedCity}
                onChange={e => setSelectedCity(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-hidden"
              >
                <option value="all">All Cities ({cities.length})</option>
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {allDepartments.length > 0 && (
            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-hidden"
              >
                <option value="all">All Departments ({allDepartments.length})</option>
                {allDepartments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* 3. STORES GRID */}
      {loading ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-400">Loading marketplace verified stores...</p>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="py-20 text-center space-y-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <Store className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">No Stores Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No merchant stores matched your current search filters. Try clearing your search query or selecting all departments.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCity('all');
              setSelectedDept('all');
            }}
            className="px-5 py-2 bg-amber-500 text-slate-950 font-black text-xs rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map(store => (
            <div
              key={store.id}
              onClick={() => handleVisitStore(store)}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-amber-500/50 hover:shadow-xl transition-all group flex flex-col justify-between cursor-pointer"
            >
              {/* Top Banner */}
              <div className="h-32 w-full bg-slate-950 relative overflow-hidden">
                <img
                  src={store.bannerUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'}
                  alt={store.storeName}
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent" />
                
                {store.isOfficialStore && (
                  <div className="absolute top-3 left-3 bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
                    <Sparkles className="w-3 h-3" />
                    <span>Official Brand Store</span>
                  </div>
                )}
              </div>

              {/* Store Identity Details */}
              <div className="p-6 pt-0 relative flex-1 flex flex-col justify-between space-y-4">
                <div>
                  {/* Logo Avatar */}
                  <div className="-mt-10 mb-3 flex items-end justify-between">
                    <img
                      src={store.logoUrl || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=150&q=80'}
                      alt={store.storeName}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white dark:border-slate-900 bg-white dark:bg-slate-800 shadow-md"
                    />
                    <div className="flex items-center gap-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 rounded-xl text-xs font-black">
                      <Star className="w-3.5 h-3.5 fill-current text-amber-500" />
                      <span>{store.rating || 5.0}</span>
                      <span className="text-[10px] text-slate-400 font-normal">({store.reviewCount || 1})</span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors line-clamp-1">
                        {store.storeName}
                      </h3>
                      {store.isVerified && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" title="Verified Merchant" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {store.tagline || store.description || 'Verified merchant offering high-quality products across Pakistan.'}
                    </p>
                  </div>

                  {/* Location & Departments */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{store.city || 'Pakistan'}</span>
                    </div>
                    <div className="flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
                      <Package className="w-3.5 h-3.5 text-amber-500" />
                      <span>{store.productCount || 0} Products</span>
                    </div>
                  </div>

                  {/* Department Tags */}
                  {store.departments && store.departments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {store.departments.slice(0, 3).map((dept, dIdx) => (
                        <span
                          key={dIdx}
                          className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-lg"
                        >
                          {dept}
                        </span>
                      ))}
                      {store.departments.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-bold self-center">
                          +{store.departments.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Visit CTA */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVisitStore(store);
                    }}
                    className="w-full py-2.5 bg-slate-900 hover:bg-amber-500 dark:bg-slate-800 dark:hover:bg-amber-500 text-white hover:text-slate-950 dark:hover:text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs"
                  >
                    <span>Visit Store Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default StoresDirectoryPage;
