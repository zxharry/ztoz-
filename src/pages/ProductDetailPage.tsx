import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  PhoneCall, 
  ShieldCheck, 
  Truck, 
  Battery, 
  Check, 
  ChevronRight, 
  Sparkles, 
  Package, 
  ArrowLeft, 
  Share2,
  Heart,
  GitCompare,
  Star,
  MessageSquare,
  FileText,
  Cpu,
  Layers,
  Info,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sliders,
  Video,
  RefreshCw,
  Printer,
  Award,
  Zap,
  Tag,
  Shirt,
  Palette,
  Ruler,
  Scale,
  Droplets
} from 'lucide-react';
import { Product, StoreSettings } from '../types';
import { 
  detectProductCategory, 
  getProductConfiguratorOptions, 
  getCategoryQCCard, 
  getCategoryTechnicalHighlights, 
  getCategoryPackageIncludes,
  OptionConfigItem
} from '../utils/categoryOptions';
import { ProductCard } from '../components/ProductCard';
import { RFQModal } from '../components/RFQModal';
import { TradeInEstimatorModal } from '../components/TradeInEstimatorModal';
import { ProformaInvoiceModal } from '../components/ProformaInvoiceModal';
import { VideoDemoRequestModal } from '../components/VideoDemoRequestModal';

interface ProductDetailPageProps {
  laptop: Product;
  allLaptops: Product[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onBuyNow: (product: Product) => void;
  onSelectLaptop: (product: Product) => void;
  setActiveTab: (tab: string) => void;
  storeSettings: StoreSettings;
  onToggleWishlist?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleCompare?: (product: Product) => void;
  isCompared?: boolean;
  onOpenReviewModal?: (product: Product) => void;
  onVisitStore?: (storeSlug: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  laptop,
  allLaptops = [],
  onAddToCart,
  onBuyNow,
  onSelectLaptop,
  setActiveTab,
  storeSettings,
  onToggleWishlist,
  isWishlisted = false,
  onToggleCompare,
  isCompared = false,
  onOpenReviewModal,
  onVisitStore
}) => {
  if (!laptop) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Product Not Found</h2>
        <p className="text-xs text-slate-500">The product you are looking for is currently unavailable or has been moved.</p>
        <button
          onClick={() => setActiveTab('shop')}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-2xl shadow-md transition-all cursor-pointer"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const laptopPrice = Number(laptop.price) || 0;
  const laptopMarketPrice = Number(laptop.marketPrice) || 0;

  const images = laptop.images && laptop.images.length > 0 ? laptop.images : [
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
  ];
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<'description' | 'specs' | 'includes' | 'warranty'>('description');

  // Decision Tools & Modals State
  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);
  const [isTradeInModalOpen, setIsTradeInModalOpen] = useState(false);
  const [isProformaModalOpen, setIsProformaModalOpen] = useState(false);
  const [isVideoDemoModalOpen, setIsVideoDemoModalOpen] = useState(false);

  // Dynamic Category Classification & Adaptability
  const categoryGroup = detectProductCategory(laptop.category, laptop.subCategory, laptop.name);
  const configuratorOptions = getProductConfiguratorOptions(laptop, categoryGroup);
  const qcCard = getCategoryQCCard(laptop, categoryGroup);
  const technicalHighlights = getCategoryTechnicalHighlights(laptop, categoryGroup);
  const packageIncludes = getCategoryPackageIncludes(laptop, categoryGroup);

  // Dynamic Variations & Custom Attributes (from Universal Product Listing)
  const hasCustomVariations = Boolean(laptop.variations && laptop.variations.length > 0);
  const [selectedVariations, setSelectedVariations] = useState<Record<string, string>>({});

  // Category Configurator Options State
  // 1. Tech Laptop Options (only populated if product explicitly provides RAM / Storage)
  const [selectedRam, setSelectedRam] = useState<{ id: string; label: string; price: number }>({
    id: 'base',
    label: laptop.ram ? `Standard (${laptop.ram})` : '',
    price: 0
  });

  const [selectedStorage, setSelectedStorage] = useState<{ id: string; label: string; price: number }>({
    id: 'base',
    label: laptop.storage ? `Standard (${laptop.storage})` : '',
    price: 0
  });

  const [selectedWarranty, setSelectedWarranty] = useState<{ id: string; label: string; price: number }>({
    id: 'base',
    label: laptop.warranty ? `Standard (${laptop.warranty})` : 'Standard Coverage',
    price: 0
  });

  // 2. Fashion Options
  const [selectedFashionSize, setSelectedFashionSize] = useState<OptionConfigItem | null>(null);
  const [selectedFashionFit, setSelectedFashionFit] = useState<string>('Regular Fit');

  // 3. Beauty Options
  const [selectedBeautyVolume, setSelectedBeautyVolume] = useState<OptionConfigItem | null>(null);

  // 4. Grocery Options
  const [selectedGroceryWeight, setSelectedGroceryWeight] = useState<OptionConfigItem | null>(null);
  const [selectedGroceryPackaging, setSelectedGroceryPackaging] = useState<string>('Resealable Zip Pouch');

  // 5. Home Options
  const [selectedHomeDim, setSelectedHomeDim] = useState<OptionConfigItem | null>(null);
  const [selectedHomeAssembly, setSelectedHomeAssembly] = useState<string>('diy');

  // 6. Mobile Options
  const [selectedMobileStorage, setSelectedMobileStorage] = useState<OptionConfigItem | null>(null);
  const [selectedMobilePta, setSelectedMobilePta] = useState<OptionConfigItem | null>(null);

  // 7. General & Shared (Colors & Variants)
  const [selectedColorName, setSelectedColorName] = useState<string>(laptop.color || '');
  const [selectedGeneralVariant, setSelectedGeneralVariant] = useState<OptionConfigItem | null>(null);

