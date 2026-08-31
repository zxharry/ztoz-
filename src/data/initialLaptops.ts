import { Product, CategoryItem, StoreSettings, MarketplaceBanner, ProductReview } from '../types';

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  storeName: 'Zentor',
  tagline: "Pakistan's Premier All-Category Multi-Vendor Marketplace",
  logoUrl: '',
  contactPhone: '03319060667',
  whatsappNumber: '+923319060667',
  adminEmail: 'zulqarnain.ztoz@gmail.com',
  defaultShippingFee: 300,
  announcementText: '⚡ Zentor Mega Sale • Electronics, Fashion, Home, Beauty & Tech • COD Nationwide Delivery',
  easyPaisaNumber: '03319060667',
  jazzCashNumber: '03319060667',
  bankName: 'Meezan Bank Ltd',
  bankAccountNumber: '02010108928374',
  bankAccountTitle: 'ZENTOR MARKETPLACE PK',
  flashSaleActive: true,
  flashSaleTitle: 'Zentor 24-Hour Mega Flash Sale',
  flashSaleEndTime: new Date(Date.now() + 86400000 * 2).toISOString(),
  enableDailyEmailReports: true,
  dailyReportTime: '23:00',
  cityShippingRates: {
    'Lahore': 200,
    'Karachi': 350,
    'Islamabad': 250,
    'Rawalpindi': 250,
    'Faisalabad': 300,
    'Multan': 300,
    'Peshawar': 350,
    'Quetta': 400,
    'Sialkot': 250,
    'Gujranwala': 250,
    'Hyderabad': 350,
    'Bahawalpur': 350,
    'Sargodha': 300,
    'Abbottabad': 350,
    'Other Cities': 300
  }
};

