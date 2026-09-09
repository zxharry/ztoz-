import { Product } from '../types';

export type ProductCategoryGroup = 
  | 'fashion'
  | 'beauty'
  | 'grocery'
  | 'home'
  | 'mobile'
  | 'laptop'
  | 'electronics_other'
  | 'sports'
  | 'health'
  | 'general';

/**
 * Classifies product and store category into a primary category archetype
 */
export function detectProductCategory(category?: string, subCategory?: string, name?: string): ProductCategoryGroup {
  const cat = (category || '').trim().toLowerCase();
  const sub = (subCategory || '').trim().toLowerCase();
  const n = (name || '').trim().toLowerCase();
  const combined = `${cat} ${sub} ${n}`;

  // 0. Explicit Department Direct Matching
  if (cat.includes('fashion') || cat.includes('cloth') || cat.includes('shoe') || cat.includes('bag') || sub.includes('cloth') || sub.includes('apparel') || sub.includes('footwear')) {
    return 'fashion';
  }
  if (cat.includes('beauty') || cat.includes('personal care') || cat.includes('cosmetic') || cat.includes('perfume') || sub.includes('skincare') || sub.includes('fragrance')) {
    return 'beauty';
  }
  if (cat.includes('grocery') || cat.includes('food') || cat.includes('beverage') || sub.includes('snack') || sub.includes('pantry') || sub.includes('edible')) {
    return 'grocery';
  }
  if (cat.includes('furniture') || cat.includes('home') || cat.includes('living') || cat.includes('kitchen') || cat.includes('dining') || sub.includes('decor')) {
    return 'home';
  }
  if (cat.includes('mobile') || cat.includes('phone') || sub.includes('smartphone') || sub.includes('tablet')) {
    return 'mobile';
  }
  if (cat.includes('laptop') || cat.includes('computer') || sub.includes('laptop') || sub.includes('notebook') || sub.includes('workstation')) {
    return 'laptop';
  }
  if (cat.includes('health') || cat.includes('wellness') || cat.includes('supplement')) {
    return 'health';
  }
  if (cat.includes('sport') || cat.includes('outdoor') || cat.includes('fitness')) {
    return 'sports';
  }
  if (cat.includes('book') || cat.includes('stationery') || cat.includes('toy') || cat.includes('pet') || cat.includes('jewelry') || cat.includes('tool') || cat.includes('auto') || cat.includes('deal') || cat.includes('other')) {
    return 'general';
  }

  // 1. Mobile & Smartphones & Tablets
  if (
    combined.includes('smartphone') ||
    combined.includes('mobile phone') ||
    combined.includes('iphone') ||
    combined.includes('galaxy s') ||
    combined.includes('galaxy z') ||
    combined.includes('redmi') ||
    combined.includes('realme') ||
    combined.includes('infinix') ||
    combined.includes('tecno') ||
    combined.includes('oneplus') ||
    combined.includes('pixel ') ||
    combined.includes('tablet') ||
    combined.includes('ipad')
  ) {
    return 'mobile';
  }

  // 2. Laptops & Computers
  if (
    combined.includes('laptop') ||
    combined.includes('macbook') ||
    combined.includes('thinkpad') ||
    combined.includes('elitebook') ||
    combined.includes('latitude') ||
    combined.includes('probook') ||
    combined.includes('desktop') ||
    combined.includes('workstation') ||
    combined.includes('chromebook')
  ) {
    return 'laptop';
  }

  // 3. Fashion & Clothing & Footwear
  if (
    combined.includes('fashion') ||
    combined.includes('clothing') ||
    combined.includes('shirt') ||
    combined.includes('pant') ||
    combined.includes('trouser') ||
    combined.includes('jeans') ||
    combined.includes('shoe') ||
    combined.includes('sneaker') ||
    combined.includes('boot') ||
    combined.includes('sandals') ||
    combined.includes('apparel') ||
    combined.includes('kurta') ||
    combined.includes('shalwar') ||
    combined.includes('dress') ||
    combined.includes('jacket') ||
    combined.includes('hoodie') ||
    combined.includes('bag') ||
    combined.includes('wallet') ||
    combined.includes('t-shirt')
  ) {
    return 'fashion';
  }

  // 4. Beauty, Cosmetics & Perfumes
  if (
    combined.includes('beauty') ||
    combined.includes('skincare') ||
    combined.includes('serum') ||
    combined.includes('cream') ||
    combined.includes('perfume') ||
    combined.includes('fragrance') ||
    combined.includes('makeup') ||
    combined.includes('lipstick') ||
    combined.includes('haircare') ||
    combined.includes('shampoo') ||
    combined.includes('cosmetic') ||
    combined.includes('lotion') ||
    combined.includes('attar')
  ) {
    return 'beauty';
  }

  // 5. Grocery, Food & Gourmet
  if (
    combined.includes('grocery') ||
    combined.includes('food') ||
    combined.includes('snack') ||
    combined.includes('beverage') ||
    combined.includes('spice') ||
    combined.includes('rice') ||
    combined.includes('tea') ||
    combined.includes('coffee') ||
    combined.includes('oil') ||
    combined.includes('honey') ||
    combined.includes('dry food') ||
    combined.includes('biscuit') ||
    combined.includes('chocolate')
  ) {
    return 'grocery';
  }

  // 6. Home & Living / Furniture / Kitchen
  if (
    combined.includes('home') ||
    combined.includes('furniture') ||
    combined.includes('decor') ||
    combined.includes('kitchen') ||
    combined.includes('dining') ||
    combined.includes('bedding') ||
    combined.includes('sofa') ||
    combined.includes('table') ||
    combined.includes('chair') ||
    combined.includes('storage') ||
    combined.includes('curtain') ||
    combined.includes('rug')
  ) {
    return 'home';
  }

  // 7. Health & Wellness / Supplements
  if (
    combined.includes('health') ||
    combined.includes('wellness') ||
    combined.includes('vitamin') ||
    combined.includes('supplement') ||
    combined.includes('protein')
  ) {
    return 'health';
  }

  // 8. Sports & Outdoors / Fitness
  if (
    combined.includes('sport') ||
    combined.includes('outdoor') ||
    combined.includes('gym') ||
    combined.includes('fitness') ||
    combined.includes('dumbbell') ||
    combined.includes('cricket') ||
    combined.includes('football') ||
    combined.includes('racket')
  ) {
    return 'sports';
  }

  // 9. Other Electronics
  if (
    combined.includes('electronic') ||
    combined.includes('headphone') ||
    combined.includes('earbud') ||
    combined.includes('airpod') ||
    combined.includes('smartwatch') ||
    combined.includes('charger') ||
    combined.includes('cable') ||
    combined.includes('camera') ||
    combined.includes('speaker')
  ) {
    return 'electronics_other';
  }

  return 'general';
}

