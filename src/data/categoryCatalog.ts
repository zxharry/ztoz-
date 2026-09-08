export interface CategoryAttributeOption {
  value: string;
  label: string;
}

export interface CategoryAttribute {
  key: string;
  label: string;
  type: 'text' | 'select' | 'multiselect' | 'number';
  options?: string[];
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  unit?: string;
}

export interface CategoryCatalogItem {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  description: string;
  subcategories: string[];
  allowedConditions: string[];
  attributes: CategoryAttribute[];
  suggestedVariations: string[];
}

export const ALL_CONDITIONS = [
  'Brand New',
  'Like New',
  'Used',
  'Open Box',
  'Refurbished',
  'Refurbished — Certified',
  'Imported',
  'Fresh / New'
] as const;

export const CATEGORY_CATALOG: CategoryCatalogItem[] = [
  {
    id: 'cat-fashion',
    name: 'Fashion & Clothing',
    slug: 'fashion-clothing',
    iconName: 'Shirt',
    description: 'Men’s, Women’s & Kids’ apparel, luxury garments, seasonal collections and ethnic wear',
    subcategories: [
      "Men’s Clothing",
      "Women’s Clothing",
      "Kids’ Clothing",
      "Ethnic & Traditional",
      "Western Wear",
      "Winter Jackets & Hoodies",
      "Activewear & Sportswear",
      "Innerwear & Sleepwear"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Imported'],
    suggestedVariations: ['Size', 'Color', 'Material', 'Pack Size'],
    attributes: [
      {
        key: 'gender',
        label: 'Gender / Target',
        type: 'select',
        options: ['Men', 'Women', 'Unisex', 'Boys', 'Girls', 'Baby & Toddler'],
        required: true,
        placeholder: 'Select target gender'
      },
      {
        key: 'size',
        label: 'Standard Sizing',
        type: 'select',
        options: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size', 'Custom'],
        placeholder: 'Select primary size'
      },
      {
        key: 'color',
        label: 'Primary Color',
        type: 'text',
        placeholder: 'e.g. Midnight Black, Navy Blue, Crimson Red'
      },
      {
        key: 'material',
        label: 'Material',
        type: 'text',
        placeholder: 'e.g. 100% Combed Cotton, Linen Blend, Fleece'
      },
      {
        key: 'fabric',
        label: 'Fabric Type',
        type: 'select',
        options: ['Cotton', 'Lawn', 'Chiffon', 'Silk', 'Denim', 'Polyester', 'Wool', 'Linen', 'Rayon', 'Velvet', 'Other'],
        placeholder: 'Select fabric'
      },
      {
        key: 'pattern',
        label: 'Pattern / Print',
        type: 'select',
        options: ['Solid / Plain', 'Striped', 'Plaid / Checked', 'Floral', 'Embroidered', 'Graphic Print', 'Printed', 'Textured'],
        placeholder: 'Select pattern'
      },
      {
        key: 'fit',
        label: 'Fit Style',
        type: 'select',
        options: ['Regular Fit', 'Slim Fit', 'Oversized', 'Relaxed Fit', 'Skinny', 'Tailored', 'Loose Fit'],
        placeholder: 'Select fit type'
      },
      {
        key: 'sleeveType',
        label: 'Sleeve Type',
        type: 'select',
        options: ['Full Sleeve', 'Half Sleeve', 'Short Sleeve', 'Sleeveless', '3/4th Sleeve', 'Roll-up Sleeve'],
        placeholder: 'Select sleeve style'
      },
      {
        key: 'season',
        label: 'Season',
        type: 'select',
        options: ['Summer', 'Winter', 'Spring', 'Autumn', 'All-Season'],
        placeholder: 'Select season'
      }
    ]
  },
  {
    id: 'cat-beauty',
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    iconName: 'Sparkles',
    description: 'Dermatology skincare, luxury perfumes, cosmetics, haircare & grooming',
    subcategories: [
      "Skincare",
      "Haircare",
      "Makeup & Cosmetics",
      "Perfumes & Fragrances",
      "Bath & Body Care",
      "Men's Grooming & Shaving",
      "Sun Protection & SPF",
      "Oral Care"
    ],
    allowedConditions: ['Brand New', 'Fresh / New'],
    suggestedVariations: ['Shade', 'Size/Volume', 'Flavor', 'Pack Size'],
    attributes: [
      {
        key: 'productType',
        label: 'Product Type',
        type: 'text',
        placeholder: 'e.g. Facial Serum, Matte Lipstick, Eau De Parfum',
        required: true
      },
      {
        key: 'skinHairType',
        label: 'Skin / Hair Type',
        type: 'select',
        options: ['All Skin Types', 'Oily Skin', 'Dry Skin', 'Combination Skin', 'Sensitive Skin', 'Normal Skin', 'Dry & Damaged Hair', 'Color-Treated Hair'],
        placeholder: 'Select target skin/hair type'
      },
      {
        key: 'sizeVolume',
        label: 'Size / Volume',
        type: 'text',
        placeholder: 'e.g. 50ml, 100ml, 250g, 3.5oz'
      },
      {
        key: 'ingredients',
        label: 'Key Active Ingredients',
        type: 'text',
        placeholder: 'e.g. Hyaluronic Acid 2%, Niacinamide, Vitamin C, Organic Argan Oil'
      },
      {
        key: 'fragrance',
        label: 'Fragrance / Scent Notes',
        type: 'text',
        placeholder: 'e.g. Floral Jasmine & Amber, Fresh Citrus, Woody Vanilla, Unscented'
      },
      {
        key: 'shade',
        label: 'Color Shade / Tone',
        type: 'text',
        placeholder: 'e.g. Nude Beige #02, Ruby Red #18, Warm Honey'
      },
      {
        key: 'suitableFor',
        label: 'Suitable For',
        type: 'select',
        options: ['Unisex', 'Women', 'Men', 'Teenagers', 'Baby & Sensitive'],
        placeholder: 'Select target demographic'
      },
      {
        key: 'expiryDate',
        label: 'Expiry / Shelf Life',
        type: 'text',
        placeholder: 'e.g. 24 Months from MFD / Dec 2027'
      }
    ]
  },
  {
    id: 'cat-electronics',
    name: 'Electronics',
    slug: 'electronics',
    iconName: 'Cpu',
    description: 'Consumer electronics, smart devices, audio systems, wearables, home entertainment and cameras',
    subcategories: [
      "Audio & Headphones",
      "Smartwatches & Wearables",
      "Cameras & Photography",
      "Television & Home Theater",
      "Gaming Consoles & Gear",
      "Power Banks & Chargers",
      "Smart Home Automation",
      "Drones & Action Cams"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Refurbished — Certified', 'Used', 'Imported'],
    suggestedVariations: ['Color', 'Storage', 'Connectivity', 'Model'],
    attributes: [
      {
        key: 'color',
        label: 'Color',
        type: 'text',
        placeholder: 'e.g. Matte Black, Arctic Silver, Space Gray'
      },
      {
        key: 'displaySize',
        label: 'Display Size / Screen',
        type: 'text',
        placeholder: 'e.g. 1.43" AMOLED, 55" OLED 4K, 6.7"'
      },
      {
        key: 'processor',
        label: 'Chipset / Processor',
        type: 'text',
        placeholder: 'e.g. Apple H2, Qualcomm S5 Gen 2, MediaTek'
      },
      {
        key: 'ram',
        label: 'RAM / Memory',
        type: 'text',
        placeholder: 'e.g. 2GB, 4GB, 8GB'
      },
      {
        key: 'storage',
        label: 'Internal Storage',
        type: 'text',
        placeholder: 'e.g. 16GB, 32GB, 64GB, 128GB'
      },
      {
        key: 'battery',
        label: 'Battery Life / Capacity',
        type: 'text',
        placeholder: 'e.g. 5000 mAh, Up to 36 Hours, Fast Charging 65W'
      },
      {
        key: 'connectivity',
        label: 'Connectivity',
        type: 'select',
        options: ['Bluetooth 5.3 + Wi-Fi 6', 'Bluetooth Only', 'Wi-Fi Only', 'Wireless 2.4GHz + Bluetooth', 'Wired USB-C / 3.5mm', 'Cellular LTE / 5G'],
        placeholder: 'Select connectivity type'
      },
      {
        key: 'os',
        label: 'Operating System / Firmware',
        type: 'text',
        placeholder: 'e.g. Android TV, WearOS, Proprietary RTOS, Apple iOS'
      }
    ]
  },
  {
    id: 'cat-computers',
    name: 'Computers & Accessories',
    slug: 'computers-accessories',
    iconName: 'Laptop',
    description: 'High-performance laptops, desktop workstations, monitors, PC components and peripherals',
    subcategories: [
      "Business Laptops",
      "Gaming Laptops",
      "Ultrabooks & 2-in-1",
      "Desktop PCs & All-in-One",
      "Monitors & Displays",
      "PC Hardware & Components",
      "Keyboards & Mice",
      "External Storage & SSDs",
      "Networking & Routers"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Refurbished — Certified', 'Used', 'Imported'],
    suggestedVariations: ['Processor', 'RAM', 'Storage', 'Color'],
    attributes: [
      {
        key: 'processor',
        label: 'Processor (CPU)',
        type: 'text',
        required: true,
        placeholder: 'e.g. Intel Core i7-13700H, AMD Ryzen 7 7840HS, Apple M3 Pro'
      },
      {
        key: 'ram',
        label: 'RAM Capacity & Type',
        type: 'text',
        required: true,
        placeholder: 'e.g. 16GB DDR5 5600MHz, 32GB Unified Memory'
      },
      {
        key: 'storage',
        label: 'Storage Drive (SSD/HDD)',
        type: 'text',
        required: true,
        placeholder: 'e.g. 512GB PCIe 4.0 NVMe SSD, 1TB M.2 SSD'
      },
      {
        key: 'displaySize',
        label: 'Screen Size & Resolution',
        type: 'text',
        placeholder: 'e.g. 15.6" Full HD 144Hz, 14" 2.8K OLED 120Hz'
      },
      {
        key: 'graphics',
        label: 'Dedicated Graphics (GPU)',
        type: 'text',
        placeholder: 'e.g. NVIDIA GeForce RTX 4060 8GB, Intel Iris Xe'
      },
      {
        key: 'os',
        label: 'Operating System',
        type: 'select',
        options: ['Windows 11 Pro', 'Windows 11 Home', 'macOS Sonoma', 'macOS Sequoia', 'Linux Ubuntu', 'ChromeOS', 'DOS / FreeDOS'],
        placeholder: 'Select OS'
      },
      {
        key: 'ports',
        label: 'Ports & I/O',
        type: 'text',
        placeholder: 'e.g. 2x Thunderbolt 4, HDMI 2.1, SD Card, 3.5mm Jack'
      },
      {
        key: 'battery',
        label: 'Battery & Charger',
        type: 'text',
        placeholder: 'e.g. 86Wh Battery, 130W Type-C Fast Adapter'
      }
    ]
  },
  {
    id: 'cat-mobile',
    name: 'Mobile Phones & Tablets',
    slug: 'mobile-phones-tablets',
    iconName: 'Smartphone',
    description: 'Flagship smartphones, budget devices, tablets, iPads, styluses and mobile accessories',
    subcategories: [
      "Smartphones",
      "Tablets & iPads",
      "Feature Phones",
      "Mobile Cases & Covers",
      "Screen Protectors",
      "Chargers & Wireless Docks",
      "Stylus Pens",
      "Mounts & Stands"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Refurbished — Certified', 'Used', 'Imported'],
    suggestedVariations: ['Storage', 'Color', 'PTA Status', 'RAM'],
    attributes: [
      {
        key: 'os',
        label: 'Mobile Operating System',
        type: 'select',
        options: ['iOS (Apple)', 'Android 14 / One UI', 'Android 13', 'HarmonyOS', 'iPadOS'],
        placeholder: 'Select OS'
      },
      {
        key: 'screenSize',
        label: 'Display Screen Size',
        type: 'text',
        placeholder: 'e.g. 6.7" Super Retina XDR OLED, 11" Liquid Retina'
      },
      {
        key: 'camera',
        label: 'Camera System',
        type: 'text',
        placeholder: 'e.g. Triple 48MP + 12MP + 12MP with 5x Telephoto'
      },
      {
        key: 'battery',
        label: 'Battery Capacity & Charging',
        type: 'text',
        placeholder: 'e.g. 5000 mAh with 45W Fast Charging'
      },
      {
        key: 'storage',
        label: 'Internal Storage',
        type: 'select',
        options: ['64GB', '128GB', '256GB', '512GB', '1TB'],
        placeholder: 'Select storage'
      },
      {
        key: 'ram',
        label: 'RAM',
        type: 'select',
        options: ['4GB', '6GB', '8GB', '12GB', '16GB'],
        placeholder: 'Select RAM'
      },
      {
        key: 'simType',
        label: 'SIM Slot Configuration',
        type: 'select',
        options: ['Dual Physical SIM', 'Nano-SIM + eSIM', 'Dual eSIM', 'Single Physical SIM'],
        placeholder: 'Select SIM configuration'
      },
      {
        key: 'ptaStatus',
        label: 'PTA Status (Pakistan Compliance)',
        type: 'select',
        options: ['PTA Approved (Official Tax Paid)', 'Non-PTA (Factory Sim-Locked)', 'JV / Gevey', 'Non-PTA Active 60 Days'],
        placeholder: 'Select PTA tax status'
      }
    ]
  },
  {
    id: 'cat-home',
    name: 'Home & Living',
    slug: 'home-living',
    iconName: 'Home',
    description: 'Modern home decor, lighting, luxury bedding, storage, rugs and organizing solutions',
    subcategories: [
      "Home Decor & Wall Art",
      "Lighting & Lamps",
      "Bedding & Comforters",
      "Rugs & Carpets",
      "Curtains & Blinds",
      "Storage & Organization",
      "Bathroom Accessories",
      "Cushions & Throws"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Imported'],
    suggestedVariations: ['Color', 'Dimensions', 'Material', 'Style'],
    attributes: [
      {
        key: 'material',
        label: 'Primary Material',
        type: 'text',
        placeholder: 'e.g. Solid Sheesham Wood, Wrought Iron, Ceramic, Velvet'
      },
      {
        key: 'color',
        label: 'Color / Finish',
        type: 'text',
        placeholder: 'e.g. Warm Walnut, Matte Black, Brushed Brass, Ivory'
      },
      {
        key: 'dimensions',
        label: 'Dimensions (L × W × H)',
        type: 'text',
        placeholder: 'e.g. 120cm × 60cm × 75cm or 48" × 24" × 30"'
      },
      {
        key: 'weight',
        label: 'Net Weight',
        type: 'text',
        placeholder: 'e.g. 4.5 kg'
      },
      {
        key: 'shape',
        label: 'Shape',
        type: 'select',
        options: ['Rectangular', 'Round', 'Square', 'Oval', 'Geometric / Irregular'],
        placeholder: 'Select shape'
      },
      {
        key: 'style',
        label: 'Design Style',
        type: 'select',
        options: ['Modern Minimalist', 'Traditional / Vintage', 'Industrial', 'Scandinavian', 'Luxury Classic', 'Bohemian'],
        placeholder: 'Select aesthetic style'
      },
      {
        key: 'room',
        label: 'Recommended Room',
        type: 'select',
        options: ['Living Room', 'Bedroom', 'Dining Room', 'Home Office', 'Kitchen', 'Bathroom', 'Balcony / Patio'],
        placeholder: 'Select room'
      },
      {
        key: 'assemblyRequired',
        label: 'Assembly Required?',
        type: 'select',
        options: ['No Assembly Needed (Pre-assembled)', 'Simple DIY Tool-less Assembly', 'Full Assembly Required (Manual Included)'],
        placeholder: 'Select assembly status'
      }
    ]
  },
  {
    id: 'cat-furniture',
    name: 'Furniture',
    slug: 'furniture',
    iconName: 'Armchair',
    description: 'Sofas, ergonomic office chairs, dining sets, study desks, beds and storage wardrobes',
    subcategories: [
      "Sofas & Couches",
      "Office & Gaming Chairs",
      "Study & Work Desks",
      "Beds & Mattresses",
      "Dining Tables & Sets",
      "Wardrobes & Closets",
      "TV Consoles & Units",
      "Coffee & Side Tables"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Used'],
    suggestedVariations: ['Color', 'Material', 'Seating Capacity', 'Dimensions'],
    attributes: [
      {
        key: 'material',
        label: 'Primary Material / Wood',
        type: 'text',
        required: true,
        placeholder: 'e.g. Premium Sheesham, Oak Veneer, High-Density Foam + Velvet'
      },
      {
        key: 'dimensions',
        label: 'Dimensions (L × W × H)',
        type: 'text',
        required: true,
        placeholder: 'e.g. 84" W × 36" D × 32" H'
      },
      {
        key: 'color',
        label: 'Upholstery / Finish Color',
        type: 'text',
        placeholder: 'e.g. Emerald Green, Charcoal Grey, Natural Teak'
      },
      {
        key: 'weight',
        label: 'Product Weight',
        type: 'text',
        placeholder: 'e.g. 35 kg'
      },
      {
        key: 'seatingCapacity',
        label: 'Seating Capacity',
        type: 'select',
        options: ['1 Seater (Single Armchair)', '2 Seater (Loveseat)', '3 Seater (Standard Sofa)', '5 Seater (L-Shape Sectional)', '6 Seater', '8+ Seater'],
        placeholder: 'Select seating capacity'
      },
      {
        key: 'assemblyRequired',
        label: 'Assembly',
        type: 'select',
        options: ['Pre-assembled', 'Self-Assembly with Manual', 'Professional Carpenter Recommended'],
        placeholder: 'Select assembly requirement'
      },
      {
        key: 'roomType',
        label: 'Target Room',
        type: 'select',
        options: ['Living Room', 'Bedroom', 'Office / Workspace', 'Dining Room', 'Conference Room'],
        placeholder: 'Select room type'
      }
    ]
  },
  {
    id: 'cat-kitchen',
    name: 'Kitchen & Dining',
    slug: 'kitchen-dining',
    iconName: 'Utensils',
    description: 'Cookware sets, chef knives, culinary dinnerware, drinkware and kitchen gadgets',
    subcategories: [
      "Cookware & Pots",
      "Dinnerware & Crockery Sets",
      "Kitchen Knives & Cutlery",
      "Glassware & Drinkware",
      "Small Kitchen Gadgets",
      "Food Storage Containers",
      "Bakeware & Molds",
      "Thermos & Water Bottles"
    ],
    allowedConditions: ['Brand New', 'Fresh / New', 'Imported'],
    suggestedVariations: ['Set Size', 'Color', 'Capacity', 'Material'],
    attributes: [
      {
        key: 'material',
        label: 'Material',
        type: 'text',
        placeholder: 'e.g. Granite Non-Stick, 18/10 Stainless Steel, Borosilicate Glass'
      },
      {
        key: 'capacity',
        label: 'Capacity / Volume',
        type: 'text',
        placeholder: 'e.g. 3.5 Liters, 500ml, 12-Piece Set'
      },
      {
        key: 'color',
        label: 'Color / Coating',
        type: 'text',
        placeholder: 'e.g. Stone Speckled Grey, Rose Gold, Classic Silver'
      },
      {
        key: 'dishwasherSafe',
        label: 'Dishwasher Safe?',
        type: 'select',
        options: ['Yes - 100% Dishwasher Safe', 'Hand Wash Only Recommended', 'Not Dishwasher Safe'],
        placeholder: 'Select cleaning compatibility'
      },
      {
        key: 'microwaveSafe',
        label: 'Microwave / Oven Safe?',
        type: 'select',
        options: ['Microwave & Oven Safe', 'Microwave Safe Only', 'Not Microwave Safe', 'Induction Cooktop Compatible'],
        placeholder: 'Select heat compatibility'
      },
      {
        key: 'setQuantity',
        label: 'Pieces in Set',
        type: 'number',
        placeholder: 'e.g. 1, 6, 12, 24'
      }
    ]
  },
  {
    id: 'cat-grocery',
    name: 'Grocery & Food',
    slug: 'grocery-food',
    iconName: 'UtensilsCrossed',
    description: 'Pantry staples, gourmet snacks, organic spices, beverages, dairy and dry fruits',
    subcategories: [
      "Snacks & Confectionery",
      "Beverages & Juices",
      "Tea, Coffee & Hot Drinks",
      "Spices, Salt & Seasoning",
      "Cooking Oils & Ghee",
      "Rice, Flours & Grains",
      "Dry Fruits & Nuts",
      "Breakfast Cereals & Jams"
    ],
    allowedConditions: ['Fresh / New', 'Brand New'],
    suggestedVariations: ['Weight', 'Flavor', 'Pack Size', 'Dietary Type'],
    attributes: [
      {
        key: 'foodType',
        label: 'Food Category / Type',
        type: 'text',
        required: true,
        placeholder: 'e.g. Basmati Rice, Organic Green Tea, Roasted Pistachios'
      },
      {
        key: 'weightVolume',
        label: 'Net Weight / Volume',
        type: 'text',
        required: true,
        placeholder: 'e.g. 500g, 1 kg, 5 kg, 250ml'
      },
      {
        key: 'ingredients',
        label: 'Ingredients List',
        type: 'text',
        placeholder: 'e.g. 100% Pure Ceylon Black Tea, Cardamom Extracts'
      },
      {
        key: 'flavor',
        label: 'Flavor / Variant',
        type: 'text',
        placeholder: 'e.g. Salted Caramel, Masala, Classic Original'
      },
      {
        key: 'packSize',
        label: 'Packaging Type',
        type: 'select',
        options: ['Single Pack', 'Twin Pack (2-in-1)', 'Carton / Box (Pack of 12)', 'Bulk Sack (Family Pack)', 'Tin Container', 'Vacuum Sealed Pouch'],
        placeholder: 'Select packaging'
      },
      {
        key: 'mfgDate',
        label: 'Manufacturing Date',
        type: 'text',
        placeholder: 'e.g. Jan 2026'
      },
      {
        key: 'expiryDate',
        label: 'Expiry / Best Before Date',
        type: 'text',
        required: true,
        placeholder: 'e.g. Dec 2027 or 18 Months from Production'
      },
      {
        key: 'dietaryInfo',
        label: 'Dietary & Halal Certifications',
        type: 'select',
        options: ['100% Halal Certified', 'Organic & Non-GMO', 'Gluten-Free', 'Sugar-Free / Diabetic Friendly', 'Vegan / Vegetarian', 'Keto Approved'],
        placeholder: 'Select dietary status'
      }
    ]
  },
  {
    id: 'cat-health',
    name: 'Health & Wellness',
    slug: 'health-wellness',
    iconName: 'HeartPulse',
    description: 'Vitamins & dietary supplements, home medical monitors, fitness nutrition and wellness',
    subcategories: [
      "Vitamins & Dietary Supplements",
      "Protein & Workout Nutrition",
      "Blood Pressure & Glucose Monitors",
      "Pain Relief & Balms",
      "First Aid & Sanitization",
      "Herbal & Alternative Remedies",
      "Weight Management"
    ],
    allowedConditions: ['Brand New', 'Fresh / New'],
    suggestedVariations: ['Flavor', 'Pack Size', 'Dosage', 'Strength'],
    attributes: [
      {
        key: 'productType',
        label: 'Wellness Product Type',
        type: 'text',
        placeholder: 'e.g. Whey Protein Isolate, Omega-3 Fish Oil, Digital BP Monitor'
      },
      {
        key: 'formDosage',
        label: 'Form / Dosage',
        type: 'select',
        options: ['Capsules', 'Tablets', 'Powder', 'Liquid Drops', 'Gummies', 'Effervescent Tablets', 'Ointment / Gel'],
        placeholder: 'Select form'
      },
      {
        key: 'netQuantity',
        label: 'Net Quantity / Count',
        type: 'text',
        placeholder: 'e.g. 60 Softgels, 2 lbs (907g), 100 Tablets'
      },
      {
        key: 'expiryDate',
        label: 'Expiry Date',
        type: 'text',
        placeholder: 'e.g. 08/2028'
      },
      {
        key: 'targetAudience',
        label: 'Target Demographic',
        type: 'select',
        options: ['Adults (Men & Women)', 'Adult Men Only', 'Adult Women Only', 'Seniors / 50+', 'Athletes & Bodybuilders', 'Kids / Pediatric'],
        placeholder: 'Select target group'
      },
      {
        key: 'certifications',
        label: 'Certifications',
        type: 'text',
        placeholder: 'e.g. GMP Certified, Halal Certified, Lab Tested'
      }
    ]
  },
  {
    id: 'cat-baby',
    name: 'Baby & Kids',
    slug: 'baby-kids',
    iconName: 'Baby',
    description: 'Baby clothing, gentle skincare, diapers, nursery furniture, strollers and feeding essentials',
    subcategories: [
      "Baby Clothing & Rompers",
      "Diapers & Wipes",
      "Feeding Bottles & Pacifiers",
      "Baby Bath & Skincare",
      "Strollers, Prams & Car Seats",
      "Nursery Furniture & Cribs",
      "Baby Safety & Monitors"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Imported'],
    suggestedVariations: ['Size / Age', 'Color', 'Pack Size'],
    attributes: [
      {
        key: 'ageRange',
        label: 'Target Age Range',
        type: 'select',
        options: ['Newborn (0-3 Months)', 'Infant (3-6 Months)', '6-12 Months', '1-2 Years', '2-4 Years', '4-7 Years', '8+ Years'],
        required: true,
        placeholder: 'Select age range'
      },
      {
        key: 'gender',
        label: 'Gender',
        type: 'select',
        options: ['Unisex Baby', 'Baby Boy', 'Baby Girl'],
        placeholder: 'Select gender'
      },
      {
        key: 'material',
        label: 'Safety Material',
        type: 'text',
        placeholder: 'e.g. 100% Organic Cotton, BPA-Free Food Grade Silicone'
      },
      {
        key: 'safetyCertifications',
        label: 'Safety Certifications',
        type: 'text',
        placeholder: 'e.g. Dermatologically Tested, Pediatrician Approved'
      },
      {
        key: 'washable',
        label: 'Machine Washable?',
        type: 'select',
        options: ['Yes - Machine Washable', 'Hand Wash Gentle Only', 'Wipe Clean Only'],
        placeholder: 'Select washing instructions'
      }
    ]
  },
  {
    id: 'cat-sports',
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    iconName: 'Dumbbell',
    description: 'Cricket gear, football kits, gym dumbbells, camping gear, cycling and fitness apparel',
    subcategories: [
      "Cricket Bats & Gear",
      "Gym Dumbbells & Weights",
      "Football & Team Sports",
      "Cycling & Bicycles",
      "Camping & Outdoor Hiking",
      "Badminton, Tennis & Padel",
      "Sports Water Bottles & Gear Bags"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Used', 'Imported'],
    suggestedVariations: ['Size / Weight', 'Color', 'Material', 'Skill Level'],
    attributes: [
      {
        key: 'sportType',
        label: 'Sport Discipline',
        type: 'select',
        options: ['Cricket', 'Gym & Fitness', 'Football / Soccer', 'Running / Athletics', 'Cycling', 'Badminton', 'Tennis', 'Camping / Hiking', 'Swimming', 'Martial Arts'],
        required: true,
        placeholder: 'Select sport type'
      },
      {
        key: 'size',
        label: 'Size / Weight / Spec',
        type: 'text',
        placeholder: 'e.g. Bat Size 6 / Short Handle, 20 kg Pair, Size 5 Ball'
      },
      {
        key: 'material',
        label: 'Construction Material',
        type: 'text',
        placeholder: 'e.g. Grade 1 English Willow, Cast Iron Polyurethane Coated, Carbon Fiber'
      },
      {
        key: 'color',
        label: 'Colorway',
        type: 'text',
        placeholder: 'e.g. Fluorescent Lime, Navy / Silver'
      },
      {
        key: 'skillLevel',
        label: 'Target Skill Level',
        type: 'select',
        options: ['Beginner / Entry-Level', 'Intermediate', 'Professional / Tournament Grade', 'All Skill Levels'],
        placeholder: 'Select skill level'
      },
      {
        key: 'gender',
        label: 'Target Demographic',
        type: 'select',
        options: ['Unisex Adults', 'Men', 'Women', 'Youth / Junior'],
        placeholder: 'Select target group'
      }
    ]
  },
  {
    id: 'cat-automotive',
    name: 'Automotive',
    slug: 'automotive',
    iconName: 'Car',
    description: 'Car detailing, dash cameras, LED headlights, bike accessories, tools and engine care',
    subcategories: [
      "Car Detailing & Wash Care",
      "Car Electronics & Dash Cams",
      "LED Headlights & Bulbs",
      "Motorcycle Helmets & Gear",
      "Car Interior Seat Covers & Mats",
      "Engine Oils & Lubricants",
      "Tire Care & Inflators",
      "Emergency Roadside Kits"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Used', 'Open Box', 'Refurbished', 'Imported'],
    suggestedVariations: ['Vehicle Compatibility', 'Color / Finish', 'Model Year', 'Size'],
    attributes: [
      {
        key: 'vehicleType',
        label: 'Vehicle Compatibility',
        type: 'select',
        options: ['Car / Sedan / SUV', 'Motorcycle / Bike', 'Commercial Truck / Van', 'Universal Fit'],
        required: true,
        placeholder: 'Select vehicle type'
      },
      {
        key: 'make',
        label: 'Make / Manufacturer',
        type: 'text',
        placeholder: 'e.g. Toyota, Honda, Suzuki, Universal'
      },
      {
        key: 'model',
        label: 'Compatible Car Models',
        type: 'text',
        placeholder: 'e.g. Civic, Corolla, Yaris, Swift, All Vehicles'
      },
      {
        key: 'year',
        label: 'Model Years',
        type: 'text',
        placeholder: 'e.g. 2018-2024 or Universal'
      },
      {
        key: 'partNumber',
        label: 'OEM / Part Number',
        type: 'text',
        placeholder: 'e.g. 90915-YZZE1'
      },
      {
        key: 'material',
        label: 'Material / Formulation',
        type: 'text',
        placeholder: 'e.g. Ceramic Coated, Aviation Aluminum, Synthetic 5W-30'
      }
    ]
  },
  {
    id: 'cat-books',
    name: 'Books & Stationery',
    slug: 'books-stationery',
    iconName: 'BookOpen',
    description: 'Bestselling novels, educational books, fine pens, art supplies and desk organizers',
    subcategories: [
      "Novels & Fiction",
      "Business & Self-Help",
      "Islamic & History Literature",
      "School & University Textbooks",
      "Executive Notebooks & Planners",
      "Luxury Pens & Writing Supplies",
      "Art, Painting & Craft Supplies"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Used'],
    suggestedVariations: ['Format', 'Language', 'Edition'],
    attributes: [
      {
        key: 'author',
        label: 'Author / Creator',
        type: 'text',
        required: true,
        placeholder: 'e.g. James Clear, Morgan Housel, Yuval Noah Harari'
      },
      {
        key: 'publisher',
        label: 'Publisher',
        type: 'text',
        placeholder: 'e.g. Penguin Random House, Oxford University Press'
      },
      {
        key: 'isbn',
        label: 'ISBN / Barcode',
        type: 'text',
        placeholder: 'e.g. 978-0735211292'
      },
      {
        key: 'language',
        label: 'Language',
        type: 'select',
        options: ['English', 'Urdu', 'Arabic', 'Bilingual', 'Other'],
        required: true,
        placeholder: 'Select language'
      },
      {
        key: 'edition',
        label: 'Edition',
        type: 'text',
        placeholder: 'e.g. 1st Edition, Revised 2025 Edition'
      },
      {
        key: 'format',
        label: 'Book Format',
        type: 'select',
        options: ['Paperback', 'Hardcover', 'Deluxe Collector Edition', 'Spiral Bound', 'Box Set'],
        required: true,
        placeholder: 'Select format'
      },
      {
        key: 'numberOfPages',
        label: 'Number of Pages',
        type: 'number',
        placeholder: 'e.g. 320'
      }
    ]
  },
  {
    id: 'cat-jewelry',
    name: 'Jewelry & Watches',
    slug: 'jewelry-watches',
    iconName: 'Gem',
    description: 'Fine 18k/22k gold and silver jewelry, luxury Swiss/Japanese watches and gemstones',
    subcategories: [
      "Men's Luxury Watches",
      "Women's Fashion Watches",
      "Gold & Silver Rings",
      "Necklaces & Pendants",
      "Bracelets & Bangles",
      "Earrings & Studs",
      "Traditional Bridal Sets"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Imported'],
    suggestedVariations: ['Metal Type', 'Size', 'Dial Color', 'Gemstone'],
    attributes: [
      {
        key: 'material',
        label: 'Main Material',
        type: 'text',
        placeholder: 'e.g. 925 Sterling Silver, 18K Gold Plated, 316L Stainless Steel'
      },
      {
        key: 'metalType',
        label: 'Metal Type',
        type: 'select',
        options: ['925 Sterling Silver', '24K Solid Gold', '22K Gold', '18K Gold', 'Stainless Steel', 'Rose Gold', 'Titanium', 'Brass / Alloy'],
        placeholder: 'Select metal'
      },
      {
        key: 'gemstone',
        label: 'Gemstone / Inlay',
        type: 'select',
        options: ['Natural Diamond', 'Moissanite', 'Zirconia / CZ Crystals', 'Emerald', 'Ruby', 'Sapphire', 'Pearl', 'None / Plain Metal'],
        placeholder: 'Select gemstone'
      },
      {
        key: 'color',
        label: 'Color / Polish',
        type: 'text',
        placeholder: 'e.g. Two-Tone Gold & Silver, Rose Gold, Platinum Shine'
      },
      {
        key: 'size',
        label: 'Ring Size / Chain Length',
        type: 'text',
        placeholder: 'e.g. US 7, US 8, 18" Chain, 40mm Dial'
      },
      {
        key: 'gender',
        label: 'Target Gender',
        type: 'select',
        options: ['Men', 'Women', 'Unisex', 'Couples Pair'],
        placeholder: 'Select target gender'
      },
      {
        key: 'watchMovement',
        label: 'Watch Movement (If Watch)',
        type: 'select',
        options: ['Japanese Quartz Movement', 'Swiss Automatic Mechanical', 'Solar Powered', 'Digital Chronograph', 'N/A (Jewelry)'],
        placeholder: 'Select movement'
      },
      {
        key: 'waterResistance',
        label: 'Water Resistance Depth',
        type: 'select',
        options: ['3 ATM / 30 Meters (Splash Proof)', '5 ATM / 50 Meters', '10 ATM / 100 Meters (Swimming)', '20 ATM / 200 Meters (Diving)', 'Not Water Resistant'],
        placeholder: 'Select water resistance'
      }
    ]
  },
  {
    id: 'cat-tools',
    name: 'Tools & Hardware',
    slug: 'tools-hardware',
    iconName: 'Wrench',
    description: 'Cordless power drills, heavy-duty hand tools, socket sets, electrical and measuring equipment',
    subcategories: [
      "Cordless Power Drills & Drivers",
      "Hand Tool Toolkits & Screwdrivers",
      "Measuring Tapes & Laser Levels",
      "Wrenches, Pliers & Sockets",
      "Electrical & Soldering Equipment",
      "Fasteners, Screws & Hardware",
      "Safety Helmets, Gloves & Vests"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Imported'],
    suggestedVariations: ['Voltage / Power', 'Kit Size', 'Material'],
    attributes: [
      {
        key: 'toolType',
        label: 'Tool Classification',
        type: 'text',
        placeholder: 'e.g. Brushless Impact Drill, 108-Piece Socket Wrench Set'
      },
      {
        key: 'powerSource',
        label: 'Power Source',
        type: 'select',
        options: ['20V Lithium-ion Battery', 'Corded Electric 220V', 'Manual Hand Powered', 'Pneumatic / Air'],
        placeholder: 'Select power source'
      },
      {
        key: 'voltageWattage',
        label: 'Voltage / Wattage / RPM',
        type: 'text',
        placeholder: 'e.g. 20V Max / 650W / 0-2000 RPM'
      },
      {
        key: 'material',
        label: 'Material / Alloy',
        type: 'text',
        placeholder: 'e.g. Chrome Vanadium Steel (Cr-V), Tungsten Carbide'
      },
      {
        key: 'weight',
        label: 'Total Weight',
        type: 'text',
        placeholder: 'e.g. 2.8 kg (with case)'
      },
      {
        key: 'safetyRating',
        label: 'Safety Certification',
        type: 'text',
        placeholder: 'e.g. CE Certified, UL Listed, IP54 Water Resistant'
      }
    ]
  },
  {
    id: 'cat-pets',
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    iconName: 'Dog',
    description: 'Cat & dog food, interactive toys, orthopedic pet beds, leashes and grooming hygiene',
    subcategories: [
      "Cat Food & Treats",
      "Dog Food & Chews",
      "Cat Litter & Trays",
      "Pet Beds & Carriers",
      "Interactive Pet Toys",
      "Collars, Leashes & Harnesses",
      "Pet Shampoos & Grooming"
    ],
    allowedConditions: ['Brand New', 'Fresh / New'],
    suggestedVariations: ['Size / Weight', 'Flavor', 'Pet Type', 'Pack Size'],
    attributes: [
      {
        key: 'petType',
        label: 'Pet Specie',
        type: 'select',
        options: ['Cat / Kitten', 'Dog / Puppy', 'Birds & Parrots', 'Fish & Aquatic', 'Rabbits & Small Animals'],
        required: true,
        placeholder: 'Select pet species'
      },
      {
        key: 'productType',
        label: 'Product Category',
        type: 'text',
        placeholder: 'e.g. Grain-Free Dry Kibble, Plush Donut Bed, Retractable Leash'
      },
      {
        key: 'size',
        label: 'Size / Dimension',
        type: 'select',
        options: ['Small / Puppy / Kitten', 'Medium', 'Large', 'Extra Large (XL)', 'Universal'],
        placeholder: 'Select size'
      },
      {
        key: 'flavor',
        label: 'Flavor / Recipe',
        type: 'text',
        placeholder: 'e.g. Real Salmon & Tuna, Roasted Chicken & Rice, Beef & Liver'
      },
      {
        key: 'ageRange',
        label: 'Pet Life Stage',
        type: 'select',
        options: ['Kitten / Puppy (0-12 Months)', 'Adult (1-7 Years)', 'Senior (7+ Years)', 'All Life Stages'],
        placeholder: 'Select life stage'
      }
    ]
  },
  {
    id: 'cat-toys',
    name: 'Toys & Games',
    slug: 'toys-games',
    iconName: 'Gamepad2',
    description: 'Educational STEM toys, RC cars, board games, building blocks, action figures and dolls',
    subcategories: [
      "Building Blocks & LEGO Sets",
      "Remote Control (RC) Cars & Drones",
      "Board Games & Puzzles",
      "Action Figures & Collectibles",
      "Dolls & Dollhouses",
      "STEM Educational Kits",
      "Outdoor Ride-On Toys"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Imported'],
    suggestedVariations: ['Theme / Character', 'Color', 'Age Group'],
    attributes: [
      {
        key: 'ageRange',
        label: 'Recommended Age',
        type: 'select',
        options: ['1-3 Years', '3-5 Years', '6-8 Years', '8-12 Years', '12+ Years & Adults', 'All Ages'],
        required: true,
        placeholder: 'Select recommended age'
      },
      {
        key: 'material',
        label: 'Material & Safety',
        type: 'text',
        placeholder: 'e.g. Non-Toxic ABS Plastic, Natural Wood with Safe Water Paints'
      },
      {
        key: 'batteryRequired',
        label: 'Battery Required?',
        type: 'select',
        options: ['No Batteries Needed', 'Rechargeable Battery Included', 'Requires AA / AAA Batteries (Not Included)'],
        placeholder: 'Select battery requirement'
      },
      {
        key: 'playerCount',
        label: 'Player Count (For Games)',
        type: 'text',
        placeholder: 'e.g. 1 Player, 2-6 Players, Team Game'
      },
      {
        key: 'characterTheme',
        label: 'Character / Franchise Theme',
        type: 'text',
        placeholder: 'e.g. Marvel Avengers, Transformers, Anime, Disney, Original'
      }
    ]
  },
  {
    id: 'cat-shoes',
    name: 'Shoes & Bags',
    slug: 'shoes-bags',
    iconName: 'Footprints',
    description: 'Running sneakers, leather formal shoes, luxury handbags, travel luggage and backpacks',
    subcategories: [
      "Men's Running Sneakers",
      "Men's Leather Dress Shoes",
      "Women's Heels & Flats",
      "Women's Luxury Handbags",
      "Leather Wallets & Cardholders",
      "Travel Luggage & Suitcases",
      "Laptop Backpacks & Rucksacks"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Imported'],
    suggestedVariations: ['Shoe Size', 'Color', 'Material', 'Bag Capacity'],
    attributes: [
      {
        key: 'shoeBagType',
        label: 'Product Type',
        type: 'text',
        placeholder: 'e.g. Breathable Athletic Sneaker, Leather Tote Bag, 28" Hard-shell Luggage'
      },
      {
        key: 'size',
        label: 'Size (EU / US)',
        type: 'text',
        placeholder: 'e.g. EU 42 / US 9, 30L Backpack, One Size'
      },
      {
        key: 'color',
        label: 'Colorway',
        type: 'text',
        placeholder: 'e.g. Triple White, Camel Tan, Matte Graphite'
      },
      {
        key: 'upperMaterial',
        label: 'Upper / Outer Material',
        type: 'select',
        options: ['Full Grain Genuine Leather', 'Breathable Flyknit Mesh', 'Waterproof Oxford Canvas', 'Polycarbonate Hard-shell', 'Faux Leather / PU', 'Suede'],
        placeholder: 'Select outer material'
      },
      {
        key: 'soleLining',
        label: 'Sole / Inner Lining',
        type: 'text',
        placeholder: 'e.g. Cushioned EVA Air Sole, Memory Foam Insole'
      },
      {
        key: 'closureType',
        label: 'Closure Type',
        type: 'select',
        options: ['Lace-Up', 'Slip-On / Loafer', 'Zipper with TSA Lock', 'Magnetic Snap Button', 'Buckle'],
        placeholder: 'Select closure'
      },
      {
        key: 'gender',
        label: 'Target Gender',
        type: 'select',
        options: ['Men', 'Women', 'Unisex', 'Kids'],
        placeholder: 'Select target gender'
      }
    ]
  },
  {
    id: 'cat-appliances',
    name: 'Appliances',
    slug: 'appliances',
    iconName: 'Tv',
    description: 'Inverter air conditioners, double-door refrigerators, washing machines, microwaves and blenders',
    subcategories: [
      "Inverter Air Conditioners (AC)",
      "Refrigerators & Deep Freezers",
      "Automatic Washing Machines",
      "Microwave & Baking Ovens",
      "Kitchen Blenders & Air Fryers",
      "Vacuum Cleaners & Steamers",
      "Water Dispensers & Purifiers"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Refurbished — Certified', 'Imported'],
    suggestedVariations: ['Capacity / Size', 'Color / Finish', 'Inverter Tech'],
    attributes: [
      {
        key: 'applianceType',
        label: 'Appliance Category',
        type: 'text',
        required: true,
        placeholder: 'e.g. 1.5 Ton T3 Inverter AC, 5.5L Digital Air Fryer'
      },
      {
        key: 'powerConsumption',
        label: 'Power / Wattage',
        type: 'text',
        placeholder: 'e.g. 1400W, 1200 BTU, Low Voltage Operation'
      },
      {
        key: 'capacity',
        label: 'Capacity / Volume',
        type: 'text',
        placeholder: 'e.g. 1.5 Ton, 380 Liters, 9 kg Load, 25L'
      },
      {
        key: 'energyRating',
        label: 'Energy Efficiency Rating',
        type: 'select',
        options: ['5-Star Energy Saver (Up to 75% Energy Saving)', '4-Star Energy Efficient', 'T3 Dual Inverter Rating', 'Standard Efficiency'],
        placeholder: 'Select energy rating'
      },
      {
        key: 'inverterTech',
        label: 'Inverter Technology?',
        type: 'select',
        options: ['Yes - Full DC Inverter Technology', 'Conventional / Non-Inverter'],
        placeholder: 'Select inverter status'
      },
      {
        key: 'voltage',
        label: 'Operating Voltage',
        type: 'text',
        placeholder: 'e.g. 220-240V / 50Hz (Stabilizer-Free Operation 150V-260V)'
      }
    ]
  },
  {
    id: 'cat-industrial',
    name: 'Industrial & Business',
    slug: 'industrial-business',
    iconName: 'Building2',
    description: 'Commercial manufacturing machinery, packaging equipment, POS printers and industrial safety',
    subcategories: [
      "Thermal POS Printers & Barcode Scanners",
      "Packaging Machines & Sealers",
      "Industrial Generators & Solar Inverters",
      "Commercial Kitchen Equipment",
      "Safety Gear & Chemical Protective Wear",
      "Pumps, Motors & Valves",
      "Material Handling & Trolleys"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Used', 'Refurbished', 'Imported'],
    suggestedVariations: ['Capacity', 'Power Rating', 'Model'],
    attributes: [
      {
        key: 'industryType',
        label: 'Target Industry',
        type: 'select',
        options: ['Retail & Hospitality POS', 'Manufacturing & Warehousing', 'Solar & Renewable Energy', 'Commercial Food Service', 'Textile & Garments', 'Healthcare & Labs'],
        placeholder: 'Select industry'
      },
      {
        key: 'heavyDutyRating',
        label: 'Duty Cycle Rating',
        type: 'select',
        options: ['Heavy Industrial (Continuous 24/7)', 'Medium Commercial Duty', 'Light Commercial Duty'],
        placeholder: 'Select duty cycle'
      },
      {
        key: 'powerRating',
        label: 'Power / Phase Specification',
        type: 'text',
        placeholder: 'e.g. 3-Phase 380V, 5 kW Inverter, 24V DC'
      },
      {
        key: 'certifications',
        label: 'Standards & Compliance',
        type: 'text',
        placeholder: 'e.g. ISO 9001, CE Certified, OHSAS Safety'
      }
    ]
  },
  {
    id: 'cat-digital',
    name: 'Digital Products',
    slug: 'digital-products',
    iconName: 'DownloadCloud',
    description: 'Software licenses, cloud subscriptions, digital design assets, e-books and templates',
    subcategories: [
      "Software Licenses & OS Keys",
      "Antivirus & Cybersecurity Keys",
      "Design Templates & Presets",
      "E-Books & Educational Guides",
      "Website Themes & Code Plugins",
      "Gift Cards & Gaming Vouchers"
    ],
    allowedConditions: ['Brand New'],
    suggestedVariations: ['License Duration', 'Edition', 'User Count'],
    attributes: [
      {
        key: 'deliveryFormat',
        label: 'Instant Delivery Format',
        type: 'select',
        options: ['Instant License Key via Email / Dashboard', 'Digital Download Link (Zip / PDF)', 'Account Activation Voucher'],
        required: true,
        placeholder: 'Select delivery format'
      },
      {
        key: 'licenseType',
        label: 'License Duration',
        type: 'select',
        options: ['Lifetime License (Perpetual)', '1-Year Subscription', 'Monthly Subscription', 'Single-Use Key'],
        required: true,
        placeholder: 'Select license duration'
      },
      {
        key: 'compatibility',
        label: 'Platform Compatibility',
        type: 'select',
        options: ['Windows & Mac', 'Windows Only', 'Mac / iOS Only', 'Cloud / Browser Web-based', 'Multi-Platform (PC, Mobile, Tablet)'],
        placeholder: 'Select compatibility'
      },
      {
        key: 'version',
        label: 'Software / Asset Version',
        type: 'text',
        placeholder: 'e.g. v2026.1 Build, Latest Release'
      }
    ]
  },
  {
    id: 'cat-deals',
    name: 'Deals & Offers',
    slug: 'deals-offers',
    iconName: 'Tag',
    description: 'Super markdown deals, bundle packages, flash discount clearance and wholesale combos',
    subcategories: [
      "Clearance Flash Deals",
      "Bundle Combos (Buy 1 Get 1)",
      "Super Markdown Wholesale",
      "Special Festival Promotions"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Open Box', 'Refurbished', 'Fresh / New'],
    suggestedVariations: ['Bundle Combo', 'Size', 'Color'],
    attributes: [
      {
        key: 'dealType',
        label: 'Deal Classification',
        type: 'select',
        options: ['Limited-Time Flash Sale', 'Clearance Stock Liquidation', 'Value Bundle Pack', 'Flat 50% Off Promo'],
        required: true,
        placeholder: 'Select deal type'
      },
      {
        key: 'dealValidity',
        label: 'Deal Validity / Expiry',
        type: 'text',
        placeholder: 'e.g. Valid until stocks last or 72 Hours Flash'
      },
      {
        key: 'bundleDetails',
        label: 'Included Combo Items',
        type: 'text',
        placeholder: 'e.g. Includes Wireless Earbuds + Smartwatch + Protective Case'
      }
    ]
  },
  {
    id: 'cat-other',
    name: 'Other',
    slug: 'other',
    iconName: 'MoreHorizontal',
    description: 'Custom products, specialized merchandise, collectibles and miscellaneous categories',
    subcategories: [
      "Custom Made & Personalized",
      "Collectibles & Memorabilia",
      "Musical Instruments",
      "Antiques & Vintage",
      "General Miscellaneous"
    ],
    allowedConditions: ['Brand New', 'Like New', 'Used', 'Open Box', 'Refurbished', 'Imported', 'Fresh / New'],
    suggestedVariations: ['Type', 'Option', 'Color', 'Size'],
    attributes: [
      {
        key: 'itemType',
        label: 'Product Classification',
        type: 'text',
        required: true,
        placeholder: 'Specify what kind of item this is'
      },
      {
        key: 'material',
        label: 'Primary Material',
        type: 'text',
        placeholder: 'e.g. Ceramic, Handcrafted Wood, Acrylic'
      },
      {
        key: 'specifications',
        label: 'Special Specifications / Notes',
        type: 'text',
        placeholder: 'e.g. Custom engraving supported, fragile handling required'
      }
    ]
  }
];

// Helper to look up catalog item by category name (case-insensitive)
export function getCategoryCatalogItem(categoryName: string): CategoryCatalogItem {
  const match = CATEGORY_CATALOG.find(
    c => c.name.toLowerCase() === (categoryName || '').trim().toLowerCase() ||
         c.slug.toLowerCase() === (categoryName || '').trim().toLowerCase()
  );
  if (match) return match;

  // Fallback for legacy "Laptops" or tech
  if (categoryName.toLowerCase().includes('laptop') || categoryName.toLowerCase().includes('computer')) {
    return CATEGORY_CATALOG.find(c => c.id === 'cat-computers') || CATEGORY_CATALOG[3];
  }

  // Fallback to "Other"
  return CATEGORY_CATALOG[CATEGORY_CATALOG.length - 1];
}