export const MARKETPLACE_BANNERS: MarketplaceBanner[] = [
  {
    id: 'ban-1',
    title: 'Flagship Smartphones & Ultrabooks',
    subtitle: 'Fresh imported pristine condition with 100% money-back checking warranty',
    badge: 'NEW ARRIVALS 2026',
    ctaText: 'Explore Tech Deals',
    linkCategory: 'Smartphones & Tablets',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'from-slate-950 via-slate-900 to-amber-950',
    textColor: 'text-white',
    isActive: true
  },
  {
    id: 'ban-2',
    title: 'High-Performance Workstations & Laptops',
    subtitle: 'Dell XPS, HP EliteBook, Lenovo ThinkPad, Apple M3 MacBooks at wholesale rates',
    badge: 'HOT PICKS',
    ctaText: 'Browse Laptops',
    linkCategory: 'Laptops & Computers',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'from-slate-950 via-blue-950 to-slate-900',
    textColor: 'text-white',
    isActive: true
  },
  {
    id: 'ban-3',
    title: 'Studio Audio, Smartwatches & Gadgets',
    subtitle: 'Sony XM5, AirPods Pro, Apple Watch Ultra & fast GaN chargers available',
    badge: 'SUPER SAVER',
    ctaText: 'Shop Wearables',
    linkCategory: 'Smart Watches & Wearables',
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'from-amber-950 via-slate-900 to-black',
    textColor: 'text-white',
    isActive: true
  }
];

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-fashion',
    name: 'Fashion & Clothing',
    slug: 'fashion-clothing',
    iconName: 'Shirt',
    itemCount: 58,
    filterKey: 'category',
    filterValue: 'Fashion & Clothing',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
    description: 'Men’s, Women’s & Kids’ apparel, luxury footwear, bags, wallets and accessories',
    featured: true,
    subcategories: [
      "Men’s Clothing",
      "Women’s Clothing",
      "Kids’ Clothing",
      "Shoes",
      "Bags & Wallets",
      "Accessories"
    ]
  },
  {
    id: 'cat-beauty',
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    iconName: 'Sparkles',
    itemCount: 44,
    filterKey: 'category',
    filterValue: 'Beauty & Personal Care',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    description: 'Dermatology skincare, luxury perfumes, makeup cosmetics, haircare & grooming',
    featured: true,
    subcategories: [
      "Skincare",
      "Haircare",
      "Makeup",
      "Perfumes & Fragrances",
      "Personal Care",
      "Grooming"
    ]
  },
  {
    id: 'cat-electronics',
    name: 'Electronics',
    slug: 'electronics',
    iconName: 'Smartphone',
    itemCount: 96,
    filterKey: 'category',
    filterValue: 'Electronics',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
    description: 'Mobile phones, laptops & computers, earbuds, smartwatches, cables & cameras',
    featured: true,
    subcategories: [
      "Mobile Phones",
      "Laptops & Computers",
      "Headphones & Earbuds",
      "Smartwatches",
      "Chargers & Cables",
      "Cameras & Accessories"
    ]
  },
  {
    id: 'cat-home',
    name: 'Home & Living',
    slug: 'home-living',
    iconName: 'Home',
    itemCount: 38,
    filterKey: 'category',
    filterValue: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    description: 'Modern furniture, home decor, kitchen & dining, bedding & storage supplies',
    featured: true,
    subcategories: [
      "Furniture",
      "Home Decor",
      "Kitchen & Dining",
      "Bedding",
      "Storage & Organization",
      "Cleaning Supplies"
    ]
  },
  {
    id: 'cat-health',
    name: 'Health & Wellness',
    slug: 'health-wellness',
    iconName: 'HeartPulse',
    itemCount: 32,
    filterKey: 'category',
    filterValue: 'Health & Wellness',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    description: 'Vitamins & supplements, fitness equipment, health monitoring & personal wellness',
    featured: true,
    subcategories: [
      "Vitamins & Supplements",
      "Fitness Equipment",
      "Health Care Products",
      "Personal Wellness"
    ]
  },
  {
    id: 'cat-grocery',
    name: 'Grocery & Food',
    slug: 'grocery-food',
    iconName: 'UtensilsCrossed',
    itemCount: 45,
    filterKey: 'category',
    filterValue: 'Grocery & Food',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    description: 'Gourmet snacks, beverages, organic spices, cooking ingredients, bakery & dry foods',
    featured: false,
    subcategories: [
      "Snacks",
      "Beverages",
      "Spices & Cooking Ingredients",
      "Bakery Items",
      "Dry Foods"
    ]
  },
  {
    id: 'cat-baby',
    name: 'Baby & Kids',
    slug: 'baby-kids',
    iconName: 'Baby',
    itemCount: 29,
    filterKey: 'category',
    filterValue: 'Baby & Kids',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    description: 'Soft baby clothing, learning toys, baby care lotions, school supplies & kids accessories',
    featured: false,
    subcategories: [
      "Baby Clothing",
      "Toys",
      "Baby Care",
      "School Supplies",
      "Kids’ Accessories"
    ]
  },
  {
    id: 'cat-sports',
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    iconName: 'Dumbbell',
    itemCount: 35,
    filterKey: 'category',
    filterValue: 'Sports & Outdoors',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    description: 'Performance sportswear, gym training gear, football/cricket kits & outdoor gear',
    featured: true,
    subcategories: [
      "Sportswear",
      "Gym Equipment",
      "Football/Cricket",
      "Outdoor Gear",
      "Fitness Accessories"
    ]
  },
  {
    id: 'cat-automotive',
    name: 'Automotive',
    slug: 'automotive',
    iconName: 'Car',
    itemCount: 26,
    filterKey: 'category',
    filterValue: 'Automotive',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    description: 'Car & motorcycle accessories, car wash detailing, dash electronics & spare parts',
    featured: false,
    subcategories: [
      "Car Accessories",
      "Motorcycle Accessories",
      "Car Care",
      "Electronics",
      "Spare Parts"
    ]
  },
  {
    id: 'cat-books',
    name: 'Books & Stationery',
    slug: 'books-stationery',
    iconName: 'BookOpen',
    itemCount: 40,
    filterKey: 'category',
    filterValue: 'Books & Stationery',
    image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    description: 'Bestselling novels, notebooks, executive pens, office desk supplies & art craft',
    featured: false,
    subcategories: [
      "Books",
      "Notebooks",
      "Pens & Pencils",
      "Office Supplies",
      "Art & Craft"
    ]
  },
  {
    id: 'cat-pets',
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    iconName: 'Dog',
    itemCount: 22,
    filterKey: 'category',
    filterValue: 'Pet Supplies',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
    description: 'Cat & dog food, interactive pet toys, cozy pet beds & hygiene grooming supplies',
    featured: false,
    subcategories: [
      "Cat Supplies",
      "Dog Supplies",
      "Pet Food",
      "Toys",
      "Grooming"
    ]
  },
  {
    id: 'cat-jewelry',
    name: 'Jewelry & Watches',
    slug: 'jewelry-watches',
    iconName: 'Gem',
    itemCount: 31,
    filterKey: 'category',
    filterValue: 'Jewelry & Watches',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    description: 'Fine diamond & gold rings, necklaces, elegant bracelets, earrings & luxury watches',
    featured: true,
    subcategories: [
      "Rings",
      "Necklaces",
      "Bracelets",
      "Earrings",
      "Watches"
    ]
  },
  {
    id: 'cat-tools',
    name: 'Tools & Hardware',
    slug: 'tools-hardware',
    iconName: 'Wrench',
    itemCount: 27,
    filterKey: 'category',
    filterValue: 'Tools & Hardware',
    image: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&q=80',
    description: 'Precision hand tools, power drills, hardware fasteners & electrical DIY products',
    featured: false,
    subcategories: [
      "Hand Tools",
      "Power Tools",
      "Hardware",
      "Electrical Supplies",
      "DIY Products"
    ]
  },
  {
    id: 'cat-deals',
    name: 'Deals & Offers',
    slug: 'deals-offers',
    iconName: 'Tag',
    itemCount: 65,
    filterKey: 'category',
    filterValue: 'Deals & Offers',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80',
    description: 'Mega clearance specials, top best sellers, flash sales & limited time bargains',
    featured: true,
    subcategories: [
      "Best Sellers",
      "New Arrivals",
      "Sale",
      "Clearance",
      "Special Offers"
    ]
  }
];