/**
 * Available color swatches with display color codes
 */
export interface ColorOption {
  name: string;
  hex: string;
  border?: boolean;
}

export const COMMON_COLORS: Record<string, ColorOption> = {
  black: { name: 'Midnight Black', hex: '#0f172a' },
  white: { name: 'Pure White', hex: '#f8fafc', border: true },
  silver: { name: 'Metallic Silver', hex: '#cbd5e1' },
  grey: { name: 'Charcoal Grey', hex: '#475569' },
  gray: { name: 'Space Gray', hex: '#64748b' },
  blue: { name: 'Deep Navy Blue', hex: '#1e3a8a' },
  navy: { name: 'Royal Navy', hex: '#172554' },
  red: { name: 'Crimson Maroon', hex: '#991b1b' },
  maroon: { name: 'Deep Maroon', hex: '#831843' },
  green: { name: 'Olive Army Green', hex: '#166534' },
  olive: { name: 'Forest Olive', hex: '#3f6212' },
  brown: { name: 'Vintage Brown / Tan', hex: '#78350f' },
  beige: { name: 'Classic Beige', hex: '#f5f5dc', border: true },
  gold: { name: 'Champagne Gold', hex: '#ca8a04' },
  rose: { name: 'Rose Gold', hex: '#f43f5e' }
};