  // Automatically update the main displayed image and reset state when viewing a different product
  useEffect(() => {
    const firstImg = laptop?.images && laptop.images.length > 0
      ? laptop.images[0]
      : 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80';
    setSelectedImage(firstImg);
    setQuantity(1);
    setActiveInfoTab('description');

    // Reset dynamic variations
    if (laptop.variations && laptop.variations.length > 0) {
      const initialVars: Record<string, string> = {};
      laptop.variations.forEach(v => {
        const opts = Array.isArray(v.options) ? v.options : Object.values(v.options || {});
        if (opts.length > 0) {
          initialVars[v.name] = opts[0];
        }
      });
      setSelectedVariations(initialVars);
    } else {
      setSelectedVariations({});
    }

    // Reset Laptop states
    setSelectedRam({ id: 'base', label: laptop.ram ? `Standard (${laptop.ram})` : '', price: 0 });
    setSelectedStorage({ id: 'base', label: laptop.storage ? `Standard (${laptop.storage})` : '', price: 0 });
    setSelectedWarranty({ id: 'base', label: laptop.warranty ? `Standard (${laptop.warranty})` : 'Standard Coverage', price: 0 });

    // Reset Fashion states
    if (configuratorOptions.type === 'fashion' && configuratorOptions.sizes.length > 0) {
      setSelectedFashionSize(configuratorOptions.sizes[1] || configuratorOptions.sizes[0]);
      setSelectedFashionFit('Regular Fit');
      setSelectedColorName(configuratorOptions.colors[0]?.name || laptop.color || '');
    }

    // Reset Beauty states
    if (configuratorOptions.type === 'beauty' && configuratorOptions.volumes.length > 0) {
      setSelectedBeautyVolume(configuratorOptions.volumes[0]);
    }

    // Reset Grocery states
    if (configuratorOptions.type === 'grocery' && configuratorOptions.packWeights.length > 0) {
      setSelectedGroceryWeight(configuratorOptions.packWeights[0]);
      setSelectedGroceryPackaging('Resealable Zip Pouch');
    }

    // Reset Home states
    if (configuratorOptions.type === 'home' && configuratorOptions.dimensions.length > 0) {
      setSelectedHomeDim(configuratorOptions.dimensions[0]);
      setSelectedHomeAssembly('diy');
      setSelectedColorName(configuratorOptions.finishes[0]?.name || laptop.color || '');
    }

    // Reset Mobile states
    if (configuratorOptions.type === 'mobile') {
      setSelectedMobileStorage(configuratorOptions.storages[0]);
      setSelectedMobilePta(configuratorOptions.ptaOptions[0]);
      setSelectedColorName(configuratorOptions.colors[0]?.name || laptop.color || '');
    }

    // Reset General states
    if (configuratorOptions.type === 'general') {
      setSelectedGeneralVariant(configuratorOptions.variants[0]);
      if (configuratorOptions.colors && configuratorOptions.colors.length > 0) {
        setSelectedColorName(configuratorOptions.colors[0]?.name || laptop.color || '');
      }
    }
  }, [laptop?.id, laptop?.images]);

  // Volume pricing matrix discounts based on current quantity
  const getVolumeDiscountRate = (qty: number) => {
    if (qty >= 25) return 0.15; // 15% wholesale discount
    if (qty >= 10) return 0.10; // 10% volume discount
    if (qty >= 3) return 0.05;  // 5% bundle discount
    return 0;
  };

  // Compute category-specific upgrade and option adjustments
  let categoryUpgradesPrice = 0;
  if (hasCustomVariations) {
    categoryUpgradesPrice = 0;
  } else if (categoryGroup === 'laptop' && configuratorOptions.type === 'laptop' && (configuratorOptions.ramUpgrades.length > 0 || configuratorOptions.storageUpgrades.length > 0)) {
    categoryUpgradesPrice = (selectedRam?.price || 0) + (selectedStorage?.price || 0) + (selectedWarranty?.price || 0);
  } else if (categoryGroup === 'fashion') {
    categoryUpgradesPrice = selectedFashionSize?.additionalPrice || 0;
  } else if (categoryGroup === 'beauty') {
    categoryUpgradesPrice = selectedBeautyVolume?.additionalPrice || 0;
  } else if (categoryGroup === 'grocery') {
    categoryUpgradesPrice = selectedGroceryWeight?.additionalPrice || 0;
  } else if (categoryGroup === 'home') {
    categoryUpgradesPrice = (selectedHomeDim?.additionalPrice || 0) + (selectedHomeAssembly === 'pre-assembled' ? 1000 : 0);
  } else if (categoryGroup === 'mobile') {
    categoryUpgradesPrice = (selectedMobileStorage?.additionalPrice || 0) + (selectedMobilePta?.additionalPrice || 0);
  } else {
    categoryUpgradesPrice = selectedGeneralVariant?.additionalPrice || 0;
  }

  const volumeDiscountRate = getVolumeDiscountRate(quantity);
  const baseUnitPrice = Math.round(laptopPrice * (1 - volumeDiscountRate));
  const upgradesPrice = categoryUpgradesPrice;
  const effectiveUnitPrice = Math.max(0, baseUnitPrice + upgradesPrice);
  const effectiveTotalPrice = effectiveUnitPrice * quantity;

  const discountPercent = laptopMarketPrice > laptopPrice 
    ? Math.round(((laptopMarketPrice - laptopPrice) / laptopMarketPrice) * 100) 
    : 0;