export const INITIAL_LAPTOPS: Product[] = [
  // 1. Dell Latitude 7420
  {
    id: 'dell-lat-7420',
    name: 'Dell Latitude 7420 Carbon Core i7 11th Gen',
    brand: 'Dell',
    model: 'Latitude 7420 Carbon Edition',
    category: 'Laptops & Computers',
    subCategory: 'Business Ultrabook',
    generation: '11th Gen',
    processor: 'Intel Core i7-1185G7 (Up to 4.80 GHz, 4 Cores, 8 Threads)',
    processorGen: 'Core i7',
    ram: '16GB',
    ramType: 'LPDDR4x 4267MHz',
    storage: '512GB',
    storageType: 'NVMe M.2 High Speed SSD',
    displaySize: '14.0"',
    resolution: '1920x1080 FHD IPS Anti-Glare 400 nits',
    graphics: 'Intel Iris Xe Graphics (Shared 8GB)',
    os: 'Windows 11 Pro Genuine Activated',
    keyboard: 'Backlit White Ergonomic Keyboard',
    batteryHealth: '92%',
    batteryBackup: '5 to 7 Hours Continuous Working',
    condition: 'Fresh Imported',
    warranty: '1 Month Full Replacement Checking Warranty',
    sku: 'Zentor-DELL-7420',
    stock: 8,
    price: 94000,
    marketPrice: 118000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 3,
    wholesalePrice: 89000,
    description: 'Pristine 10/10 condition Dell Latitude 7420 Carbon Fiber body. Ultra-lightweight corporate laptop engineered for high multitasking performance, office, freelancing, and coding.',
    includes: ['Dell Latitude 7420 Laptop', 'Original 65W Type-C Dell Fast Charger', 'Protective Velvet Sleeve', 'Official Zentor Invoice & Warranty Card'],
    ports: '2x Thunderbolt 4 Type-C (Power Delivery & DisplayPort), 1x USB 3.2 Gen 1, 1x HDMI 2.0, 1x Audio Jack, 1x MicroSD Reader',
    weight: '1.22 kg (Ultra Portable)',
    color: 'Carbon Black Weave',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 24,
    badge: 'Best Seller',
    flashSale: true
  },

  // 2. Apple MacBook Pro M2
  {
    id: 'apple-macbook-pro-m2',
    name: 'Apple MacBook Pro 14" M2 Pro (16GB / 512GB)',
    brand: 'Apple',
    model: 'MacBook Pro 14 A2779',
    category: 'Laptops & Computers',
    subCategory: 'Creator Ultrabook',
    generation: 'Apple Silicon M2',
    processor: 'Apple M2 Pro (10-Core CPU, 16-Core GPU, 16-Core Neural Engine)',
    processorGen: 'M2 Pro',
    ram: '16GB',
    ramType: 'Unified Memory 200GB/s',
    storage: '512GB',
    storageType: 'Apple High-Speed PCIe NVMe SSD',
    displaySize: '14.2"',
    resolution: '3024x1964 Liquid Retina XDR 120Hz ProMotion',
    graphics: '16-Core Integrated Apple GPU',
    os: 'macOS Sonoma Latest',
    keyboard: 'Magic Keyboard with Touch ID & Ambient Light Sensor',
    batteryHealth: '96%',
    batteryBackup: '12 to 15 Hours Real Battery Life',
    condition: 'Fresh Imported',
    warranty: '1 Month Full Hardware & Motherboard Checking Warranty',
    sku: 'Zentor-APL-MBP14',
    stock: 5,
    price: 385000,
    marketPrice: 440000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 370000,
    description: 'Flawless Apple MacBook Pro 14" with Liquid Retina XDR mini-LED display. Unrivaled speed and thermal efficiency for video editing, software engineering, and music production.',
    includes: ['MacBook Pro 14" M2 Pro', 'Original Apple 67W USB-C Power Adapter', 'Braided MagSafe 3 Cable', 'Warranty Card'],
    ports: '3x Thunderbolt 4 (USB-C), 1x HDMI, 1x SDXC Card Slot, 1x MagSafe 3, 1x Headphone Jack',
    weight: '1.60 kg',
    color: 'Space Gray',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 5.0,
    reviewCount: 38,
    badge: 'Hot',
    flashSale: true
  },

  // 3. Samsung Galaxy S24 Ultra
  {
    id: 'samsung-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra 5G (12GB / 256GB Titanium)',
    brand: 'Samsung',
    model: 'Galaxy S24 Ultra Titanium Gray',
    category: 'Smartphones & Tablets',
    subCategory: 'Flagship Smartphone',
    processor: 'Qualcomm Snapdragon 8 Gen 3 for Galaxy (4nm)',
    ram: '12GB',
    storage: '256GB',
    displaySize: '6.8"',
    resolution: '3120x1440 Dynamic AMOLED 2X 120Hz 2600 nits',
    condition: 'Brand New',
    warranty: '1 Year Official Brand Warranty',
    sku: 'Zentor-SAM-S24U',
    stock: 9,
    price: 345000,
    marketPrice: 399000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 335000,
    description: 'Titanium built Samsung Galaxy S24 Ultra with Galaxy AI, built-in S-Pen, 200MP Quad Telephoto Camera system, and 5000mAh battery with 45W fast charging.',
    includes: ['Samsung Galaxy S24 Ultra Box Packed', 'Integrated S-Pen', 'USB-C to C Data Cable', 'SIM Ejector Pin', 'Warranty Booklet'],
    color: 'Titanium Gray',
    customSpecs: [
      { key: 'Main Camera', value: '200MP Wide + 50MP Periscope (5x) + 10MP Telephoto (3x) + 12MP Ultra-Wide' },
      { key: 'Battery', value: '5000 mAh with 45W Fast Charging' },
      { key: 'Build', value: 'Titanium Frame with Corning Gorilla Armor Glass' },
      { key: 'AI Features', value: 'Circle to Search, Live Translate, Note Assist' }
    ],
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 42,
    badge: 'Top Rated',
    flashSale: true
  },

  // 4. Apple iPhone 15 Pro Max
  {
    id: 'apple-iphone-15-pro-max',
    name: 'Apple iPhone 15 Pro Max 256GB Natural Titanium',
    brand: 'Apple',
    model: 'iPhone 15 Pro Max',
    category: 'Smartphones & Tablets',
    subCategory: 'Flagship Smartphone',
    processor: 'Apple A17 Pro Chip (3nm) with 6-Core GPU',
    ram: '8GB',
    storage: '256GB',
    displaySize: '6.7"',
    resolution: '2796x1290 Super Retina XDR OLED 120Hz ProMotion',
    condition: 'Brand New',
    warranty: '1 Year International Apple Warranty',
    sku: 'Zentor-APL-IP15PM',
    stock: 7,
    price: 435000,
    marketPrice: 485000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 425000,
    description: 'Forged in titanium, featuring the groundbreaking A17 Pro chip, customizable Action button, 5x Optical Telephoto zoom camera, and universal USB-C connectivity.',
    includes: ['iPhone 15 Pro Max Box Packed', 'Braided USB-C Charge Cable', 'Documentation & Apple Logo Sticker'],
    color: 'Natural Titanium',
    customSpecs: [
      { key: 'Camera', value: '48MP Main + 12MP 5x Optical Telephoto + 12MP Ultra Wide' },
      { key: 'Port', value: 'USB-C with USB 3 Speeds (10Gbps)' },
      { key: 'Video', value: '4K ProRes 60fps Log Recording directly to external SSD' }
    ],
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 5.0,
    reviewCount: 56,
    badge: 'Hot'
  },

  // 5. Apple Watch Ultra 2
  {
    id: 'apple-watch-ultra-2',
    name: 'Apple Watch Ultra 2 Titanium 49mm GPS + Cellular',
    brand: 'Apple',
    model: 'Watch Ultra 2 A2986',
    category: 'Smart Watches & Wearables',
    subCategory: 'Smartwatch',
    processor: 'Apple S9 SiP 64-bit Dual-Core',
    storage: '64GB',
    displaySize: '49mm',
    resolution: 'Always-On Retina OLED 3000 nits Peak Brightness',
    condition: 'Brand New',
    warranty: '1 Year Apple Official Warranty',
    sku: 'Zentor-APL-WU2',
    stock: 11,
    price: 215000,
    marketPrice: 245000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 205000,
    description: 'Rugged titanium case with precision dual-frequency GPS, up to 36 hours of normal battery life, 100m water resistance, and depth gauge for diving.',
    includes: ['Apple Watch Ultra 2 (49mm Titanium)', 'Orange Ocean Band / Trail Loop', 'Fast Magnetic Charger to USB-C Cable'],
    color: 'Titanium / Orange',
    customSpecs: [
      { key: 'Case', value: '49mm Aerospace Titanium with Raised Edge Protection' },
      { key: 'Sensors', value: 'ECG, Blood Oxygen, Depth Gauge, Water Temp Sensor' },
      { key: 'Battery', value: 'Up to 36 Hours Standard / 72 Hours Low Power Mode' }
    ],
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.8,
    reviewCount: 19,
    badge: 'Sale'
  },

  // 6. Sony WH-1000XM5 Noise Cancelling Headphones
  {
    id: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Wireless Active Noise Cancelling Headphones',
    brand: 'Sony',
    model: 'WH-1000XM5 Black',
    category: 'Audio, Earbuds & Speakers',
    subCategory: 'Over-Ear Headphones',
    condition: 'Brand New',
    warranty: '6 Months Replacement Warranty',
    sku: 'Zentor-SNY-XM5',
    stock: 14,
    price: 84500,
    marketPrice: 98000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 3,
    wholesalePrice: 79000,
    description: 'Industry-leading Active Noise Cancellation with two processors and 8 microphones. Hi-Res Audio wireless LDAC support with 30-hour battery life and quick charge.',
    includes: ['Sony WH-1000XM5 Headphones', 'Collapsible Carrying Hard Case', '3.5mm Gold Plated Audio Cable', 'USB Type-C Charging Cable'],
    color: 'Midnight Black',
    customSpecs: [
      { key: 'Battery Life', value: '30 Hours with ANC On / 40 Hours ANC Off (3 min charge = 3 hrs playback)' },
      { key: 'Drivers', value: '30mm Carbon Fiber Composite Soft Edge Driver Units' },
      { key: 'Bluetooth', value: 'Bluetooth 5.2 with LDAC, AAC, SBC & Multipoint Connection' }
    ],
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 31,
    badge: 'Top Rated'
  },

  // 7. PlayStation 5 Slim 1TB Console
  {
    id: 'sony-ps5-slim',
    name: 'Sony PlayStation 5 Slim 1TB Disc Edition Console',
    brand: 'Sony',
    model: 'PS5 Slim Disc Edition CFI-2000',
    category: 'Gaming Consoles & Gear',
    subCategory: 'Console',
    condition: 'Brand New',
    warranty: '1 Year Hardware Checking Warranty',
    sku: 'Zentor-SNY-PS5S',
    stock: 6,
    price: 168000,
    marketPrice: 195000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 160000,
    description: 'Next-gen gaming power with 1TB high-speed NVMe SSD, Ray Tracing, 4K 120Hz support, HDR, and DualSense Wireless Controller with Haptic Feedback and Adaptive Triggers.',
    includes: ['PS5 Slim Disc Edition Console 1TB', 'DualSense Wireless Controller', 'Ultra High Speed HDMI 2.1 Cable', 'Power Cord & 2 Horizontal Stand Feet'],
    color: 'Glacier White',
    customSpecs: [
      { key: 'Storage', value: '1TB Custom Ultra-High Speed NVMe PCIe Gen4 SSD (5.5GB/s)' },
      { key: 'Video Output', value: 'Supports 4K 120Hz TVs, 8K TVs, VRR (HDMI 2.1)' },
      { key: 'Audio', value: 'Tempest 3D AudioTech' }
    ],
    images: [
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 5.0,
    reviewCount: 27,
    badge: 'Hot'
  },

  // 8. Samsung 990 PRO 2TB PCIe 4.0 NVMe SSD
  {
    id: 'samsung-990-pro-2tb',
    name: 'Samsung 990 PRO 2TB PCIe Gen 4.0 NVMe M.2 SSD (7450 MB/s)',
    brand: 'Samsung',
    model: '990 PRO 2TB MZ-V9P2T0B',
    category: 'PC Components & Storage',
    subCategory: 'NVMe Storage',
    condition: 'Brand New',
    warranty: '5 Years Manufacturer Warranty',
    sku: 'Zentor-SAM-990P2T',
    stock: 20,
    price: 52000,
    marketPrice: 62000,
    isFeatured: false,
    isWholesaleAvailable: true,
    wholesaleMinQty: 5,
    wholesalePrice: 47000,
    description: 'Ultimate PCIe 4.0 read speeds up to 7450 MB/s and write speeds up to 6900 MB/s. Engineered for heavy gaming, 4K/8K video rendering, and PS5 console expansion.',
    includes: ['Samsung 990 PRO 2TB NVMe M.2 SSD Box Sealed', 'Installation Guide & Warranty Statement'],
    color: 'Black PCB',
    customSpecs: [
      { key: 'Sequential Read', value: 'Up to 7,450 MB/s' },
      { key: 'Sequential Write', value: 'Up to 6,900 MB/s' },
      { key: 'Form Factor', value: 'M.2 (2280) PCIe 4.0 x4, NVMe 2.0' }
    ],
    images: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 15,
    badge: 'New'
  },

  // 9. HP EliteBook 840 G8
  {
    id: 'hp-elitebook-840-g8',
    name: 'HP EliteBook 840 G8 Core i5 11th Gen (16GB / 256GB)',
    brand: 'HP',
    model: 'EliteBook 840 G8 All Aluminum',
    category: 'Laptops & Computers',
    subCategory: 'Business Laptop',
    generation: '11th Gen',
    processor: 'Intel Core i5-1145G7 vPro (4.40 GHz Max Turbo)',
    processorGen: 'Core i5',
    ram: '16GB',
    ramType: 'DDR4 3200MHz Dual Channel',
    storage: '256GB',
    storageType: 'M.2 PCIe NVMe SSD',
    displaySize: '14.0"',
    resolution: '1920x1080 FHD IPS Anti-Glare',
    graphics: 'Intel Iris Xe Graphics',
    os: 'Windows 11 Pro 64-bit',
    keyboard: 'Backlit Spill-Resistant Keyboard',
    batteryHealth: '94%',
    batteryBackup: '5 to 6 Hours Practical Battery',
    condition: 'Fresh Imported',
    warranty: '1 Month Complete Checking Warranty',
    sku: 'Zentor-HP-840G8',
    stock: 12,
    price: 78000,
    marketPrice: 95000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 3,
    wholesalePrice: 73000,
    description: 'Commercial grade premium all-metal HP EliteBook. Bang & Olufsen high definition audio, Wi-Fi 6, IR face unlock camera, and finger print sensor.',
    includes: ['HP EliteBook 840 G8 Laptop', 'Original 65W HP Fast Charger', 'Sleeve Bag', 'Invoice & Warranty Card'],
    color: 'Silver Aluminum',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.8,
    reviewCount: 29,
    badge: 'Sale'
  },

  // 10. Lenovo ThinkPad T14s Gen 2
  {
    id: 'lenovo-thinkpad-t14s-gen2',
    name: 'Lenovo ThinkPad T14s Gen 2 Ryzen 7 PRO 5850U (16GB / 512GB)',
    brand: 'Lenovo',
    model: 'ThinkPad T14s Gen 2',
    category: 'Laptops & Computers',
    subCategory: 'Developer Laptop',
    generation: 'AMD Ryzen 5000 Series',
    processor: 'AMD Ryzen 7 PRO 5850U (8 Cores, 16 Threads, Up to 4.4 GHz)',
    processorGen: 'Ryzen 7',
    ram: '16GB',
    ramType: 'LPDDR4x 4266MHz',
    storage: '512GB',
    storageType: 'PCIe NVMe Gen3 SSD',
    displaySize: '14.0"',
    resolution: '1920x1080 FHD IPS 300 nits Anti-Glare',
    graphics: 'AMD Radeon Vega 8 Graphics',
    os: 'Windows 11 Pro Genuine',
    keyboard: 'Legendary ThinkPad Backlit Keyboard with TrackPoint',
    batteryHealth: '91%',
    batteryBackup: '6 to 8 Hours',
    condition: 'Fresh Imported',
    warranty: '1 Month Full Checking Warranty',
    sku: 'Zentor-LNV-T14S',
    stock: 7,
    price: 88000,
    marketPrice: 108000,
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 3,
    wholesalePrice: 83000,
    description: 'Rock-solid ThinkPad durability with 8-Core 16-Thread Ryzen 7 processor. Best-in-class tactile typing experience for developers, researchers, and power users.',
    includes: ['Lenovo ThinkPad T14s Gen 2', 'Original Lenovo 65W Type-C Charger', 'Laptop Bag', 'Official Warranty'],
    color: 'Matte Black',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 18,
    badge: 'Top Rated'
  }
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'dell-lat-7420',
    userName: 'Muhammad Zeeshan',
    userCity: 'Lahore',
    rating: 5,
    comment: 'Received the Dell Latitude 7420 in 100% pristine condition with original Type-C charger. Battery backup easily lasts 6+ hours. Highly recommend Zentor Marketplace!',
    date: '2026-08-10',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    productId: 'apple-macbook-pro-m2',
    userName: 'Hamza Farooq',
    userCity: 'Karachi',
    rating: 5,
    comment: 'The M2 Pro MacBook is lightning fast. Dispatched on the same day and delivered safely via TCS with insurance. 10/10 service on Zentor.',
    date: '2026-08-12',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    productId: 'samsung-s24-ultra',
    userName: 'Bilal Khan',
    userCity: 'Islamabad',
    rating: 5,
    comment: 'Titanium build feels extraordinary. Verified brand new with official seal. COD option gave full peace of mind.',
    date: '2026-08-14',
    verifiedPurchase: true
  },
  {
    id: 'rev-4',
    productId: 'sony-wh1000xm5',
    userName: 'Usman Ali',
    userCity: 'Rawalpindi',
    rating: 5,
    comment: 'Noise cancellation is supernatural. Sound quality on LDAC codec is unmatched. Best price in Pakistan from Zentor.',
    date: '2026-08-15',
    verifiedPurchase: true
  }
];