export interface OptionConfigItem {
  id: string;
  label: string;
  sublabel?: string;
  additionalPrice: number;
}

/**
 * Returns tailored option selectors according to product and category
 */
export function getProductConfiguratorOptions(product: Product, group: ProductCategoryGroup) {
  const basePrice = Number(product.price) || 0;

  switch (group) {
    case 'fashion': {
      const isShoes = (product.subCategory || product.name || '').toLowerCase().includes('shoe') ||
                      (product.subCategory || product.name || '').toLowerCase().includes('sneaker') ||
                      (product.subCategory || product.name || '').toLowerCase().includes('boot');
      
      const sizes: OptionConfigItem[] = isShoes
        ? [
            { id: 'sz-40', label: 'EU 40 / UK 6.5', additionalPrice: 0 },
            { id: 'sz-41', label: 'EU 41 / UK 7.5', additionalPrice: 0 },
            { id: 'sz-42', label: 'EU 42 / UK 8.5', additionalPrice: 0 },
            { id: 'sz-43', label: 'EU 43 / UK 9.5', additionalPrice: 0 },
            { id: 'sz-44', label: 'EU 44 / UK 10.5', additionalPrice: 0 }
          ]
        : [
            { id: 'sz-s', label: 'S (Small)', sublabel: 'Chest 38"', additionalPrice: 0 },
            { id: 'sz-m', label: 'M (Medium)', sublabel: 'Chest 40"', additionalPrice: 0 },
            { id: 'sz-l', label: 'L (Large)', sublabel: 'Chest 42"', additionalPrice: 0 },
            { id: 'sz-xl', label: 'XL (Extra Large)', sublabel: 'Chest 44"', additionalPrice: 0 },
            { id: 'sz-xxl', label: 'XXL (Double XL)', sublabel: 'Chest 46"', additionalPrice: 350 }
          ];

      const colors: ColorOption[] = [
        COMMON_COLORS.black,
        COMMON_COLORS.navy,
        COMMON_COLORS.grey,
        COMMON_COLORS.maroon,
        COMMON_COLORS.white
      ];

      return {
        type: 'fashion' as const,
        sizeTitle: isShoes ? 'Shoe Size (EU/UK):' : 'Garment Size:',
        sizes,
        colors,
        fitOptions: [
          { id: 'fit-regular', label: 'Regular Fit', desc: 'Standard comfortable cut' },
          { id: 'fit-slim', label: 'Slim Fit', desc: 'Tailored modern silhouette' },
          { id: 'fit-relaxed', label: 'Relaxed / Casual', desc: 'Spacious easy wear' }
        ]
      };
    }

    case 'beauty': {
      const isPerfume = (product.subCategory || product.name || '').toLowerCase().includes('perfume') ||
                        (product.subCategory || product.name || '').toLowerCase().includes('fragrance') ||
                        (product.subCategory || product.name || '').toLowerCase().includes('attar');
      
      const volumes: OptionConfigItem[] = isPerfume
        ? [
            { id: 'vol-30ml', label: '30ml Travel Spray', sublabel: 'Pocket friendly', additionalPrice: -Math.round(basePrice * 0.25) },
            { id: 'vol-50ml', label: '50ml Standard Bottle', sublabel: 'Popular choice', additionalPrice: 0 },
            { id: 'vol-100ml', label: '100ml Deluxe Luxury', sublabel: 'Best value per ml', additionalPrice: Math.round(basePrice * 0.45) }
          ]
        : [
            { id: 'vol-50g', label: '50ml Standard Tube', sublabel: 'Daily care', additionalPrice: 0 },
            { id: 'vol-100g', label: '100ml Large Jar', sublabel: 'Long-lasting', additionalPrice: Math.round(basePrice * 0.35) },
            { id: 'vol-duo', label: 'Twin Value Pack (2x)', sublabel: 'Save 15%', additionalPrice: Math.round(basePrice * 0.7) }
          ];

      return {
        type: 'beauty' as const,
        volumeTitle: isPerfume ? 'Bottle Volume / Size:' : 'Pack Size & Formulation:',
        volumes,
        shades: isPerfume ? [] : [
          { name: 'Natural Fair 01', hex: '#fde047' },
          { name: 'Warm Beige 02', hex: '#fcd34d' },
          { name: 'Golden Sand 03', hex: '#d97706' }
        ]
      };
    }

    case 'grocery': {
      const packWeights: OptionConfigItem[] = [
        { id: 'wt-500g', label: '500g Trial Pack', sublabel: 'Standard jar', additionalPrice: 0 },
        { id: 'wt-1kg', label: '1 Kg Family Pack', sublabel: 'Save 10%', additionalPrice: Math.round(basePrice * 0.85) },
        { id: 'wt-2kg', label: '2 Kg Value Pack', sublabel: 'Save 15%', additionalPrice: Math.round(basePrice * 1.6) },
        { id: 'wt-5kg', label: '5 Kg Bulk Saver', sublabel: 'Wholesale rate', additionalPrice: Math.round(basePrice * 3.7) }
      ];

      return {
        type: 'grocery' as const,
        weightTitle: 'Pack Weight / Quantity:',
        packWeights,
        packagingTypes: [
          { id: 'pouch', label: 'Resealable Zip Pouch', desc: 'Moisture-proof' },
          { id: 'jar', label: 'Premium Airtight Jar', desc: 'Preserves aroma' }
        ]
      };
    }

    case 'home': {
      const dimensions: OptionConfigItem[] = [
        { id: 'dim-std', label: 'Standard / Medium', sublabel: 'Fits most rooms', additionalPrice: 0 },
        { id: 'dim-large', label: 'Large / Executive', sublabel: 'Extended area', additionalPrice: Math.round(basePrice * 0.3) },
        { id: 'dim-set', label: 'Complete Multi-Piece Set', sublabel: 'Full ensemble', additionalPrice: Math.round(basePrice * 0.75) }
      ];

      const finishes: ColorOption[] = [
        { name: 'Walnut Dark Wood', hex: '#451a03' },
        { name: 'Matte Industrial Black', hex: '#18181b' },
        { name: 'Brushed Titanium / Silver', hex: '#94a3b8' },
        { name: 'Natural Oak / Tan', hex: '#a16207' }
      ];

      return {
        type: 'home' as const,
        dimTitle: 'Size & Dimension Option:',
        dimensions,
        finishes,
        assemblyOptions: [
          { id: 'diy', label: 'Flat-Pack (DIY Easy Assembly)', desc: 'Tools and diagram included' },
          { id: 'pre-assembled', label: 'Pre-Assembled / White Glove (+1k)', desc: 'Ready to place in room' }
        ]
      };
    }

    case 'mobile': {
      const storages: OptionConfigItem[] = [
        { id: 'st-128', label: '128GB Storage', sublabel: 'Standard', additionalPrice: 0 },
        { id: 'st-256', label: '256GB Storage (+8.5k)', sublabel: 'Most popular', additionalPrice: 8500 },
        { id: 'st-512', label: '512GB Storage Pro (+18k)', sublabel: 'Power users', additionalPrice: 18000 }
      ];

      const ptaOptions: OptionConfigItem[] = [
        { id: 'pta-approved', label: 'Official PTA Approved', sublabel: 'FBR Tax Paid / Lifetime SIM', additionalPrice: 0 },
        { id: 'pta-jv', label: 'Global JV / Non-PTA (-25k)', sublabel: 'WiFi only / E-SIM bypass', additionalPrice: -25000 }
      ];

      const colors: ColorOption[] = [
        COMMON_COLORS.black,
        COMMON_COLORS.silver,
        COMMON_COLORS.blue,
        COMMON_COLORS.gold
      ];

      return {
        type: 'mobile' as const,
        storageTitle: 'Internal Storage Capacity:',
        storages,
        ptaTitle: 'PTA Telecomm Approval Status:',
        ptaOptions,
        colors
      };
    }

    case 'laptop': {
      // Tech Laptop Hardware Upgrades - ONLY generated if the product actually has RAM/Storage specs
      const hasRam = Boolean(product.ram && product.ram.trim());
      const hasStorage = Boolean(product.storage && product.storage.trim());

      const ramUpgrades: OptionConfigItem[] = hasRam
        ? [
            { id: 'base', label: `Standard (${product.ram})`, additionalPrice: 0 },
            { id: '16gb', label: '16GB High-Speed (+6.5k)', additionalPrice: 6500 },
            { id: '32gb', label: '32GB Pro Multitask (+14k)', additionalPrice: 14000 }
          ]
        : [];

      const storageUpgrades: OptionConfigItem[] = hasStorage
        ? [
            { id: 'base', label: `Standard (${product.storage})`, additionalPrice: 0 },
            { id: '512gb', label: '512GB NVMe SSD (+7.5k)', additionalPrice: 7500 },
            { id: '1tb', label: '1TB Pro NVMe (+15k)', additionalPrice: 15000 }
          ]
        : [];

      const warrantyOptions: OptionConfigItem[] = [
        { id: 'base', label: `Standard (${product.warranty || '1 Month Checking'})`, additionalPrice: 0 },
        { id: '6mon', label: '6-Month Comprehensive (+4.5k)', additionalPrice: 4500 },
        { id: '1year', label: '1-Year Zentor Shield Care (+8.5k)', additionalPrice: 8500 }
      ];

      return {
        type: 'laptop' as const,
        ramUpgrades,
        storageUpgrades,
        warrantyOptions
      };
    }

    default: {
      // General / Electronics / Sports / Health
      const variants: OptionConfigItem[] = [
        { id: 'std', label: 'Standard Edition', sublabel: 'Regular retail pack', additionalPrice: 0 },
        { id: 'pro', label: 'Pro / Deluxe Bundle', sublabel: 'Includes extra accessories', additionalPrice: Math.round(basePrice * 0.2) },
        { id: 'gift', label: 'Gift Packaged Edition', sublabel: 'Luxury gift wrap + card', additionalPrice: 450 }
      ];

      const colors: ColorOption[] = [
        COMMON_COLORS.black,
        COMMON_COLORS.silver,
        COMMON_COLORS.blue,
        COMMON_COLORS.white
      ];

      return {
        type: 'general' as const,
        variantTitle: 'Edition / Variant Option:',
        variants,
        colors
      };
    }
  }
}