  const whatsappMsg = `Assalam-o-Alaikum Zentor Marketplace, I want to purchase: ${laptop.name} (SKU: ${laptop.sku || laptop.id}). Price: PKR ${laptopPrice.toLocaleString()}. Please confirm delivery to my city.`;
  const whatsappUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace('+', '')}?text=${encodeURIComponent(whatsappMsg)}`;

  const relatedProducts = allLaptops
    .filter(l => l && l.id !== laptop.id && (l.brand === laptop.brand || l.category === laptop.category))
    .slice(0, 4);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format description into paragraphs and bullet lists
  const defaultDescription = `The ${laptop.name} is engineered to deliver exceptional performance, reliability, and value. Selected and quality-tested by ${laptop.storeName || 'Zentor Official Store'}, this device is in ${laptop.condition || 'Fresh Imported'} condition and backed by our genuine ${laptop.warranty || '1 Month Checking Warranty'}.\n\nFeatures premium build quality, outstanding battery life, and complete checking period assurance for your peace of mind.`;
  const fullDescription = laptop.description && laptop.description.trim() ? laptop.description : defaultDescription;
  const descriptionParagraphs = fullDescription.split('\n').filter(p => p.trim().length > 0);

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-5 py-3.5 pb-16 space-y-6">
      
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <button
          onClick={() => setActiveTab('shop')}
          className="flex items-center gap-1.5 font-bold hover:text-amber-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </button>

        <div className="flex items-center gap-1 flex-wrap text-xs">
          <button onClick={() => setActiveTab('home')} className="hover:underline text-slate-500">Home</button>
          <span>/</span>
          <button onClick={() => setActiveTab('shop')} className="hover:underline text-slate-600 dark:text-slate-400">{laptop.department || laptop.category}</button>
          {laptop.subCategory && (
            <>
              <span>/</span>
              <span className="text-amber-600 dark:text-amber-400 font-bold">{laptop.subCategory}</span>
            </>
          )}
          <span>/</span>
          <span className="truncate max-w-[160px] sm:max-w-[220px] font-medium text-slate-800 dark:text-slate-200">{laptop.name}</span>
        </div>
      </div>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column: Gallery (6 cols) */}
        <div className="lg:col-span-6 space-y-2.5 lg:sticky lg:top-20">
          <div className="relative h-[260px] sm:h-[330px] bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center p-3 sm:p-4 shadow-inner">
            <img
              src={selectedImage}
              alt={laptop.name}
              className="max-h-full max-w-full object-contain transition-all duration-300 hover:scale-105"
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {laptop.badge && (
                <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-lg uppercase tracking-wider shadow-sm">
                  {laptop.badge}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                  SAVE {discountPercent}%
                </span>
              )}
            </div>

            {/* Wishlist & Share action */}
            <div className="absolute top-3 right-3 flex gap-1.5">
              {onToggleWishlist && (
                <button
                  onClick={() => onToggleWishlist(laptop)}
                  className={`p-2 rounded-xl shadow-sm backdrop-blur-md transition-all cursor-pointer ${
                    isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-red-500'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              )}

              {onToggleCompare && (
                <button
                  onClick={() => onToggleCompare(laptop)}
                  className={`p-2 rounded-xl shadow-sm backdrop-blur-md transition-all cursor-pointer ${
                    isCompared ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-amber-500'
                  }`}
                  title="Compare Product"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={handleShare}
                className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 shadow-sm text-slate-700 dark:text-slate-200 hover:text-amber-500 cursor-pointer transition-colors"
                title="Share link"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {copied && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[11px] px-3 py-1 rounded-lg font-bold">
                Link Copied!
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border-2 shrink-0 bg-slate-50 dark:bg-slate-900 transition-all cursor-pointer ${
                    selectedImage === img
                      ? 'border-amber-500 shadow-sm scale-105'
                      : 'border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Specs, Price, Actions (6 cols) */}
        <div className="lg:col-span-6 space-y-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider text-[11px]">{laptop.brand || 'Original Brand'}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="font-semibold text-slate-600 dark:text-slate-300 text-[11px]">{laptop.category}</span>
                {laptop.subCategory && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">›</span>
                    <span className="font-bold text-amber-600 dark:text-amber-500 text-[11px] bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-200/50 dark:border-amber-800/50">{laptop.subCategory}</span>
                  </>
                )}
              </div>
              <span className="font-mono text-[10px]">SKU: {laptop.sku || laptop.id}</span>
            </div>

            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5 leading-snug">
              {laptop.name}
            </h1>

            {/* Rating & Condition */}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap text-xs">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                <span className="font-bold text-slate-900 dark:text-white">{laptop.rating || '4.9'}</span>
              </div>
              <span className="text-slate-400 text-[11px]">({laptop.reviewCount || 24} reviews)</span>
              
              {onOpenReviewModal && (
                <button
                  onClick={() => onOpenReviewModal(laptop)}
                  className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline font-bold cursor-pointer"
                >
                  Write a Review
                </button>
              )}

              <span className="ml-auto bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full">
                {laptop.condition || 'Brand New'}
              </span>
            </div>

            {/* Price Box with Dynamic Recalculation */}
            <div className="mt-2.5 p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {volumeDiscountRate > 0 ? `Tier Price (${Math.round(volumeDiscountRate * 100)}% Volume Discount)` : 'Special Zentor Price'}
                </span>
                <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  PKR {effectiveUnitPrice.toLocaleString()}
                  <span className="text-xs font-normal text-slate-400 ml-1">/ unit</span>
                </div>
                {upgradesPrice > 0 && (
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 block mt-0.5">
                    Includes +PKR {upgradesPrice.toLocaleString()} upgrades
                  </span>
                )}
              </div>

              <div className="text-right">
                {laptopMarketPrice > effectiveUnitPrice && (
                  <div className="text-xs text-slate-400 line-through">
                    PKR {laptopMarketPrice.toLocaleString()}
                  </div>
                )}
                {volumeDiscountRate > 0 ? (
                  <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                    Bulk Tier Active
                  </span>
                ) : laptopMarketPrice > laptopPrice && (
                  <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                    Save PKR {(laptopMarketPrice - effectiveUnitPrice).toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Category-Specific Health & Quality Certification Card */}
            <div className="mt-3 p-3 sm:p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-md space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`${qcCard.badgeColorClass || 'bg-amber-400 text-slate-950'} text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider`}>
                    {qcCard.badge}
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">{qcCard.qcTitle}</span>
                </div>
                {qcCard.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      if (qcCard.actionIconType === 'video') {
                        setIsVideoDemoModalOpen(true);
                      } else {
                        setActiveInfoTab('warranty');
                      }
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    {qcCard.actionIconType === 'video' ? <Video className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>{qcCard.actionLabel}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800 text-[10px]">
                {qcCard.metrics.map((pt, idx) => (
                  <div key={idx} className="bg-slate-800/50 p-1.5 rounded-lg">
                    <span className="text-slate-400 text-[9px] block truncate">{pt.label}</span>
                    <span className={`font-black ${pt.highlightColor || 'text-slate-200'} block truncate`}>{pt.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* DYNAMIC CATALOG LISTING CONFIGURATOR ACCORDING TO PRODUCT & STORE CATEGORY */}
            <div className="mt-3 p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  <Sliders className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {hasCustomVariations && 'Product Options & Variations'}
                    {!hasCustomVariations && configuratorOptions.type === 'fashion' && 'Size, Color & Fit Selection'}
                    {!hasCustomVariations && configuratorOptions.type === 'beauty' && 'Volume & Formulation Selection'}
                    {!hasCustomVariations && configuratorOptions.type === 'grocery' && 'Packaging & Quantity Options'}
                    {!hasCustomVariations && configuratorOptions.type === 'home' && 'Dimensions & Finish Configurator'}
                    {!hasCustomVariations && configuratorOptions.type === 'mobile' && 'Storage & PTA Status Configurator'}
                    {!hasCustomVariations && configuratorOptions.type === 'laptop' && (configuratorOptions.ramUpgrades.length > 0 || configuratorOptions.storageUpgrades.length > 0) && 'Hardware Upgrade Configurator'}
                    {!hasCustomVariations && (configuratorOptions.type === 'general' || (configuratorOptions.type === 'laptop' && configuratorOptions.ramUpgrades.length === 0 && configuratorOptions.storageUpgrades.length === 0)) && 'Product Options & Bundle Selection'}
                  </span>
                </div>
                <span className="text-[9px] font-bold text-slate-400">
                  {configuratorOptions.type === 'laptop' && (configuratorOptions.ramUpgrades.length > 0 || configuratorOptions.storageUpgrades.length > 0) ? 'Tested by Zentor Lab' : 'Store Verified'}
                </span>
              </div>

              {/* 0. DYNAMIC CUSTOM PRODUCT VARIATIONS (FOR ALL PRODUCTS) */}
              {hasCustomVariations && laptop.variations && (
                <div className="space-y-3">
                  {laptop.variations.map(variation => {
                    const rawOpts: string[] = Array.isArray(variation.options) 
                      ? variation.options 
                      : Object.values(variation.options || {});
                    const activeOpt = selectedVariations[variation.name] || rawOpts[0];
                    return (
                      <div key={variation.id || variation.name}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {variation.name}:
                          </span>
                          <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold">
                            {activeOpt}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rawOpts.map(optVal => {
                            const isSelected = activeOpt === optVal;
                            return (
                              <button
                                key={optVal}
                                type="button"
                                onClick={() => setSelectedVariations(prev => ({ ...prev, [variation.name]: optVal }))}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-xs font-black'
                                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:border-slate-300'
                                }`}
                              >
                                {optVal}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 1. FASHION CATEGORY CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'fashion' && (
                <div className="space-y-3">
                  {/* Size options */}
                  {configuratorOptions.sizes.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                          <Ruler className="w-3 h-3 text-amber-500" /> Size / Fit:
                        </span>
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold">Standard Pakistan Sizing</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {configuratorOptions.sizes.map(sizeOpt => {
                          const isSelected = selectedFashionSize?.id === sizeOpt.id || (!selectedFashionSize && sizeOpt.id === configuratorOptions.sizes[0].id);
                          return (
                            <button
                              key={sizeOpt.id}
                              type="button"
                              onClick={() => setSelectedFashionSize(sizeOpt)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-500 text-slate-950 font-black shadow-xs'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <span>{sizeOpt.label}</span>
                              {sizeOpt.additionalPrice > 0 && (
                                <span className="ml-1 text-[9px] opacity-80">(+PKR {sizeOpt.additionalPrice})</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Color swatches */}
                  {configuratorOptions.colors.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        Color / Shade: <span className="text-amber-600 dark:text-amber-400 font-black">{selectedColorName || configuratorOptions.colors[0]?.name}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {configuratorOptions.colors.map(colorOpt => {
                          const isSelected = (selectedColorName || configuratorOptions.colors[0]?.name) === colorOpt.name;
                          return (
                            <button
                              key={colorOpt.name}
                              type="button"
                              onClick={() => setSelectedColorName(colorOpt.name)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/20'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                                style={{ backgroundColor: colorOpt.hex }}
                              />
                              <span className="text-[10px]">{colorOpt.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Fit Types */}
                  {configuratorOptions.fitOptions && configuratorOptions.fitOptions.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        Tailored Cut:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 text-xs">
                        {configuratorOptions.fitOptions.map(fitOpt => (
                          <button
                            key={fitOpt.id}
                            type="button"
                            onClick={() => setSelectedFashionFit(fitOpt.label)}
                            className={`p-1.5 rounded-lg text-center font-bold text-[10px] transition-all border cursor-pointer ${
                              selectedFashionFit === fitOpt.label
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            {fitOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. BEAUTY & PERFUME CATEGORY CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'beauty' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1.5">
                      <Droplets className="w-3 h-3 text-amber-500" /> Bottle Volume / Formulation:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
                      {configuratorOptions.volumes.map(volOpt => {
                        const isSelected = selectedBeautyVolume?.id === volOpt.id || (!selectedBeautyVolume && volOpt.id === configuratorOptions.volumes[0].id);
                        return (
                          <button
                            key={volOpt.id}
                            type="button"
                            onClick={() => setSelectedBeautyVolume(volOpt)}
                            className={`p-2 rounded-lg text-center font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{volOpt.label}</div>
                            {volOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {volOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {configuratorOptions.shades.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        Tone / Scent Profile:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {configuratorOptions.shades.map(shade => (
                          <span
                            key={shade.name}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                          >
                            <span className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: shade.hex }} />
                            {shade.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. GROCERY & PANTRY CATEGORY CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'grocery' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1.5">
                      <Scale className="w-3 h-3 text-amber-500" /> Pack Size / Net Weight:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
                      {configuratorOptions.packWeights.map(pOpt => {
                        const isSelected = selectedGroceryWeight?.id === pOpt.id || (!selectedGroceryWeight && pOpt.id === configuratorOptions.packWeights[0].id);
                        return (
                          <button
                            key={pOpt.id}
                            type="button"
                            onClick={() => setSelectedGroceryWeight(pOpt)}
                            className={`p-2 rounded-lg text-center font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{pOpt.label}</div>
                            {pOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {pOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                      Packaging Enclosure:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {configuratorOptions.packagingTypes.map(pkg => (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedGroceryPackaging(pkg.label)}
                          className={`p-1.5 rounded-lg text-center font-bold text-[10px] transition-all border cursor-pointer ${
                            selectedGroceryPackaging === pkg.label
                              ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                              : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                          }`}
                        >
                          {pkg.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. HOME & LIVING CATEGORY CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'home' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1.5">
                      <Ruler className="w-3 h-3 text-amber-500" /> Dimension / Form Factor:
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {configuratorOptions.dimensions.map(dimOpt => {
                        const isSelected = selectedHomeDim?.id === dimOpt.id || (!selectedHomeDim && dimOpt.id === configuratorOptions.dimensions[0].id);
                        return (
                          <button
                            key={dimOpt.id}
                            type="button"
                            onClick={() => setSelectedHomeDim(dimOpt)}
                            className={`p-2 rounded-lg text-center font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{dimOpt.label}</div>
                            {dimOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {dimOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {configuratorOptions.finishes.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        Material Finish: <span className="text-amber-600 dark:text-amber-400 font-black">{selectedColorName || configuratorOptions.finishes[0]?.name}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {configuratorOptions.finishes.map(finOpt => {
                          const isSelected = (selectedColorName || configuratorOptions.finishes[0]?.name) === finOpt.name;
                          return (
                            <button
                              key={finOpt.name}
                              type="button"
                              onClick={() => setSelectedColorName(finOpt.name)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/20'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                                style={{ backgroundColor: finOpt.hex }}
                              />
                              <span className="text-[10px]">{finOpt.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                      Assembly & Setup:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedHomeAssembly('diy')}
                        className={`p-1.5 rounded-lg text-center font-bold text-[10px] transition-all border cursor-pointer ${
                          selectedHomeAssembly === 'diy'
                            ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                        }`}
                      >
                        DIY Flat-Pack (Free)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedHomeAssembly('pre-assembled')}
                        className={`p-1.5 rounded-lg text-center font-bold text-[10px] transition-all border cursor-pointer ${
                          selectedHomeAssembly === 'pre-assembled'
                            ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                        }`}
                      >
                        Pre-Assembled White-Glove (+1,000)
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. MOBILE & SMARTPHONES CATEGORY CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'mobile' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                      Storage Capacity:
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {configuratorOptions.storages.map(stOpt => {
                        const isSelected = selectedMobileStorage?.id === stOpt.id || (!selectedMobileStorage && stOpt.id === configuratorOptions.storages[0].id);
                        return (
                          <button
                            key={stOpt.id}
                            type="button"
                            onClick={() => setSelectedMobileStorage(stOpt)}
                            className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{stOpt.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                      PTA Official Telecomm Status:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {configuratorOptions.ptaOptions.map(ptaOpt => {
                        const isSelected = selectedMobilePta?.id === ptaOpt.id || (!selectedMobilePta && ptaOpt.id === configuratorOptions.ptaOptions[0].id);
                        return (
                          <button
                            key={ptaOpt.id}
                            type="button"
                            onClick={() => setSelectedMobilePta(ptaOpt)}
                            className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{ptaOpt.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {configuratorOptions.colors.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        Color / Finish: <span className="text-amber-600 dark:text-amber-400 font-black">{selectedColorName || configuratorOptions.colors[0]?.name}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {configuratorOptions.colors.map(colorOpt => {
                          const isSelected = (selectedColorName || configuratorOptions.colors[0]?.name) === colorOpt.name;
                          return (
                            <button
                              key={colorOpt.name}
                              type="button"
                              onClick={() => setSelectedColorName(colorOpt.name)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/20'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                                style={{ backgroundColor: colorOpt.hex }}
                              />
                              <span className="text-[10px]">{colorOpt.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 6. LAPTOP & TECH WORKSTATION CONFIGURATOR */}
              {!hasCustomVariations && configuratorOptions.type === 'laptop' && (configuratorOptions.ramUpgrades.length > 0 || configuratorOptions.storageUpgrades.length > 0) && (
                <div className="space-y-2.5">
                  {/* RAM Upgrade options - ONLY rendered if RAM is configured on product */}
                  {configuratorOptions.ramUpgrades.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        RAM Memory:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 text-xs">
                        {configuratorOptions.ramUpgrades.map(ramOpt => (
                          <button
                            key={ramOpt.id}
                            type="button"
                            onClick={() => setSelectedRam({ id: ramOpt.id, label: ramOpt.label, price: ramOpt.additionalPrice })}
                            className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                              selectedRam.id === ramOpt.id
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{ramOpt.label}</div>
                            {ramOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {ramOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SSD Storage options - ONLY rendered if Storage is configured on product */}
                  {configuratorOptions.storageUpgrades.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        Internal Storage:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 text-xs">
                        {configuratorOptions.storageUpgrades.map(ssdOpt => (
                          <button
                            key={ssdOpt.id}
                            type="button"
                            onClick={() => setSelectedStorage({ id: ssdOpt.id, label: ssdOpt.label, price: ssdOpt.additionalPrice })}
                            className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                              selectedStorage.id === ssdOpt.id
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{ssdOpt.label}</div>
                            {ssdOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {ssdOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Warranty Care option */}
                  {configuratorOptions.warrantyOptions.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        Warranty & Protection:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                        {configuratorOptions.warrantyOptions.map(warOpt => (
                          <button
                            key={warOpt.id}
                            type="button"
                            onClick={() => setSelectedWarranty({ id: warOpt.id, label: warOpt.label, price: warOpt.additionalPrice })}
                            className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                              selectedWarranty.id === warOpt.id
                                ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            <div className="text-[10px] truncate">{warOpt.label}</div>
                            {warOpt.additionalPrice > 0 && (
                              <div className="text-[9px] text-amber-500 mt-0.5">+PKR {warOpt.additionalPrice.toLocaleString()}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 7. GENERAL / MULTI-PURPOSE PRODUCT CONFIGURATOR (FOR ANY PRODUCT CATEGORY WITHOUT LAPTOP HARDWARE) */}
              {!hasCustomVariations && (configuratorOptions.type === 'general' || (configuratorOptions.type === 'laptop' && configuratorOptions.ramUpgrades.length === 0 && configuratorOptions.storageUpgrades.length === 0)) && (
                <div className="space-y-2.5">
                  {configuratorOptions.variants.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1">
                        Package Edition / Bundle:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 text-xs">
                        {configuratorOptions.variants.map(varOpt => {
                          const isSelected = selectedGeneralVariant?.id === varOpt.id || (!selectedGeneralVariant && varOpt.id === configuratorOptions.variants[0].id);
                          return (
                            <button
                              key={varOpt.id}
                              type="button"
                              onClick={() => setSelectedGeneralVariant(varOpt)}
                              className={`p-1.5 rounded-lg text-left font-bold transition-all border cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <div className="text-[10px] truncate">{varOpt.label}</div>
                              {varOpt.additionalPrice > 0 && (
                                <div className="text-[9px] text-amber-500 mt-0.5">+PKR {varOpt.additionalPrice.toLocaleString()}</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {configuratorOptions.colors && configuratorOptions.colors.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        Color / Finish: <span className="text-amber-600 dark:text-amber-400 font-black">{selectedColorName || configuratorOptions.colors[0]?.name}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {configuratorOptions.colors.map(colorOpt => {
                          const isSelected = (selectedColorName || configuratorOptions.colors[0]?.name) === colorOpt.name;
                          return (
                            <button
                              key={colorOpt.name}
                              type="button"
                              onClick={() => setSelectedColorName(colorOpt.name)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/20'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 bg-white dark:bg-slate-800'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                                style={{ backgroundColor: colorOpt.hex }}
                              />
                              <span className="text-[10px]">{colorOpt.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tiered Volume Pricing Matrix */}
            <div className="mt-3 p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  <Tag className="w-3 h-3 text-amber-500" />
                  <span>Wholesale & Bulk Tiers</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Save up to 15%</span>
              </div>

              <div className="grid grid-cols-4 gap-1 text-center text-xs">
                {[
                  { range: '1–2 pcs', min: 1, discount: 'Standard', rate: 0 },
                  { range: '3–9 pcs', min: 3, discount: '5% OFF', rate: 0.05 },
                  { range: '10–24 pcs', min: 10, discount: '10% OFF', rate: 0.10 },
                  { range: '25+ pcs', min: 25, discount: '15% OFF', rate: 0.15 }
                ].map(tier => {
                  const tierUnitPrice = Math.round(laptopPrice * (1 - tier.rate)) + upgradesPrice;
                  const isActive = (tier.min === 25 && quantity >= 25) ||
                                   (tier.min === 10 && quantity >= 10 && quantity < 25) ||
                                   (tier.min === 3 && quantity >= 3 && quantity < 10) ||
                                   (tier.min === 1 && quantity < 3);

                  return (
                    <button
                      key={tier.range}
                      type="button"
                      onClick={() => setQuantity(tier.min)}
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? 'border-amber-500 bg-amber-500/10 font-black text-amber-600 dark:text-amber-400'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-[9px] text-slate-400">{tier.range}</div>
                      <div className="text-[10px] font-black mt-0.5">PKR {Math.round(tierUnitPrice / 1000)}k</div>
                      <div className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{tier.discount}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B2B Tools & Procurement Action Bar */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => setIsRfqModalOpen(true)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 transition-all flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10px] font-black">Request RFQ</span>
                <span className="text-[8px] text-slate-400">Bulk Quotation</span>
              </button>

              <button
                type="button"
                onClick={() => setIsTradeInModalOpen(true)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 transition-all flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px] font-black">Trade-In Old</span>
                <span className="text-[8px] text-slate-400">Valuation & Save</span>
              </button>

              <button
                type="button"
                onClick={() => setIsVideoDemoModalOpen(true)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 transition-all flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer"
              >
                <Video className="w-3.5 h-3.5 text-sky-500" />
                <span className="text-[10px] font-black">Live Video QC</span>
                <span className="text-[8px] text-slate-400">WhatsApp Clip</span>
              </button>

              <button
                type="button"
                onClick={() => setIsProformaModalOpen(true)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 transition-all flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-purple-500" />
                <span className="text-[10px] font-black">Proforma Bill</span>
                <span className="text-[8px] text-slate-400">Print / PDF</span>
              </button>
            </div>

            {/* Product General Description Brief Callout */}
            <div className="mt-3 p-3 rounded-xl bg-amber-500/5 dark:bg-slate-900/80 border border-amber-500/20 text-xs space-y-1">
              <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-white text-xs">
                <FileText className="w-3 h-3 text-amber-500" />
                <span>Product General Description</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed text-[11px]">
                {fullDescription}
              </p>
            </div>

            {/* Dynamic Category Technical Highlights Grid */}
            <div className="mt-3 space-y-1.5">
              <h3 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Technical Highlights
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                {technicalHighlights.map((hl, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[9px] font-bold text-slate-400 block truncate">{hl.label}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate block mt-0.5 text-[11px]">{hl.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock status */}
            <div className="mt-2.5 flex items-center gap-2 text-xs font-bold">
              {laptop.stock > 0 ? (
                <span className="text-emerald-600 flex items-center gap-1.5 text-[11px]">
                  <Check className="w-3.5 h-3.5" /> In Stock ({laptop.stock} units available for instant dispatch)
                </span>
              ) : (
                <span className="text-red-500 text-[11px]">Currently Sold Out</span>
              )}
            </div>
          </div>

          {/* Quantity & CTAs */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 shrink-0">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2.5 sm:px-3 py-2 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-l-xl transition-colors cursor-pointer text-xs"
                >
                  -
                </button>
                <span className="px-2.5 sm:px-3 font-black text-xs text-slate-900 dark:text-white min-w-5 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(laptop.stock || 10, quantity + 1))}
                  className="px-2.5 sm:px-3 py-2 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-r-xl transition-colors cursor-pointer text-xs"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => {
                  const selectedOptionsSummary = hasCustomVariations
                    ? Object.entries(selectedVariations).map(([k, v]) => `${k}: ${v}`).join(', ')
                    : undefined;

                  const customizedLaptop: Product = {
                    ...laptop,
                    price: effectiveUnitPrice,
                    selectedColor: selectedColorName || selectedVariations['Color'] || selectedVariations['color'] || undefined,
                    selectedSize: selectedFashionSize?.label || selectedVariations['Size'] || selectedVariations['size'] || undefined,
                    selectedVariant: selectedOptionsSummary || selectedBeautyVolume?.label || selectedGeneralVariant?.label || selectedGroceryWeight?.label || selectedHomeDim?.label || undefined,
                    selectedUpgrades: {
                      ram: (configuratorOptions.type === 'laptop' && selectedRam.price > 0) ? { id: 'ram', label: selectedRam.label, additionalPrice: selectedRam.price } : undefined,
                      storage: (configuratorOptions.type === 'laptop' && selectedStorage.price > 0) ? { id: 'ssd', label: selectedStorage.label, additionalPrice: selectedStorage.price } : undefined,
                      warranty: (configuratorOptions.type === 'laptop' && selectedWarranty.price > 0) ? { id: 'war', label: selectedWarranty.label, additionalPrice: selectedWarranty.price } : undefined,
                      size: selectedFashionSize?.label || selectedVariations['Size'] || selectedVariations['size'],
                      color: selectedColorName || selectedVariations['Color'] || selectedVariations['color'] || undefined,
                      variant: selectedGeneralVariant ? { id: selectedGeneralVariant.id, label: selectedGeneralVariant.label, additionalPrice: selectedGeneralVariant.additionalPrice } : undefined,
                      pack: selectedGroceryWeight ? { id: selectedGroceryWeight.id, label: selectedGroceryWeight.label, additionalPrice: selectedGroceryWeight.additionalPrice } : undefined,
                      pta: selectedMobilePta ? { id: selectedMobilePta.id, label: selectedMobilePta.label, additionalPrice: selectedMobilePta.additionalPrice } : undefined,
                      customVariations: hasCustomVariations ? selectedVariations : undefined
                    }
                  } as any;
                  onAddToCart(customizedLaptop, quantity);
                }}
                disabled={laptop.stock <= 0}
                className="flex-1 bg-slate-950 hover:bg-slate-900 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold text-xs sm:text-sm py-2.5 sm:py-3 px-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer min-w-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Add to Cart (PKR {effectiveTotalPrice.toLocaleString()})</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const selectedOptionsSummary = hasCustomVariations
                    ? Object.entries(selectedVariations).map(([k, v]) => `${k}: ${v}`).join(', ')
                    : undefined;

                  const customizedLaptop: Product = {
                    ...laptop,
                    price: effectiveUnitPrice,
                    selectedColor: selectedColorName || selectedVariations['Color'] || selectedVariations['color'] || undefined,
                    selectedSize: selectedFashionSize?.label || selectedVariations['Size'] || selectedVariations['size'] || undefined,
                    selectedVariant: selectedOptionsSummary || selectedBeautyVolume?.label || selectedGeneralVariant?.label || selectedGroceryWeight?.label || selectedHomeDim?.label || undefined,
                    selectedUpgrades: {
                      ram: (configuratorOptions.type === 'laptop' && selectedRam.price > 0) ? { id: 'ram', label: selectedRam.label, additionalPrice: selectedRam.price } : undefined,
                      storage: (configuratorOptions.type === 'laptop' && selectedStorage.price > 0) ? { id: 'ssd', label: selectedStorage.label, additionalPrice: selectedStorage.price } : undefined,
                      warranty: (configuratorOptions.type === 'laptop' && selectedWarranty.price > 0) ? { id: 'war', label: selectedWarranty.label, additionalPrice: selectedWarranty.price } : undefined,
                      size: selectedFashionSize?.label || selectedVariations['Size'] || selectedVariations['size'],
                      color: selectedColorName || selectedVariations['Color'] || selectedVariations['color'] || undefined,
                      variant: selectedGeneralVariant ? { id: selectedGeneralVariant.id, label: selectedGeneralVariant.label, additionalPrice: selectedGeneralVariant.additionalPrice } : undefined,
                      pack: selectedGroceryWeight ? { id: selectedGroceryWeight.id, label: selectedGroceryWeight.label, additionalPrice: selectedGroceryWeight.additionalPrice } : undefined,
                      pta: selectedMobilePta ? { id: selectedMobilePta.id, label: selectedMobilePta.label, additionalPrice: selectedMobilePta.additionalPrice } : undefined,
                      customVariations: hasCustomVariations ? selectedVariations : undefined
                    }
                  } as any;
                  onBuyNow(customizedLaptop);
                }}
                disabled={laptop.stock <= 0}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>Instant Checkout</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Order</span>
              </a>
            </div>

            {/* Delivery & Protection Badges */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>100% Genuine Certified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>TCS / Leopard Insured Delivery</span>
              </div>
            </div>

            {/* Seller Merchant Information */}
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                  Sold & Fulfilled by
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    {laptop.storeName || 'Zentor Official Store'}
                  </span>
                  <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase px-1.5 py-0.2 rounded border border-amber-500/20">
                    Verified
                  </span>
                </div>
              </div>

              {laptop.storeSlug && onVisitStore && (
                <button
                  type="button"
                  onClick={() => onVisitStore(laptop.storeSlug!)}
                  className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Visit Store
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE PRODUCT GENERAL DESCRIPTION & DETAILED SPECIFICATIONS SECTION */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
        
        {/* Navigation Tabs Header */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
          <button
            onClick={() => setActiveInfoTab('description')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeInfoTab === 'description'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Product General Description</span>
          </button>

          <button
            onClick={() => setActiveInfoTab('specs')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeInfoTab === 'specs'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Full Product Specifications</span>
          </button>

          <button
            onClick={() => setActiveInfoTab('includes')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeInfoTab === 'includes'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>What's In The Box ({packageIncludes.length})</span>
          </button>

          <button
            onClick={() => setActiveInfoTab('warranty')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeInfoTab === 'warranty'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Checking Warranty & Protection</span>
          </button>
        </div>

        {/* TAB 1: PRODUCT GENERAL DESCRIPTION */}
        {activeInfoTab === 'description' && (
          <div className="space-y-6 text-slate-700 dark:text-slate-300">
            <div>
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider block">Overview & Details</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                {laptop.name} — Product Overview
              </h2>
            </div>

            {/* Description Text */}
            <div className="space-y-4 text-sm leading-relaxed max-w-4xl bg-slate-50 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
              {descriptionParagraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-slate-700 dark:text-slate-300">
                  {para}
                </p>
              ))}
            </div>

            {/* Key Features & Value Props */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-slate-800/60 border border-amber-500/20 space-y-1.5">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-xs">
                  <CheckCircle2 className="w-4 h-4 text-amber-500" />
                  <span>Quality Verified & Inspected</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Every product undergoes strict hardware diagnostics including screen, battery, ports, and keyboard testing before dispatch.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-slate-800/60 border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>{laptop.warranty || 'Checking Warranty Included'}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complete peace of mind with our checking warranty covering all essential hardware components.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-blue-500/5 dark:bg-slate-800/60 border border-blue-500/20 space-y-1.5">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-xs">
                  <Truck className="w-4 h-4 text-blue-500" />
                  <span>Insured Nationwide Delivery</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Secure double-boxed protective shipping to all 150+ cities in Pakistan with active tracking and verification.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FULL PRODUCT SPECIFICATIONS TABLE */}
        {activeInfoTab === 'specs' && (
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider block">Technical Breakdown</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Complete Specifications for {laptop.name}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                <span className="font-bold text-slate-500">Product Title / Model</span>
                <span className="sm:col-span-2 font-black text-slate-900 dark:text-white">{laptop.name}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                <span className="font-bold text-slate-500">Brand</span>
                <span className="sm:col-span-2 font-black text-slate-900 dark:text-white">{laptop.brand}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                <span className="font-bold text-slate-500">Category & Department</span>
                <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.category} {laptop.subCategory ? `› ${laptop.subCategory}` : ''}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                <span className="font-bold text-slate-500">Condition</span>
                <span className="sm:col-span-2 font-black text-emerald-600 dark:text-emerald-400">{laptop.condition || 'Brand New'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                <span className="font-bold text-slate-500">Warranty Coverage</span>
                <span className="sm:col-span-2 font-black text-amber-600 dark:text-amber-400">{laptop.warranty || '1 Month Checking Warranty'}</span>
              </div>

              {laptop.processor && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Processor / Chipset</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.processor}</span>
                </div>
              )}

              {laptop.ram && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">System Memory (RAM)</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.ram} {laptop.ramType || ''}</span>
                </div>
              )}

              {laptop.storage && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Internal Storage</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.storage} {laptop.storageType || ''}</span>
                </div>
              )}

              {laptop.displaySize && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">Display Screen & Resolution</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.displaySize} {laptop.resolution ? `(${laptop.resolution})` : ''}</span>
                </div>
              )}

              {laptop.graphics && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Graphics GPU</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.graphics}</span>
                </div>
              )}

              {laptop.batteryHealth && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">Battery Health & Backup</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.batteryHealth} {laptop.batteryBackup ? `(${laptop.batteryBackup})` : ''}</span>
                </div>
              )}

              {laptop.ports && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Ports & Connectivity</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.ports}</span>
                </div>
              )}

              {laptop.color && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">Color / Finish</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.color}</span>
                </div>
              )}

              {laptop.weight && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Weight & Dimensions</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{laptop.weight}</span>
                </div>
              )}

              {(laptop as any).material && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">Material & Fabric</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{(laptop as any).material}</span>
                </div>
              )}

              {(laptop as any).volumeOrPack && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Volume / Net Qty</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{(laptop as any).volumeOrPack}</span>
                </div>
              )}

              {(laptop as any).shelfLife && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <span className="font-bold text-slate-500">Shelf Life & Expiry</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{(laptop as any).shelfLife}</span>
                </div>
              )}

              {(laptop as any).origin && (
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="font-bold text-slate-500">Origin / Sourced From</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{(laptop as any).origin}</span>
                </div>
              )}

              {/* Store & Product Custom Attributes */}
              {laptop.customSpecs && laptop.customSpecs.length > 0 && laptop.customSpecs.map((spec, sIdx) => (
                <div key={sIdx} className={`grid grid-cols-1 sm:grid-cols-3 p-3 ${sIdx % 2 === 0 ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                  <span className="font-bold text-slate-500">{spec.key}</span>
                  <span className="sm:col-span-2 font-medium text-slate-800 dark:text-slate-200">{spec.value}</span>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50 dark:bg-slate-800/50">
                <span className="font-bold text-slate-500">SKU / Product Identifier</span>
                <span className="sm:col-span-2 font-mono text-slate-800 dark:text-slate-200">{laptop.sku || laptop.id}</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WHAT'S IN THE BOX */}
        {activeInfoTab === 'includes' && (
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider block">Package Contents</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                What's Included in the Box
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Every item is safely packed in customized protective cushioning before shipment.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {packageIncludes.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CHECKING WARRANTY & PROTECTION */}
        {activeInfoTab === 'warranty' && (
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider block">Buyer Protection</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Zentor Checking Warranty & Return Policy
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Checking Warranty Period ({laptop.warranty || '1 Month'})</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  You have full warranty coverage upon receiving your order. If any hardware defect or motherboard issue is found during the checking period, it will be repaired or replaced promptly.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
                  <Truck className="w-4 h-4 text-amber-500" />
                  <span>Parcel Inspection Upon Delivery</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  We use verified TCS and Leopard insured courier services. Customers are encouraged to inspect outer seal and contents upon receiving the parcel.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
                  <RotateCcw className="w-4 h-4 text-blue-500" />
                  <span>7-Day Return Policy</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Unused items in original packaging with unbroken seals can be returned or exchanged within 7 days of delivery.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
                  <PhoneCall className="w-4 h-4 text-purple-500" />
                  <span>Direct WhatsApp Assistance</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Our customer service team is available 7 days a week for hardware configuration, driver installations, and warranty claims.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Similar Products in {laptop.category}
            </h2>
            <button
              onClick={() => setActiveTab('shop')}
              className="text-xs font-bold text-amber-600 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                laptop={p}
                onSelectLaptop={onSelectLaptop}
                onAddToCart={(prod) => onAddToCart(prod)}
                storeSettings={storeSettings}
              />
            ))}
          </div>
        </div>
      )}

      {/* B2B / Inspection Modals */}
      <RFQModal
        isOpen={isRfqModalOpen}
        onClose={() => setIsRfqModalOpen(false)}
        product={laptop}
      />

      <TradeInEstimatorModal
        isOpen={isTradeInModalOpen}
        onClose={() => setIsTradeInModalOpen(false)}
        targetProduct={laptop}
      />

      <ProformaInvoiceModal
        isOpen={isProformaModalOpen}
        onClose={() => setIsProformaModalOpen(false)}
        product={{ ...laptop, price: effectiveUnitPrice }}
        quantity={quantity}
        storeSettings={storeSettings}
      />

      <VideoDemoRequestModal
        isOpen={isVideoDemoModalOpen}
        onClose={() => setIsVideoDemoModalOpen(false)}
        product={laptop}
      />
    </div>
  );
};