/**
 * Quality Assurance and Certification Card Details
 */
export interface QualityAssuranceCard {
  badge: string;
  badgeColorClass: string;
  qcTitle: string;
  metrics: {
    label: string;
    value: string;
    highlightColor: string;
  }[];
  actionLabel: string;
  actionIconType: 'video' | 'shield' | 'check' | 'award' | 'size';
}

export function getCategoryQCCard(product: Product, group: ProductCategoryGroup): QualityAssuranceCard {
  switch (group) {
    case 'laptop':
      return {
        badge: 'Grade A+ Certified',
        badgeColorClass: 'bg-amber-400 text-slate-950',
        qcTitle: '24-Point Hardware QC Passed',
        metrics: [
          { label: 'Battery Health', value: product.batteryHealth || '93% Capacity', highlightColor: 'text-emerald-400' },
          { label: 'Cycle Count', value: '~42 Cycles (Low Wear)', highlightColor: 'text-slate-200' },
          { label: 'Display Screen', value: '100% Zero Dead Pixels', highlightColor: 'text-slate-200' }
        ],
        actionLabel: 'Request Live Video QC',
        actionIconType: 'video'
      };

    case 'mobile':
      return {
        badge: 'PTA & Board Approved',
        badgeColorClass: 'bg-emerald-400 text-slate-950',
        qcTitle: 'Hardware & IMEI Diagnostics Passed',
        metrics: [
          { label: 'Battery Health', value: product.batteryHealth || '91% Peak Health', highlightColor: 'text-emerald-400' },
          { label: 'Face ID / Touch ID', value: '100% Operational', highlightColor: 'text-slate-200' },
          { label: 'Body Condition', value: '9.8/10 Mint Finish', highlightColor: 'text-slate-200' }
        ],
        actionLabel: 'Verify IMEI & Video Clip',
        actionIconType: 'video'
      };

    case 'fashion':
      return {
        badge: '100% Authentic Fabric',
        badgeColorClass: 'bg-rose-400 text-slate-950',
        qcTitle: 'Pre-Shrunk & Colorfast Quality Inspected',
        metrics: [
          { label: 'Fabric Grade', value: product.material || 'Combed Cotton / Export Weave', highlightColor: 'text-rose-300' },
          { label: 'Stitching Quality', value: 'Double-Reinforced Seams', highlightColor: 'text-slate-200' },
          { label: 'Size Exchange', value: '7-Day Easy Exchange Policy', highlightColor: 'text-emerald-400' }
        ],
        actionLabel: 'Size Chart & Fabric Guide',
        actionIconType: 'size'
      };

    case 'beauty':
      return {
        badge: '100% Original Authentic',
        badgeColorClass: 'bg-pink-400 text-slate-950',
        qcTitle: 'Factory Sealed & Dermatologically Tested',
        metrics: [
          { label: 'Batch Verification', value: 'Original Batch Code Sealed', highlightColor: 'text-pink-300' },
          { label: 'Skin Compatibility', value: 'Hypoallergenic & Safe', highlightColor: 'text-emerald-400' },
          { label: 'Shelf Life / Expiry', value: 'Guaranteed 24+ Months', highlightColor: 'text-slate-200' }
        ],
        actionLabel: 'Authenticity Guarantee',
        actionIconType: 'shield'
      };

    case 'grocery':
      return {
        badge: '100% Pure & Halal',
        badgeColorClass: 'bg-emerald-400 text-slate-950',
        qcTitle: 'Hygiene Inspected & Freshness Guaranteed',
        metrics: [
          { label: 'Freshness Guarantee', value: 'Guaranteed Fresh Harvest', highlightColor: 'text-emerald-400' },
          { label: 'Packaging Seal', value: 'Moisture-Proof Vacuum Sealed', highlightColor: 'text-slate-200' },
          { label: 'Expiry Period', value: 'Minimum 12 Months Expiry', highlightColor: 'text-slate-200' }
        ],
        actionLabel: 'Dietary & Storage Info',
        actionIconType: 'check'
      };

    case 'home':
      return {
        badge: 'Heavy-Duty Tested',
        badgeColorClass: 'bg-amber-400 text-slate-950',
        qcTitle: 'Transit-Safe & Material Stability Checked',
        metrics: [
          { label: 'Structural Build', value: 'Reinforced Solid Frame', highlightColor: 'text-amber-300' },
          { label: 'Surface Finish', value: 'Scratch & Stain Resistant', highlightColor: 'text-slate-200' },
          { label: 'Weight Bearing', value: 'Tested for Heavy Use', highlightColor: 'text-emerald-400' }
        ],
        actionLabel: 'Assembly & Care Guide',
        actionIconType: 'check'
      };

    case 'sports':
    case 'health':
      return {
        badge: 'Pro Grade Durability',
        badgeColorClass: 'bg-sky-400 text-slate-950',
        qcTitle: 'Ergonomic & Stress Tolerance Tested',
        metrics: [
          { label: 'Material Grade', value: 'Commercial Grade Spec', highlightColor: 'text-sky-300' },
          { label: 'Quality Standard', value: 'ISO / FBR Inspected', highlightColor: 'text-slate-200' },
          { label: 'Warranty Cover', value: product.warranty || 'Replacement Warranty', highlightColor: 'text-emerald-400' }
        ],
        actionLabel: 'Usage & Safety Specs',
        actionIconType: 'shield'
      };

    default:
      return {
        badge: 'Zentor Certified',
        badgeColorClass: 'bg-amber-400 text-slate-950',
        qcTitle: 'Quality Checked & Verified Authentic',
        metrics: [
          { label: 'Product Authenticity', value: '100% Genuine Original', highlightColor: 'text-emerald-400' },
          { label: 'Condition Checked', value: product.condition || 'Brand New', highlightColor: 'text-slate-200' },
          { label: 'Delivery Protection', value: 'Insured Protective Box', highlightColor: 'text-slate-200' }
        ],
        actionLabel: 'Buyer Protection Details',
        actionIconType: 'shield'
      };
  }
}

/**
 * Technical Highlights Grid (4-6 key pills) appropriate for each category
 */
export interface HighlightItem {
  label: string;
  value: string;
  isSpecial?: boolean;
}

export function getCategoryTechnicalHighlights(product: Product, group: ProductCategoryGroup): HighlightItem[] {
  const highlights: HighlightItem[] = [];

  switch (group) {
    case 'laptop':
      if (product.processor) highlights.push({ label: 'Processor', value: product.processor });
      if (product.ram) highlights.push({ label: 'Memory (RAM)', value: `${product.ram} ${product.ramType || ''}`.trim() });
      if (product.storage) highlights.push({ label: 'Storage', value: product.storage });
      if (product.displaySize) highlights.push({ label: 'Display Screen', value: product.displaySize });
      highlights.push({ label: 'Warranty', value: product.warranty || 'Checking Warranty', isSpecial: true });
      if (product.batteryHealth) highlights.push({ label: 'Battery Health', value: product.batteryHealth });
      break;

    case 'mobile':
      if (product.processor) highlights.push({ label: 'Chipset / CPU', value: product.processor });
      highlights.push({ label: 'PTA Status', value: product.ptaStatus || 'Official Approved', isSpecial: true });
      if (product.storage) highlights.push({ label: 'Internal Storage', value: product.storage });
      if (product.ram) highlights.push({ label: 'RAM Memory', value: product.ram });
      if (product.displaySize) highlights.push({ label: 'Display Screen', value: product.displaySize });
      highlights.push({ label: 'Warranty', value: product.warranty || 'Brand / Shop Warranty' });
      break;

    case 'fashion':
      highlights.push({ label: 'Fabric / Material', value: product.material || 'Premium Export Cotton' });
      highlights.push({ label: 'Fit Type', value: product.fitType || 'Regular Tailored Fit' });
      highlights.push({ label: 'Color / Shade', value: product.color || 'Standard Multi' });
      highlights.push({ label: 'Care Instructions', value: 'Machine Wash / Colorfast' });
      highlights.push({ label: 'Exchange Policy', value: '7-Day Easy Size Exchange', isSpecial: true });
      highlights.push({ label: 'Condition', value: product.condition || 'Brand New Packed' });
      break;

    case 'beauty':
      highlights.push({ label: 'Volume / Net Qty', value: product.volumeOrPack || '50ml / Standard' });
      highlights.push({ label: 'Formulation', value: 'Dermatologist Tested' });
      highlights.push({ label: 'Skin / Hair Type', value: 'All Types / Safe' });
      highlights.push({ label: 'Shelf Life', value: product.shelfLife || '24+ Months Expiry', isSpecial: true });
      highlights.push({ label: 'Authenticity', value: '100% Sealed Original' });
      highlights.push({ label: 'Country of Origin', value: product.origin || 'Imported / Certified' });
      break;

    case 'grocery':
      highlights.push({ label: 'Net Weight', value: product.volumeOrPack || '500g / Pack' });
      highlights.push({ label: 'Dietary Info', value: '100% Halal & Pure', isSpecial: true });
      highlights.push({ label: 'Packaging', value: 'Airtight Vacuum Sealed' });
      highlights.push({ label: 'Shelf Life', value: product.shelfLife || '12 Months Guaranteed' });
      highlights.push({ label: 'Storage', value: 'Cool & Dry Place' });
      highlights.push({ label: 'Origin', value: product.origin || 'Selected Farms' });
      break;

    case 'home':
      highlights.push({ label: 'Dimensions', value: product.dimensions || 'Standard Living Size' });
      highlights.push({ label: 'Primary Material', value: product.material || 'Solid Wood & Steel' });
      highlights.push({ label: 'Finish / Color', value: product.color || 'Matte Finished' });
      highlights.push({ label: 'Assembly', value: 'DIY Easy Guide Included' });
      highlights.push({ label: 'Weight Bearing', value: 'Heavy Duty Tested' });
      highlights.push({ label: 'Warranty', value: product.warranty || '1 Year Structure Cover', isSpecial: true });
      break;

    default:
      if (product.processor) highlights.push({ label: 'Processor', value: product.processor });
      if (product.ram) highlights.push({ label: 'Memory', value: product.ram });
      if (product.storage) highlights.push({ label: 'Capacity', value: product.storage });
      highlights.push({ label: 'Condition', value: product.condition || 'Brand New' });
      highlights.push({ label: 'Warranty', value: product.warranty || 'Checking Warranty', isSpecial: true });
      if (product.color) highlights.push({ label: 'Color / Finish', value: product.color });
      break;
  }

  // Also include customSpecs if available
  if (product.customSpecs && product.customSpecs.length > 0) {
    product.customSpecs.slice(0, 3).forEach(cs => {
      if (cs.key && cs.value) {
        highlights.push({ label: cs.key, value: cs.value });
      }
    });
  }

  return highlights.slice(0, 6);
}

/**
 * Category-specific Package Contents
 */
export function getCategoryPackageIncludes(product: Product, group: ProductCategoryGroup): string[] {
  if (Array.isArray(product.includes) && product.includes.length > 0) {
    return product.includes;
  }

  switch (group) {
    case 'laptop':
      return [
        'Original Power Adapter / Fast Charger',
        'Zentor Warranty & Checking Certificate',
        'Secure Double-Box Protective Cushioning',
        'Quick Setup & Hardware Care Guide'
      ];

    case 'mobile':
      return [
        'Original Smartphone / Tablet Unit',
        'Type-C / Lightning Fast Charging Cable',
        'SIM Tray Ejector Pin',
        'PTA Verification & Warranty Card',
        'Shockproof Transit Packaging'
      ];

    case 'fashion':
      return [
        `1x ${product.name} with Brand Tags`,
        'Dust Cover / Protective Garment Bag',
        'Fabric Care & Washing Manual',
        'Zentor 7-Day Size Exchange Voucher'
      ];

    case 'beauty':
      return [
        '1x Factory Sealed Bottle / Container',
        'Original Manufacturer Packaging with Batch Code',
        'Zentor Authenticity Guarantee Seal',
        'Application Recommendations Guide'
      ];

    case 'grocery':
      return [
        '1x Sealed Moisture-Proof Pack / Jar',
        'Protective Cushion Box Packaging',
        'Zentor Freshness & Halal Guarantee Slip',
        'Storage & Culinary Recommendations'
      ];

    case 'home':
      return [
        '1x Main Product Unit / Flat-Pack Set',
        'Complete Hardware Screws & Fitting Kit',
        'Step-by-Step Illustrated Assembly Manual',
        'Furniture Care & Maintenance Guide'
      ];

    default:
      return [
        `1x Genuine ${product.name}`,
        'Zentor Quality & Checking Certificate',
        'Protective Transit Packaging Box',
        'Customer Support & Help Card'
      ];
  }
}
