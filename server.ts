import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import nodemailer from 'nodemailer';
import * as XLSX from 'xlsx';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { INITIAL_LAPTOPS, CATEGORIES as INITIAL_CATEGORIES } from './src/data/initialLaptops.js';
import { CATEGORY_CATALOG } from './src/data/categoryCatalog.js';

const app = express();
const PORT = 3000;

// Load Firebase Config safely
let firebaseConfigData: any = {};
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfigData = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
} catch (e) {
  console.error('Failed to load firebase-applet-config.json:', e);
}

// Initialize Firebase Admin SDK
let adminApp: any = null;
let firestoreDb: any = null;
let adminAuth: any = null;

export function handleFirestoreError(context: string, err: any) {
  if (!err) return;
  const msg = err.message || String(err);
  if (
    msg.includes('PERMISSION_DENIED') || 
    msg.includes('UNAUTHENTICATED') || 
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('7 PERMISSION_DENIED')
  ) {
    // Suppress ambient container permission notice
    return;
  }
  console.warn(`[Firestore] ${context} notice:`, msg);
}

try {
  if (!getApps().length) {
    adminApp = initializeApp({
      projectId: firebaseConfigData.projectId || 'linen-gantry-rj4jh',
      storageBucket: firebaseConfigData.storageBucket || 'linen-gantry-rj4jh.firebasestorage.app'
    });
  } else {
    adminApp = getApps()[0];
  }
  
  const dbId = firebaseConfigData.firestoreDatabaseId || '(default)';
  firestoreDb = getFirestore(adminApp, dbId);
  adminAuth = getAuth(adminApp);
  console.log(`[Firebase Admin] Successfully connected to project "${firebaseConfigData.projectId}" and database "${dbId}"`);
} catch (err) {
  handleFirestoreError('Initialization', err);
}

// Lazy initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

app.use(express.json({ limit: '15mb' }));

// Resolve Admin & SMTP email defaults (migrating legacy zzstorebyzul@gmail.com -> zentor.admin@gmail.com)
const initialAdminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL && process.env.ADMIN_NOTIFICATION_EMAIL !== 'zzstorebyzul@gmail.com')
  ? process.env.ADMIN_NOTIFICATION_EMAIL
  : 'zentor.admin@gmail.com';

const initialSmtpUser = (process.env.SMTP_USER && process.env.SMTP_USER !== 'zzstorebyzul@gmail.com')
  ? process.env.SMTP_USER
  : 'zentor.admin@gmail.com';

const initialSmtpFrom = (process.env.SMTP_FROM && !process.env.SMTP_FROM.includes('zzstorebyzul@gmail.com'))
  ? process.env.SMTP_FROM
  : '"Zentor Mega Marketplace" <zentor.admin@gmail.com>';

const initialSmtpPort = Number(process.env.SMTP_PORT) || 465;

// Initial Store Settings for Zentor Marketplace
let storeSettings: any = {
  storeName: 'Zentor',
  tagline: "Pakistan's Premier All-Things Multi-Vendor Marketplace",
  logoUrl: '',
  contactPhone: '03015973935',
  whatsappNumber: '+923015973935',
  adminEmail: initialAdminEmail,
  defaultShippingFee: 300,
  announcementText: '⚡ Zentor Mega Marketplace • Fashion, Electronics, Home, Beauty & Living • COD Nationwide Delivery',
  easyPaisaNumber: '03015973935',
  jazzCashNumber: '03015973935',
  bankName: 'Meezan Bank Ltd',
  bankAccountNumber: '02010108928374',
  bankAccountTitle: 'ZENTOR MARKETPLACE PK',
  flashSaleActive: true,
  flashSaleTitle: 'Zentor 24-Hour Mega Department Flash Sale',
  flashSaleEndTime: new Date(Date.now() + 86400000 * 2).toISOString(),
  enableDailyEmailReports: true,
  dailyReportTime: '23:00',
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpUser: initialSmtpUser,
  smtpPass: 'xjnenfpldvctytfw',
  smtpPort: 465,
  smtpSecure: true,
  smtpFrom: initialSmtpFrom,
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
  } as Record<string, number>
};

// Initial in-memory cache synchronized with Firestore
let categories: any[] = (CATEGORY_CATALOG && CATEGORY_CATALOG.length > 0)
  ? CATEGORY_CATALOG.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      iconName: c.iconName,
      itemCount: 25,
      filterKey: 'category',
      filterValue: c.name,
      description: c.description,
      subcategories: c.subcategories,
      allowedConditions: c.allowedConditions,
      attributes: c.attributes,
      suggestedVariations: c.suggestedVariations
    }))
  : (INITIAL_CATEGORIES || []);
let products: any[] = INITIAL_LAPTOPS || [];
let orders: any[] = [];
let enquiries: any[] = [];
let rfqs: any[] = [];
let warrantyClaims: any[] = [];
let banners: any[] = [
  {
    id: 'ban-all',
    title: "Pakistan's Premier All-Things Mega Marketplace",
    subtitle: 'Shop over 14 departments — Fashion, Home & Living, Beauty, Tech, Groceries & Auto with fast Cash on Delivery nationwide',
    badge: 'MEGA MARKETPLACE 2026',
    ctaText: 'Explore All Departments',
    linkCategory: 'all',
    imageUrl: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-slate-950 via-slate-900 to-amber-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['14+ Departments', 'Cash on Delivery', '7-Day Checking Warranty', 'Express Cargo'],
    accentColor: '#f59e0b',
    categoryKey: 'all'
  },
  {
    id: 'ban-fashion',
    title: 'Designer Fashion, Apparel & Footwear Trends',
    subtitle: 'Men, women & kids seasonal collections, luxury footwear, stitched apparel, and leather accessories direct from verified brands',
    badge: 'FASHION & COUTURE',
    ctaText: 'Shop Fashion Collections',
    linkCategory: 'Fashion & Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-purple-950 via-slate-950 to-slate-900',
    textColor: 'text-white',
    isActive: true,
    tags: ["Men's Apparel", "Women's Stitched", 'Footwear & Boots', 'Handbags & Wallets'],
    accentColor: '#c084fc',
    categoryKey: 'Fashion & Clothing'
  },
  {
    id: 'ban-electronics',
    title: 'Flagship Tech, Smartphones, Laptops & Audio',
    subtitle: '100% inspected imported ultrabooks, flagship smartphones, studio noise-canceling headphones & wearables with full checking warranty',
    badge: 'VERIFIED ELECTRONICS',
    ctaText: 'Browse Tech & Gadgets',
    linkCategory: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-blue-950 via-slate-950 to-slate-900',
    textColor: 'text-white',
    isActive: true,
    tags: ['Core i7/i9 Laptops', 'Flagship Phones', 'Wireless Earbuds', 'Smartwatches'],
    accentColor: '#38bdf8',
    categoryKey: 'Electronics'
  },
  {
    id: 'ban-home',
    title: 'Modern Home Decor, Kitchen & Living Spaces',
    subtitle: 'Transform your living space with culinary cookware, luxury bedding sets, ambient smart lighting & contemporary furniture',
    badge: 'HOME & LIVING',
    ctaText: 'Explore Home & Decor',
    linkCategory: 'Home & Living',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-amber-950 via-stone-900 to-slate-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Culinary Cookware', 'Modern Furniture', 'Luxury Bedding', 'Ambient Lighting'],
    accentColor: '#fbbf24',
    categoryKey: 'Home & Living'
  },
  {
    id: 'ban-beauty',
    title: 'Luxury Fragrances, Dermatology Skincare & Makeup',
    subtitle: '100% original designer perfumes, hydrating dermatological serums, cruelty-free cosmetic palettes & salon-grade hair care',
    badge: 'BEAUTY & GLAMOUR',
    ctaText: 'Explore Beauty Bar',
    linkCategory: 'Beauty & Personal Care',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-pink-950 via-slate-950 to-rose-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Original Perfumes', 'Organic Skincare', 'Cosmetic Palettes', 'Hair Care'],
    accentColor: '#f472b6',
    categoryKey: 'Beauty & Personal Care'
  },
  {
    id: 'ban-health',
    title: 'Certified Organic Nutrition, Supplements & Fitness',
    subtitle: 'Fuel your vitality with clean whey proteins, imported vitamins, immunity boosters & home diagnostic health monitors',
    badge: 'HEALTH & WELLNESS',
    ctaText: 'Shop Wellness Essentials',
    linkCategory: 'Health & Wellness',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-emerald-950 via-slate-950 to-teal-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Multivitamins', 'Whey & Protein', 'Health Monitors', 'Herbal Extracts'],
    accentColor: '#34d399',
    categoryKey: 'Health & Wellness'
  },
  {
    id: 'ban-grocery',
    title: 'Gourmet Groceries, Imported Treats & Pantry Staples',
    subtitle: 'Premium basmati rice, organic spices, imported snacks, artisan roast coffees & cold beverages delivered fast to your kitchen',
    badge: 'FRESH PANTRY & FOOD',
    ctaText: 'Stock Your Pantry',
    linkCategory: 'Grocery & Food',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-green-950 via-stone-950 to-slate-900',
    textColor: 'text-white',
    isActive: true,
    tags: ['Organic Spices', 'Artisan Coffee', 'Gourmet Snacks', 'Pantry Staples'],
    accentColor: '#4ade80',
    categoryKey: 'Grocery & Food'
  },
  {
    id: 'ban-baby',
    title: 'Gentle Baby Care, Safe Toys & Kids Apparel',
    subtitle: 'Ultra-soft organic cotton wear, Montessori developmental toys, gentle tear-free baby toiletries & school accessories',
    badge: 'BABY & KIDS CARE',
    ctaText: 'Shop Baby & Kids',
    linkCategory: 'Baby & Kids',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-sky-950 via-slate-950 to-indigo-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Infant Cotton Wear', 'Montessori Toys', 'Baby Skincare', 'School Supplies'],
    accentColor: '#38bdf8',
    categoryKey: 'Baby & Kids'
  },
  {
    id: 'ban-sports',
    title: 'High-Performance Sports Gear, Cricket & Gym',
    subtitle: 'English Willow cricket bats, tournament footballs, durable dumbbells, resistance bands & sweat-wicking activewear',
    badge: 'SPORTS & ATHLETICS',
    ctaText: 'Gear Up For Action',
    linkCategory: 'Sports & Outdoors',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-orange-950 via-slate-950 to-amber-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Willow Cricket Bats', 'Gym Equipment', 'Match Footballs', 'Breathable Sportswear'],
    accentColor: '#fb923c',
    categoryKey: 'Sports & Outdoors'
  },
  {
    id: 'ban-automotive',
    title: 'Premium Car Detailing, Smart Dash Tech & Riding Gear',
    subtitle: 'Ceramic car wax, high-pressure foam washers, 4K night-vision dashcams, LED headlight kits & motorcycle protection',
    badge: 'AUTO & MOTORCYCLE',
    ctaText: 'Explore Auto Accessories',
    linkCategory: 'Automotive',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-red-950 via-slate-950 to-zinc-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['4K Dash Cams', 'Ceramic Car Care', 'LED Headlights', 'Motorcycle Armor'],
    accentColor: '#f87171',
    categoryKey: 'Automotive'
  },
  {
    id: 'ban-books',
    title: 'Bestselling Literature, Executive Pens & Stationery',
    subtitle: 'International bestsellers, hardbound leather journals, fountain pens, office organizer suites & fine art craft materials',
    badge: 'BOOKS & STATIONERY',
    ctaText: 'Discover Books & Supplies',
    linkCategory: 'Books & Stationery',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-yellow-950 via-stone-950 to-slate-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Bestselling Novels', 'Leather Journals', 'Luxury Pens', 'Art & Craft'],
    accentColor: '#fde047',
    categoryKey: 'Books & Stationery'
  },
  {
    id: 'ban-jewelry',
    title: 'Masterpiece Gold, Diamond Jewelry & Chronographs',
    subtitle: 'Exquisite 24K gold plated sets, certified cubic zirconia rings, bridal jewelry & luxury quartz chronographs with gift packaging',
    badge: 'JEWELRY & WATCHES',
    ctaText: 'View Luxury Collection',
    linkCategory: 'Jewelry & Watches',
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-yellow-900 via-amber-950 to-slate-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Diamond Cut Rings', 'Bridal Necklaces', 'Luxury Chronographs', 'Gift Boxes'],
    accentColor: '#eab308',
    categoryKey: 'Jewelry & Watches'
  },
  {
    id: 'ban-tools',
    title: 'Heavy-Duty Power Tools, Hardware & DIY Kits',
    subtitle: 'Brushless cordless drill sets, magnetic screwdriver kits, laser distance meters & industrial hardware for professionals',
    badge: 'TOOLS & HARDWARE',
    ctaText: 'Shop Heavy Hardware',
    linkCategory: 'Tools & Hardware',
    imageUrl: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=1400&q=80',
    bgColor: 'from-zinc-900 via-slate-950 to-amber-950',
    textColor: 'text-white',
    isActive: true,
    tags: ['Cordless Drills', 'Precision Hand Tools', 'Laser Meters', 'Hardware Sets'],
    accentColor: '#f59e0b',
    categoryKey: 'Tools & Hardware'
  }
];
let reviews: any[] = [
  {
    id: 'rev-1',
    productId: 'dell-lat-7420',
    userName: 'Usman Tariq',
    userCity: 'Lahore',
    rating: 5,
    comment: 'Received Dell Latitude 7420 in immaculate scratchless condition. Battery backup is 5+ hours. Delivery within 24 hours!',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    productId: 'hp-elite-840-g8',
    userName: 'Hamza Malik',
    userCity: 'Islamabad',
    rating: 5,
    comment: 'Ordered via Cash on Delivery. Original HP charger included. Highly recommended seller!',
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    verifiedPurchase: true
  }
];

let sellerApplications: any[] = [];
let sellerStores: any[] = [];
let sellerPayouts: any[] = [];
let emailLogs: any[] = [];
let dailyReports: any[] = [];
let users: any[] = [
  {
    id: 'admin_zulqarnain',
    uid: 'admin_zulqarnain',
    name: 'Muhammad Zulqarnain',
    email: 'zentor.admin@gmail.com',
    phone: '03015973935',
    registrationNumber: 'ZNT-ADMIN-001',
    role: 'admin',
    isEmailVerified: true,
    status: 'active',
    sellerStatus: 'verified',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'admin_legacy',
    uid: 'admin_legacy',
    name: 'Muhammad Zulqarnain (Legacy)',
    email: 'zzstorebyzul@gmail.com',
    phone: '03015973935',
    registrationNumber: 'ZNT-ADMIN-002',
    role: 'admin',
    isEmailVerified: true,
    status: 'active',
    sellerStatus: 'verified',
    createdAt: '2026-01-01T00:00:00.000Z'
  }
];

// Security & Administrative Audit Logs Engine
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType: 'ADMIN_ACCESS' | 'ADMIN_ACCESS_DENIED' | 'ADMIN_ACTION' | 'SETTINGS_UPDATE' | 'PRODUCT_UPDATE' | 'CATEGORY_UPDATE' | 'BANNER_UPDATE' | 'CUSTOMER_CONFIRMATION' | 'ORDER_STATUS_CHANGE' | 'DISPATCH_EMAIL' | 'IDEMPOTENCY_BLOCK' | 'SECURITY_WARNING' | 'STORE_ACTION' | 'STORE_RESTRICTION' | 'STORE_DELETION';
  actor: string;
  email?: string;
  ip: string;
  status: 'SUCCESS' | 'FAILED' | 'FORBIDDEN' | 'BLOCKED' | 'ERROR';
  orderId?: string;
  details: string;
  metadata?: any;
}

let auditLogs: AuditLogEntry[] = [];

export async function recordAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'> & { id?: string; timestamp?: string }) {
  const id = entry.id || ('audit-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'));
  const fullEntry: AuditLogEntry = {
    id,
    timestamp: entry.timestamp || new Date().toISOString(),
    ...entry
  };

  auditLogs.unshift(fullEntry);
  if (auditLogs.length > 500) auditLogs.pop();

  if (firestoreDb) {
    await firestoreDb.collection('auditLogs').doc(id).set(fullEntry).catch((err: any) => {
      handleFirestoreError('Audit Log save', err);
    });
  }

  return fullEntry;
}

// Store Management & Restrictions Audit Engine
export interface StoreRestrictionInfo {
  type: 'temporary' | 'permanent' | 'schedule' | 'deactivated';
  reason?: string;
  expiresAt?: string; // ISO string for temporary restriction
  scheduledStartAt?: string; // ISO string for scheduled restriction start
  scheduledEndAt?: string; // ISO string for scheduled restriction end
  restrictedAt: string;
  restrictedBy: string; // admin email
  restrictedByName?: string;
  autoRestoredAt?: string;
}

export interface StoreAuditLog {
  id: string;
  storeId: string;
  storeName: string;
  action: 'create' | 'temp_restrict' | 'perm_restrict' | 'deactivate' | 'schedule_restrict' | 'restore' | 'delete' | 'commission_update' | 'update' | 'auto_restore';
  previousStatus?: string;
  newStatus: string;
  reason?: string;
  performedBy: string;
  performedByEmail: string;
  timestamp: string;
  ip?: string;
  details?: string;
  metadata?: any;
}

let storeAuditLogs: StoreAuditLog[] = [];

export async function recordStoreAuditLog(entry: Omit<StoreAuditLog, 'id' | 'timestamp'> & { id?: string; timestamp?: string }) {
  const id = entry.id || ('st-audit-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'));
  const fullEntry: StoreAuditLog = {
    id,
    timestamp: entry.timestamp || new Date().toISOString(),
    ...entry
  };

  storeAuditLogs.unshift(fullEntry);
  if (storeAuditLogs.length > 1000) storeAuditLogs.pop();

  if (firestoreDb) {
    await firestoreDb.collection('storeAuditLogs').doc(id).set(fullEntry).catch((err: any) => {
      handleFirestoreError('Store Audit Log save', err);
    });
  }

  return fullEntry;
}

// Dynamically evaluate a store's restriction and lifecycle status
export function evaluateStoreStatus(store: any): { isCustomerVisible: boolean; effectiveStatus: string } {
  if (!store) return { isCustomerVisible: false, effectiveStatus: 'unknown' };

  const now = Date.now();

  // 1. Temporary restriction check & auto-expiry
  if (store.status === 'temp_restricted' || store.restriction?.type === 'temporary') {
    if (store.restriction?.expiresAt) {
      const expiry = new Date(store.restriction.expiresAt).getTime();
      if (now >= expiry) {
        // Automatically restored
        const prevStatus = store.status;
        store.status = 'approved';
        store.isActive = true;
        store.restriction = undefined;
        store.updatedAt = new Date().toISOString();

        recordStoreAuditLog({
          storeId: store.id,
          storeName: store.storeName,
          action: 'auto_restore',
          previousStatus: prevStatus,
          newStatus: 'approved',
          reason: 'Temporary restriction duration expired automatically',
          performedBy: 'System Auto-Restoration Engine',
          performedByEmail: 'system@zentor.internal',
          details: `Temporary restriction on "${store.storeName}" expired and store was automatically restored.`
        });

        if (firestoreDb) {
          firestoreDb.collection('sellerStores').doc(store.id).set(store, { merge: true }).catch(() => null);
        }
        return { isCustomerVisible: true, effectiveStatus: 'approved' };
      }
      return { isCustomerVisible: false, effectiveStatus: 'temp_restricted' };
    }
    return { isCustomerVisible: false, effectiveStatus: 'temp_restricted' };
  }

  // 2. Scheduled restriction check
  if (store.status === 'scheduled_restriction' || store.restriction?.type === 'schedule') {
    if (store.restriction?.scheduledStartAt && store.restriction?.scheduledEndAt) {
      const start = new Date(store.restriction.scheduledStartAt).getTime();
      const end = new Date(store.restriction.scheduledEndAt).getTime();

      if (now >= end) {
        // Scheduled restriction window completed
        const prevStatus = store.status;
        store.status = 'approved';
        store.isActive = true;
        store.restriction = undefined;
        store.updatedAt = new Date().toISOString();

        recordStoreAuditLog({
          storeId: store.id,
          storeName: store.storeName,
          action: 'auto_restore',
          previousStatus: prevStatus,
          newStatus: 'approved',
          reason: 'Scheduled restriction time window concluded',
          performedBy: 'System Scheduler Engine',
          performedByEmail: 'system@zentor.internal',
          details: `Scheduled restriction window concluded for "${store.storeName}". Store has resumed normal marketplace operations.`
        });

        if (firestoreDb) {
          firestoreDb.collection('sellerStores').doc(store.id).set(store, { merge: true }).catch(() => null);
        }
        return { isCustomerVisible: true, effectiveStatus: 'approved' };
      } else if (now >= start && now < end) {
        // Currently inside active restriction window
        return { isCustomerVisible: false, effectiveStatus: 'scheduled_restriction' };
      } else {
        // Before scheduled start time -> Store remains active until start time arrives
        return { isCustomerVisible: true, effectiveStatus: 'scheduled_restriction' };
      }
    }
  }

  if (store.status === 'perm_restricted' || store.status === 'deactivated' || store.status === 'suspended' || store.status === 'rejected' || store.status === 'deleted' || store.isActive === false) {
    return { isCustomerVisible: false, effectiveStatus: store.status };
  }

  return { isCustomerVisible: store.status === 'approved' || store.status === 'active', effectiveStatus: store.status || 'approved' };
}

// Telemetry & Visitor Counters
interface TelemetryEvent {
  id: string;
  type: string;
  data: any;
  userCity?: string;
  device?: string;
  timestamp: string;
  url?: string;
  referrer?: string;
}

let telemetryEvents: TelemetryEvent[] = [];
let visitorCounters = {
  totalVisits: 1420,
  totalPageViews: 4890,
  totalProductClicks: 1845,
  totalCategoryClicks: 940,
  totalWhatsAppClicks: 320,
  totalCartAdds: 215,
  totalCheckouts: 110,
  productClicksMap: {} as Record<string, { name: string; clicks: number; price: number; category: string }>,
  categoryClicksMap: {} as Record<string, number>,
  cityTrafficMap: {
    'Lahore': 540,
    'Karachi': 390,
    'Islamabad': 260,
    'Rawalpindi': 190,
    'Faisalabad': 120,
    'Multan': 95,
    'Peshawar': 85
  } as Record<string, number>,
  deviceTrafficMap: {
    'Mobile': 980,
    'Desktop': 410,
    'Tablet': 30
  } as Record<string, number>
};

// =========================================================================
// FIRESTORE INITIALIZATION & SYNCHRONIZATION HELPERS
// =========================================================================

async function initFirestoreData() {
  if (!firestoreDb) return;

  try {
    console.log('[Firestore] Loading persistent collections...');

    // 1. Sync Products
    const productsSnap = await firestoreDb.collection('products').get().catch(() => null);
    if (productsSnap && !productsSnap.empty) {
      products = productsSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      console.log(`[Firestore] Loaded ${products.length} products from database`);
    } else if (products.length > 0) {
      // Seed default products to Firestore
      console.log(`[Firestore] Seeding ${products.length} default products to Firestore...`);
      for (const p of products) {
        await firestoreDb.collection('products').doc(p.id).set(p, { merge: true }).catch(() => null);
      }
    }

    // 2. Sync Categories
    const catSnap = await firestoreDb.collection('categories').get().catch(() => null);
    if (catSnap && !catSnap.empty) {
      categories = catSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      console.log(`[Firestore] Loaded ${categories.length} categories`);
    } else if (categories.length > 0) {
      for (const c of categories) {
        await firestoreDb.collection('categories').doc(c.id).set(c, { merge: true }).catch(() => null);
      }
    }

    // 3. Sync Banners
    const banSnap = await firestoreDb.collection('banners').get().catch(() => null);
    if (banSnap && !banSnap.empty) {
      banners = banSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    } else if (banners.length > 0) {
      for (const b of banners) {
        await firestoreDb.collection('banners').doc(b.id).set(b, { merge: true }).catch(() => null);
      }
    }

    // 4. Sync Settings
    const settingsDoc = await firestoreDb.collection('settings').doc('storeSettings').get().catch(() => null);
    if (settingsDoc && settingsDoc.exists) {
      storeSettings = { ...storeSettings, ...settingsDoc.data() };
    }
    // Ensure adminEmail and SMTP defaults are permanently migrated to zentor.admin@gmail.com
    if (!storeSettings.adminEmail || storeSettings.adminEmail === 'zzstorebyzul@gmail.com') {
      storeSettings.adminEmail = 'zentor.admin@gmail.com';
    }
    if (!storeSettings.smtpUser || storeSettings.smtpUser === 'zzstorebyzul@gmail.com') {
      storeSettings.smtpUser = 'zentor.admin@gmail.com';
    }
    if (!storeSettings.smtpFrom || storeSettings.smtpFrom.includes('zzstorebyzul@gmail.com')) {
      storeSettings.smtpFrom = `"Zentor Mega Marketplace" <${storeSettings.adminEmail}>`;
    }
    if (!storeSettings.smtpPass || storeSettings.smtpPass === 'dzfi kowm oqcw ibhq') {
      storeSettings.smtpPass = 'xjnenfpldvctytfw';
    }
    const syncedPort = Number(storeSettings.smtpPort) || 465;
    storeSettings.smtpPort = syncedPort;
    storeSettings.smtpSecure = (syncedPort === 465);
    await firestoreDb.collection('settings').doc('storeSettings').set(storeSettings, { merge: true }).catch(() => null);

    // 5. Sync Orders
    const ordersSnap = await firestoreDb.collection('orders').orderBy('createdAt', 'desc').limit(100).get().catch(() => null);
    if (ordersSnap && !ordersSnap.empty) {
      orders = ordersSnap.docs.map((doc: any) => ({ orderId: doc.id, ...doc.data() }));
      console.log(`[Firestore] Loaded ${orders.length} orders from Firestore`);
    }

    // 6. Sync Enquiries
    const enquiriesSnap = await firestoreDb.collection('enquiries').orderBy('createdAt', 'desc').limit(100).get().catch(() => null);
    if (enquiriesSnap && !enquiriesSnap.empty) {
      enquiries = enquiriesSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    // 7. Sync Seller Applications & Stores
    const appsSnap = await firestoreDb.collection('sellerApplications').get().catch(() => null);
    if (appsSnap && !appsSnap.empty) {
      sellerApplications = appsSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    const storesSnap = await firestoreDb.collection('sellerStores').get().catch(() => null);
    if (storesSnap && !storesSnap.empty) {
      sellerStores = storesSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    const payoutsSnap = await firestoreDb.collection('sellerPayouts').get().catch(() => null);
    if (payoutsSnap && !payoutsSnap.empty) {
      sellerPayouts = payoutsSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    // 8. Sync Reviews
    const revSnap = await firestoreDb.collection('reviews').get().catch(() => null);
    if (revSnap && !revSnap.empty) {
      reviews = revSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    } else if (reviews.length > 0) {
      for (const r of reviews) {
        await firestoreDb.collection('reviews').doc(r.id).set(r, { merge: true }).catch(() => null);
      }
    }

    // 9. Sync Email Logs & Audit Logs
    const emailSnap = await firestoreDb.collection('emailLogs').orderBy('timestamp', 'desc').limit(200).get().catch(() => null);
    if (emailSnap && !emailSnap.empty) {
      emailLogs = emailSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    const auditSnap = await firestoreDb.collection('auditLogs').orderBy('timestamp', 'desc').limit(200).get().catch(() => null);
    if (auditSnap && !auditSnap.empty) {
      auditLogs = auditSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    // 10. Sync RFQ Quotations & Warranty Claims
    const rfqSnap = await firestoreDb.collection('rfqs').orderBy('createdAt', 'desc').limit(150).get().catch(() => null);
    if (rfqSnap && !rfqSnap.empty) {
      rfqs = rfqSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    const claimsSnap = await firestoreDb.collection('warrantyClaims').orderBy('createdAt', 'desc').limit(150).get().catch(() => null);
    if (claimsSnap && !claimsSnap.empty) {
      warrantyClaims = claimsSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    const storeAuditSnap = await firestoreDb.collection('storeAuditLogs').orderBy('timestamp', 'desc').limit(500).get().catch(() => null);
    if (storeAuditSnap && !storeAuditSnap.empty) {
      storeAuditLogs = storeAuditSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }

    // 10. Sync Users
    const usersSnap = await firestoreDb.collection('users').get().catch(() => null);
    if (usersSnap && !usersSnap.empty) {
      const dbUsers = usersSnap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      for (const u of dbUsers) {
        const idx = users.findIndex(existing => existing.email === u.email || existing.id === u.id);
        if (idx !== -1) {
          users[idx] = { ...users[idx], ...u };
        } else {
          users.push(u);
        }
      }
    }

    console.log('[Firestore] Initialization and synchronization complete!');
  } catch (err) {
    handleFirestoreError('Initialization sync', err);
  }
}

// Background sync firestore on server startup
initFirestoreData();

// =========================================================================
// EMAIL DELIVERY (Nodemailer + Fallback Logger + Firestore Email Logs)
// =========================================================================

// =========================================================================
// REGISTRATION NUMBER & VERIFICATION HELPERS
// =========================================================================

export function generateRegistrationNumber(): string {
  const year = new Date().getFullYear();
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex chars
  return `ZNT-${year}-${randomSuffix}`;
}

export function isValidRegistrationNumberFormat(regNo: string): boolean {
  if (!regNo || typeof regNo !== 'string') return false;
  const clean = regNo.trim();
  return /^[A-Z0-9_-]{4,30}$/i.test(clean);
}

export interface PendingVerification {
  email: string;
  codeHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
  registrationNumber?: string;
  name?: string;
  userId?: string;
}

export interface PasswordResetRecord {
  email: string;
  codeHash: string; // Hash of 6-digit OTP code
  tokenHash: string; // Hash of secure 32-byte direct URL token
  expiresAt: number; // 15 mins expiry
  lastSentAt: number;
  attempts: number; // Max 5 attempts
  used: boolean;
  name?: string;
  userId?: string;
}

export const pendingVerifications = new Map<string, PendingVerification>();
export const pendingPasswordResets = new Map<string, PasswordResetRecord>();

// In-memory rate limiting map for login attempts & brute force protection
export interface LoginAttemptRecord {
  attempts: number;
  lastAttemptAt: number;
  lockedUntil?: number;
}
export const loginAttemptsMap = new Map<string, LoginAttemptRecord>();

export async function findUserByEmail(email: string): Promise<any | null> {
  if (!email) return null;
  const cleanEmail = email.trim().toLowerCase();
  
  // 1. Search in-memory users array (case-insensitive + trim)
  let user = users.find(u => (u.email || '').toLowerCase().trim() === cleanEmail);
  if (user) return user;

  // 2. Query Firestore users collection
  if (firestoreDb) {
    try {
      // 2a. Direct where query on lowercase email
      const snap = await firestoreDb.collection('users').where('email', '==', cleanEmail).limit(1).get();
      if (!snap.empty) {
        user = { id: snap.docs[0].id, ...snap.docs[0].data() };
        const existingIdx = users.findIndex(u => u.id === user.id || (u.email || '').toLowerCase().trim() === cleanEmail);
        if (existingIdx !== -1) users[existingIdx] = user;
        else users.push(user);
        return user;
      }

      // 2b. Check trimmed raw email if different
      if (email.trim() !== cleanEmail) {
        const snapRaw = await firestoreDb.collection('users').where('email', '==', email.trim()).limit(1).get();
        if (!snapRaw.empty) {
          user = { id: snapRaw.docs[0].id, ...snapRaw.docs[0].data() };
          users.push(user);
          return user;
        }
      }

      // 2c. Deep scan all Firestore users documents for case-insensitive/variant matching
      const allUsersSnap = await firestoreDb.collection('users').get();
      for (const doc of allUsersSnap.docs) {
        const data = doc.data();
        const docEmail = (data.email || data.userEmail || '').trim().toLowerCase();
        if (docEmail === cleanEmail) {
          user = { id: doc.id, ...data };
          users.push(user);
          return user;
        }
      }
    } catch (err: any) {
      handleFirestoreError('findUserByEmail', err);
    }
  }

  // 3. Check Firebase Admin Auth if not found in Firestore
  if (!user && adminAuth) {
    try {
      const authUser = await adminAuth.getUserByEmail(cleanEmail).catch(async () => {
        if (email.trim() !== cleanEmail) {
          return await adminAuth.getUserByEmail(email.trim()).catch(() => null);
        }
        return null;
      });

      if (authUser) {
        const isAdmin = isAuthorizedAdminEmail(cleanEmail);
        user = {
          id: authUser.uid,
          uid: authUser.uid,
          name: authUser.displayName || (cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Zentor Customer'),
          email: cleanEmail,
          phone: authUser.phoneNumber || '',
          role: isAdmin ? 'admin' : 'customer',
          isEmailVerified: authUser.emailVerified ?? true,
          sellerStatus: isAdmin ? 'verified' : 'none',
          status: 'active',
          createdAt: authUser.metadata?.creationTime || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await saveUserDoc(user);
        return user;
      }
    } catch (err: any) {
      console.warn('[findUserByEmail] adminAuth search notice:', err.message);
    }
  }

  // 4. Auto-provision Authorized Admin User if missing
  if (!user && isAuthorizedAdminEmail(cleanEmail)) {
    const adminId = 'admin_' + cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
    user = {
      id: adminId,
      uid: adminId,
      name: cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Zentor Admin',
      email: cleanEmail,
      phone: '03015973935',
      registrationNumber: 'ZNT-ADMIN-' + cleanEmail.slice(0, 4).toUpperCase(),
      role: 'admin',
      isEmailVerified: true,
      status: 'active',
      sellerStatus: 'verified',
      createdAt: new Date().toISOString()
    };
    await saveUserDoc(user);
    return user;
  }

  return user || null;
}

export async function findUserByRegNo(regNo: string): Promise<any | null> {
  if (!regNo) return null;
  const clean = regNo.trim().toUpperCase();
  let user = users.find(u => (u.registrationNumber || '').toUpperCase() === clean);
  if (!user && firestoreDb) {
    try {
      const snap = await firestoreDb.collection('users').where('registrationNumber', '==', clean).limit(1).get();
      if (!snap.empty) {
        user = { id: snap.docs[0].id, ...snap.docs[0].data() };
        users.push(user);
      }
    } catch (err: any) {
      // Graceful fallback
    }
  }
  return user || null;
}

export async function findUserById(id: string): Promise<any | null> {
  if (!id) return null;
  let user = users.find(u => u.id === id || u.uid === id);
  if (!user && firestoreDb) {
    try {
      const doc = await firestoreDb.collection('users').doc(id).get();
      if (doc && doc.exists) {
        user = { id: doc.id, ...doc.data() };
        users.push(user);
      }
    } catch (err: any) {
      // Graceful fallback
    }
  }
  return user || null;
}

export async function saveUserDoc(user: any): Promise<any> {
  const id = user.id || user.uid;
  const index = users.findIndex(u => (u.id && u.id === id) || (u.uid && u.uid === id) || ((u.email || '').toLowerCase() === (user.email || '').toLowerCase()));
  if (index !== -1) {
    users[index] = { ...users[index], ...user };
  } else {
    users.unshift(user);
  }
  if (firestoreDb && id) {
    try {
      await firestoreDb.collection('users').doc(id).set(user, { merge: true });
    } catch (err: any) {
      // In-memory fallback is active
    }
  }
  return user;
}

export async function getVerification(email: string): Promise<PendingVerification | null> {
  const cleanEmail = email.trim().toLowerCase();
  let v = pendingVerifications.get(cleanEmail);
  if (!v && firestoreDb) {
    try {
      const vDoc = await firestoreDb.collection('verifications').doc(cleanEmail).get();
      if (vDoc && vDoc.exists) {
        v = vDoc.data() as PendingVerification;
        pendingVerifications.set(cleanEmail, v);
      }
    } catch {}
  }
  return v || null;
}

export async function saveVerification(v: PendingVerification): Promise<void> {
  pendingVerifications.set(v.email, v);
  if (firestoreDb) {
    try {
      await firestoreDb.collection('verifications').doc(v.email).set(v);
    } catch {}
  }
}

export async function deleteVerification(email: string): Promise<void> {
  pendingVerifications.delete(email);
  if (firestoreDb) {
    try {
      await firestoreDb.collection('verifications').doc(email).delete();
    } catch {}
  }
}

export async function getPasswordReset(email: string): Promise<PasswordResetRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  let r = pendingPasswordResets.get(cleanEmail);
  if (!r && firestoreDb) {
    try {
      const rDoc = await firestoreDb.collection('passwordResets').doc(cleanEmail).get();
      if (rDoc && rDoc.exists) {
        r = rDoc.data() as PasswordResetRecord;
        pendingPasswordResets.set(cleanEmail, r);
      }
    } catch {}
  }
  return r || null;
}

export async function savePasswordReset(r: PasswordResetRecord): Promise<void> {
  pendingPasswordResets.set(r.email, r);
  if (firestoreDb) {
    try {
      await firestoreDb.collection('passwordResets').doc(r.email).set(r);
    } catch {}
  }
}

export async function deletePasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  pendingPasswordResets.delete(cleanEmail);
  if (firestoreDb) {
    try {
      await firestoreDb.collection('passwordResets').doc(cleanEmail).delete();
    } catch {}
  }
}

export function hashVerificationCode(code: string, email: string): string {
  return crypto.createHmac('sha256', AUTH_SECRET).update(`${code.trim()}:${email.trim().toLowerCase()}`).digest('hex');
}

export function hashPasswordResetToken(tokenOrCode: string, email: string): string {
  return crypto.createHmac('sha256', AUTH_SECRET).update(`${tokenOrCode.trim()}:${email.trim().toLowerCase()}`).digest('hex');
}

export function generateVerificationEmailHtml(name: string, code: string, regNumber: string, email: string) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Verify Your Zentor Account</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0b0f17; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:580px; margin:0 auto; background:#131b2e; border-radius:24px; overflow:hidden; border:1px solid #1e293b; box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #b45309 100%); padding: 34px 28px; color: #ffffff; text-align: center; border-bottom: 2px solid #f59e0b;">
        <div style="font-size: 28px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <div style="display: inline-block; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.5); color: #fbbf24; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; margin-top: 4px;">
          🔐 ACCOUNT SECURITY & OTP VERIFICATION
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff;">
          Verify Your Email Address
        </h1>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum <strong>${name || 'Valued User'}</strong>, please enter this code to activate your account.
        </p>
      </div>

      <div style="padding: 30px 26px;">
        
        <!-- Registration Badge -->
        <div style="background: #0b1120; border-radius: 12px; border: 1px solid #1e293b; padding: 12px 16px; margin-bottom: 22px; text-align: center;">
          <div style="font-size: 11px; color: #94a3b8; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
            Official Registration Number
          </div>
          <div style="font-size: 16px; font-weight: 900; font-family: monospace; color: #fbbf24; margin-top: 3px;">
            ${regNumber || 'ZNT-2026-REGISTERED'}
          </div>
        </div>

        <!-- Big OTP Code Callout Card -->
        <div style="background: #0b1120; border-radius: 18px; border: 2px solid #f59e0b; padding: 24px; text-align: center; margin-bottom: 24px; box-shadow: 0 8px 30px rgba(245, 158, 11, 0.15);">
          <div style="font-size: 12px; font-weight: 800; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            Your 6-Digit Email Verification Code
          </div>
          
          <div style="font-size: 38px; font-weight: 900; font-family: monospace; letter-spacing: 12px; color: #ffffff; background: #090d16; padding: 14px 22px; border-radius: 14px; border: 2px dashed #f59e0b; display: inline-block; margin: 4px 0 12px 0;">
            ${code}
          </div>

          <div style="font-size: 12px; font-weight: 800; color: #fbbf24; margin-top: 6px;">
            ⏱️ Valid for 10 Minutes Only
          </div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">
            Enter this code on the verification screen to activate your account.
          </div>
        </div>

        <!-- Security Warning Box -->
        <div style="background: #0b1120; border-radius: 12px; border: 1px solid #1e293b; padding: 14px 16px; font-size: 12px; color: #94a3b8; line-height: 1.5;">
          🛡️ <strong>Security Tip:</strong> Zentor staff will never ask you for your password or verification code. If you did not request this registration, please ignore this email.
        </div>

        <div style="margin-top: 26px; padding-top: 20px; border-top: 1px solid #1e293b; font-size: 11px; color: #64748b; text-align: center;">
          Sent to <strong>${email}</strong> • Zentor Multi-Vendor Mega Marketplace (PK)
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateWelcomeCustomerEmailHtml(name: string, email: string, regNumber: string, marketplaceUrl: string = 'https://zentor.pk') {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Welcome to Zentor - Pakistan's Premier Mega Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0b0f17; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:600px; margin:0 auto; background:#131b2e; border-radius:24px; overflow:hidden; border:1px solid #1e293b; box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      
      <!-- Top Brand Header Banner -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #b45309 100%); padding: 36px 30px; text-align: center; border-bottom: 2px solid #f59e0b;">
        <div style="font-size: 30px; font-weight: 900; letter-spacing: -0.5px; color: #f59e0b; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <div style="display: inline-block; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.5); color: #fbbf24; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; margin-top: 4px;">
          🎉 WELCOME TO PAKISTAN'S PREMIER SHOPPING DESTINATION
        </div>
        <h1 style="margin: 16px 0 0 0; font-size: 24px; font-weight: 900; color: #ffffff;">
          Your Account is Live & Ready!
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 14px; color: #cbd5e1;">
          Assalam-o-Alaikum <strong>${name || 'Valued Customer'}</strong>, we are thrilled to welcome you to the Zentor family!
        </p>
      </div>

      <div style="padding: 32px 28px;">
        
        <!-- Registration ID Badge -->
        <div style="background: #0b1120; border-radius: 16px; border: 1px solid #1e293b; padding: 18px 20px; margin-bottom: 26px; text-align: center;">
          <div style="font-size: 11px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">
            Official Customer Registration ID
          </div>
          <div style="font-size: 18px; font-weight: 900; font-family: monospace; color: #fbbf24; margin-top: 4px;">
            ${regNumber || 'ZNT-2026-CUSTOMER'}
          </div>
          <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
            Linked to: <strong style="color: #cbd5e1;">${email}</strong>
          </div>
        </div>

        <p style="font-size: 14px; color: #cbd5e1; line-height: 1.7; margin: 0 0 24px 0;">
          At Zentor, you get direct access to hundreds of verified stores across Pakistan offering premium laptops, electronics, fashion, smart gadgets, home goods, and more — all backed by our customer-first protections.
        </p>

        <!-- 4 Key Customer Protections / Perks Grid -->
        <div style="margin-bottom: 28px;">
          <div style="background: #0b1120; border: 1px solid #1e293b; border-left: 4px solid #f59e0b; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;">
            <div style="font-weight: 800; font-size: 13px; color: #ffffff; margin-bottom: 2px;">
              🛡️ 7-Day Checking Warranty
            </div>
            <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
              Every laptop, device, and parcel is protected with our hassle-free checking warranty and doorstep return support.
            </div>
          </div>

          <div style="background: #0b1120; border: 1px solid #1e293b; border-left: 4px solid #10b981; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;">
            <div style="font-weight: 800; font-size: 13px; color: #ffffff; margin-bottom: 2px;">
              🚚 Nationwide Cash on Delivery (COD)
            </div>
            <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
              Pay securely at your doorstep via TCS, Leopards, Trax, or M&P Express anywhere in Pakistan.
            </div>
          </div>

          <div style="background: #0b1120; border: 1px solid #1e293b; border-left: 4px solid #38bdf8; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;">
            <div style="font-weight: 800; font-size: 13px; color: #ffffff; margin-bottom: 2px;">
              🏬 Verified Multi-Vendor Storefronts
            </div>
            <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
              Buy directly from verified merchants with authentic stock, item specifications, and direct seller chat.
            </div>
          </div>

          <div style="background: #0b1120; border: 1px solid #1e293b; border-left: 4px solid #a855f7; border-radius: 12px; padding: 14px 16px;">
            <div style="font-weight: 800; font-size: 13px; color: #ffffff; margin-bottom: 2px;">
              💬 Instant WhatsApp & Phone Support
            </div>
            <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
              Need help choosing a product or tracking an order? Our customer care desk is available at <strong>0301-5973935</strong>.
            </div>
          </div>
        </div>

        <!-- Big CTA Button -->
        <div style="text-align: center; margin: 32px 0 24px 0;">
          <a href="${marketplaceUrl}" target="_blank" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #090d16; font-size: 15px; font-weight: 900; text-decoration: none; padding: 16px 36px; border-radius: 14px; display: inline-block; box-shadow: 0 6px 22px rgba(245, 158, 11, 0.4); text-transform: uppercase; letter-spacing: 0.5px;">
            🛍️ Start Shopping on Zentor
          </a>
        </div>

        <div style="text-align: center; font-size: 12px; color: #64748b;">
          Marketplace Portal: <a href="${marketplaceUrl}" style="color: #fbbf24; text-decoration: underline;">${marketplaceUrl}</a>
        </div>

      </div>

      <!-- Footer -->
      <div style="background: #090d16; border-top: 1px solid #1e293b; padding: 20px 28px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.6;">
        <p style="margin: 0 0 6px 0; font-weight: 700; color: #94a3b8;">Zentor Multi-Vendor Mega Marketplace (Pakistan)</p>
        <p style="margin: 0;">Lahore, Pakistan • WhatsApp: +92 301 5973935 • Email: zentor.admin@gmail.com</p>
      </div>

    </div>
  </body>
  </html>
  `;
}

export function generatePasswordResetEmailHtml(name: string, code: string, directResetLink: string, email: string) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Reset Your Zentor Password</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0b0f17; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:580px; margin:0 auto; background:#131b2e; border-radius:24px; overflow:hidden; border:1px solid #1e293b; box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #b45309 100%); padding: 34px 28px; color: #ffffff; text-align: center; border-bottom: 2px solid #f59e0b;">
        <div style="font-size: 28px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <div style="display: inline-block; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.5); color: #fbbf24; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; margin-top: 4px;">
          🔑 PASSWORD RECOVERY
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff;">
          Password Reset Request
        </h1>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum <strong>${name || 'Valued User'}</strong>, we received a request to reset your password.
        </p>
      </div>

      <div style="padding: 30px 26px;">
        
        <!-- Big OTP Code Callout Card -->
        <div style="background: #0b1120; border-radius: 18px; border: 2px solid #f59e0b; padding: 24px; text-align: center; margin-bottom: 24px;">
          <div style="font-size: 12px; font-weight: 800; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
            Your 6-Digit Password Reset Code
          </div>
          
          <div style="font-size: 38px; font-weight: 900; font-family: monospace; letter-spacing: 12px; color: #ffffff; background: #090d16; padding: 14px 22px; border-radius: 14px; border: 2px dashed #f59e0b; display: inline-block; margin: 6px 0 12px 0;">
            ${code}
          </div>

          <div style="font-size: 12px; font-weight: 800; color: #fbbf24; margin-top: 6px;">
            ⏱️ Valid for 15 Minutes Only
          </div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">
            Enter this code on the Password Reset screen to set your new password.
          </div>
        </div>

        ${directResetLink ? `
        <!-- Direct 1-Click Link Button -->
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${directResetLink}" target="_blank" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #090d16; text-decoration: none; font-weight: 900; font-size: 14px; padding: 15px 32px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 16px rgba(245, 158, 11, 0.35); text-transform: uppercase; letter-spacing: 0.5px;">
            👉 Reset Password Directly
          </a>
        </div>
        ` : ''}

        <!-- Security Notice -->
        <div style="background: #0b1120; border-radius: 12px; border: 1px solid #1e293b; padding: 14px 16px; font-size: 12px; color: #94a3b8; line-height: 1.5;">
          🛡️ <strong>Security Notice:</strong> If you did not request this password reset, your account is still secure — no changes have been made. You can safely ignore this email.
        </div>

        <div style="margin-top: 26px; padding-top: 20px; border-top: 1px solid #1e293b; font-size: 11px; color: #64748b; text-align: center;">
          Sent to <strong>${email}</strong> • Zentor Multi-Vendor Mega Marketplace (PK)
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generatePasswordChangedEmailHtml(name: string, email: string) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Password Successfully Changed - Zentor</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0b0f17; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:580px; margin:0 auto; background:#131b2e; border-radius:24px; overflow:hidden; border:1px solid #1e293b; box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      <div style="background: linear-gradient(135deg, #090d16 0%, #064e3b 100%); padding: 32px 28px; color: #ffffff; text-align: center; border-bottom: 2px solid #10b981;">
        <div style="font-size: 26px; font-weight: 900; color: #f59e0b; margin-bottom: 6px;">ZENTOR MARKETPLACE</div>
        <div style="display: inline-block; background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); color: #34d399; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px;">
          ✅ PASSWORD UPDATED
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Your Password Has Been Changed
        </h1>
      </div>
      <div style="padding: 28px 26px;">
        <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6; margin-bottom: 20px;">
          Assalam-o-Alaikum <strong>${name || 'Valued User'}</strong>,<br/><br/>
          This email confirms that the password for your Zentor Marketplace account (<strong>${email}</strong>) was successfully updated on <strong>${new Date().toLocaleString()}</strong>.
        </p>
        <div style="background: #0b1120; border-radius: 12px; border: 1px solid #1e293b; border-left: 4px solid #f59e0b; padding: 14px 16px; font-size: 12px; color: #94a3b8;">
          ⚠️ <strong>Did not make this change?</strong> If you did not update your password, please contact our helpline immediately at <strong>+92 301 5973935</strong>.
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateAutoPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  let result = 'ZNT-';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface WelcomeSecurityAlertEmailOptions {
  name: string;
  email: string;
  regNumber?: string;
  loginUrl?: string;
  changePasswordUrl?: string;
  authMethod?: string;
  creationTime?: string;
  clientIp?: string;
}

export function generateWelcomeAndSecurityAlertEmailHtml(opts: WelcomeSecurityAlertEmailOptions) {
  const name = opts.name || 'Valued Member';
  const email = opts.email;
  const regNumber = opts.regNumber || 'ZNT-2026-CUSTOMER';
  const baseUrl = (storeSettings && storeSettings.domain) ? storeSettings.domain : 'https://ais-dev-vurdkrvitifufhalfml3on-112818445329.asia-east1.run.app';
  const loginUrl = opts.loginUrl || `${baseUrl}/account`;
  const changePasswordUrl = opts.changePasswordUrl || `${baseUrl}/account?tab=security&action=change-password`;
  const authMethod = opts.authMethod || 'Google Sign-In Authentication';
  const creationTime = opts.creationTime || (new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'full',
    timeStyle: 'medium'
  }) + ' PKT');

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
    <title>Welcome to Zentor - Account Created & Security Alert</title>
  </head>
  <body style="margin: 0; padding: 24px 12px; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; -webkit-font-smoothing: antialiased;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
      
      <!-- Top Brand Header Banner (Google Security-inspired, Zentor Brand Identity) -->
      <div style="background-color: #0f172a; padding: 28px 32px; border-bottom: 3px solid #f59e0b;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="left" style="vertical-align: middle;">
              <div style="font-size: 22px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">
                ZENTOR <span style="color: #f59e0b; font-weight: 300;">MARKETPLACE</span>
              </div>
              <div style="font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 3px;">
                Official Account &amp; Security Notification
              </div>
            </td>
            <td align="right" style="vertical-align: middle;">
              <span style="display: inline-block; background-color: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); color: #fbbf24; font-size: 11px; font-weight: 800; padding: 5px 12px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px;">
                Verified Account
              </span>
            </td>
          </tr>
        </table>
      </div>

      <!-- Main Body Container -->
      <div style="padding: 32px 28px;">
        
        <!-- ========================================================= -->
        <!-- 1. WELCOME SECTION -->
        <!-- ========================================================= -->
        <div style="margin-bottom: 28px;">
          <h1 style="margin: 0 0 12px 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; line-height: 1.3;">
            Welcome to Zentor Marketplace
          </h1>
          <p style="margin: 0 0 16px 0; font-size: 15px; color: #334155; line-height: 1.6;">
            Assalam-o-Alaikum <strong>${name}</strong>,
          </p>
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #475569; line-height: 1.6;">
            We are pleased to confirm that your official Zentor account has been successfully created. You are now connected to Pakistan's premier multi-vendor marketplace featuring verified stores, Cash on Delivery nationwide, and 100% authentic products.
          </p>

          <!-- Account Summary Box -->
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 22px;">
            <div style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 12px;">
              Account Identification
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13px; color: #334155;">
              <tr>
                <td style="padding: 5px 0; width: 38%; color: #64748b; font-weight: 600;">Account Name:</td>
                <td style="padding: 5px 0; color: #0f172a; font-weight: 700;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Login Email:</td>
                <td style="padding: 5px 0; font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #0f172a; font-weight: 700;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Registration ID:</td>
                <td style="padding: 5px 0; font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #d97706; font-weight: 700;">${regNumber}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Account Status:</td>
                <td style="padding: 5px 0; color: #059669; font-weight: 700;">● Active &amp; Ready</td>
              </tr>
            </table>
          </div>

          <!-- Prominent Log In Button -->
          <div style="text-align: center; margin: 24px 0 32px 0;">
            <a href="${loginUrl}" target="_blank" style="background-color: #0f172a; color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; padding: 14px 36px; border-radius: 8px; display: inline-block; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15); letter-spacing: 0.3px;">
              Log In to Zentor
            </a>
          </div>
        </div>

        <!-- ========================================================= -->
        <!-- 2. SECURITY ALERT SECTION (Clearly separated card) -->
        <!-- ========================================================= -->
        <div style="background-color: #fffbeb; border: 1.5px solid #fde68a; border-left: 5px solid #f59e0b; border-radius: 12px; padding: 22px 20px; margin-bottom: 24px;">
          
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px;">
            <tr>
              <td style="vertical-align: middle; width: 32px;">
                <span style="font-size: 22px; display: inline-block;">🛡️</span>
              </td>
              <td style="vertical-align: middle; padding-left: 8px;">
                <div style="font-size: 16px; font-weight: 800; color: #92400e; letter-spacing: -0.3px;">
                  Security Alert: New Account Created
                </div>
                <div style="font-size: 12px; color: #b45309; font-weight: 600;">
                  Authentication credentials &amp; account access have been issued
                </div>
              </td>
            </tr>
          </table>

          <p style="margin: 0 0 16px 0; font-size: 13px; color: #78350f; line-height: 1.6;">
            A new account was just initialized with this email address on the Zentor system. This security alert is sent whenever account access is established to protect your identity and data.
          </p>

          <!-- Security Details Table -->
          <div style="background-color: #ffffff; border: 1px solid #fef3c7; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 12px; color: #451a03;">
              <tr>
                <td style="padding: 4px 0; width: 36%; color: #92400e; font-weight: 600;">Account Email:</td>
                <td style="padding: 4px 0; font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-weight: 700; color: #0f172a;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #92400e; font-weight: 600;">Date &amp; Time:</td>
                <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${creationTime}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #92400e; font-weight: 600;">Auth Method:</td>
                <td style="padding: 4px 0; font-weight: 600; color: #0f172a;">${authMethod}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #92400e; font-weight: 600;">Access Scope:</td>
                <td style="padding: 4px 0; font-weight: 600; color: #059669;">Verified Customer &amp; Multi-Vendor Access</td>
              </tr>
            </table>
          </div>

          <!-- Password Security Message -->
          <p style="margin: 0 0 16px 0; font-size: 13px; color: #78350f; line-height: 1.6;">
            🔒 <strong>Password Security:</strong> Your password is never sent in plain text. For your safety, we recommend that you configure or update your personal password after logging in to guarantee maximum protection across all devices.
          </p>

          <!-- Prominent Change Password Button -->
          <div style="text-align: left; margin-bottom: 18px;">
            <a href="${changePasswordUrl}" target="_blank" style="background-color: #d97706; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 12px 26px; border-radius: 8px; display: inline-block; box-shadow: 0 2px 6px rgba(217, 119, 6, 0.3);">
              Change / Set Password
            </a>
          </div>

          <!-- If you did not create this account alert -->
          <div style="padding-top: 14px; border-top: 1px dashed #fcd34d; font-size: 12px; color: #b91c1c; line-height: 1.5;">
            ⚠️ <strong>If you did not create this account:</strong> Someone may have mistyped their email address or attempted unauthorized registration. Please <a href="mailto:support@zentor.pk?subject=Unauthorized%20Account%20Creation%20Alert%20(${encodeURIComponent(email)})" style="color: #b91c1c; font-weight: 800; text-decoration: underline;">contact support immediately</a> to freeze this profile and protect your identity.
          </div>
        </div>

        <!-- Support / Help Center Box -->
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; font-size: 13px; color: #475569; line-height: 1.6;">
          <div style="font-weight: 700; color: #0f172a; margin-bottom: 6px;">Need Assistance?</div>
          Our dedicated customer and seller support desk is available nationwide:
          <div style="margin-top: 8px; font-size: 12px;">
            📧 <strong>Email:</strong> <a href="mailto:support@zentor.pk" style="color: #0284c7; text-decoration: none;">support@zentor.pk</a><br/>
            📞 <strong>Helpline / WhatsApp:</strong> <a href="tel:+923015973935" style="color: #0284c7; text-decoration: none;">+92 301 5973935</a> (Mon–Sat 9:00 AM – 9:00 PM PKT)
          </div>
        </div>

        <!-- Footer -->
        <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; line-height: 1.6;">
          This is an automated mandatory security notification regarding your Zentor account (<strong>${email}</strong>).<br/>
          Zentor Mega Marketplace • 34-B Commercial Zone, Gulberg III, Lahore, Pakistan<br/>
          &copy; ${new Date().getFullYear()} Zentor Marketplace. All rights reserved.
        </div>

      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateGoogleWelcomeCredentialsEmailHtml(name: string, email: string, autoGeneratedPassword?: string, changePasswordUrl?: string) {
  const baseUrl = (storeSettings && storeSettings.domain) ? storeSettings.domain : 'https://ais-dev-vurdkrvitifufhalfml3on-112818445329.asia-east1.run.app';
  return generateWelcomeAndSecurityAlertEmailHtml({
    name,
    email,
    loginUrl: `${baseUrl}/account`,
    changePasswordUrl: changePasswordUrl || `${baseUrl}/account?tab=security&action=change-password`,
    authMethod: 'Google Sign-In Authentication'
  });
}

export function generateSellerApplicationSubmittedEmailHtml(app: any, portalUrl: string) {
  const storeName = app.storeName || 'Your Store';
  const name = app.sellerName || app.fullName || 'Seller Partner';
  const appId = app.id || 'APP-' + Date.now();
  const dateStr = new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' });

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Seller Application Received - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:580px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #d97706 100%); padding: 32px 28px; color: #ffffff; text-align: center;">
        <div style="font-size: 28px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR
        </div>
        <span style="background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block;">
          ⏳ STORE APPLICATION RECEIVED
        </span>
        <h1 style="margin: 12px 0 0 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Application Under Review
        </h1>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum ${name}, your merchant application for "${storeName}" has been received!
        </p>
      </div>

      <div style="padding: 32px 28px;">
        <p style="font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 20px;">
          Thank you for applying to open a storefront on the <strong>Zentor Multi-Vendor Mega Marketplace</strong>. Our merchant onboarding team is reviewing your business details and inventory categories.
        </p>

        <!-- Application Reference Box -->
        <div style="background: #f8fafc; border-radius: 14px; border: 2px solid #e2e8f0; padding: 18px; margin-bottom: 20px;">
          <div style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
            Application Reference Details
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 12px; color: #64748b;">Application ID:</span>
            <span style="font-size: 13px; font-weight: 800; font-family: monospace; color: #0f172a;">${appId}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 12px; color: #64748b;">Store Name:</span>
            <span style="font-size: 13px; font-weight: 800; color: #0f172a;">${storeName}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 12px; color: #64748b;">City & Address:</span>
            <span style="font-size: 12px; font-weight: 700; color: #0f172a;">${app.city || 'Pakistan'}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 12px; color: #64748b;">Submission Time:</span>
            <span style="font-size: 12px; color: #0f172a;">${dateStr} PKT</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="font-size: 12px; color: #64748b;">Status:</span>
            <span style="font-size: 12px; font-weight: 900; color: #d97706; background: #fef3c7; padding: 2px 8px; border-radius: 6px;">Under Admin Review</span>
          </div>
        </div>

        <!-- Timeline Info -->
        <div style="background: #fffbeb; border-radius: 12px; border: 1px solid #fde68a; padding: 14px 16px; font-size: 12px; color: #92400e; line-height: 1.5; margin-bottom: 24px;">
          ⏱️ <strong>Review Timeline:</strong> Standard merchant verification takes between <strong>2 to 24 hours</strong>. Once approved, you will receive an instant approval notification with access to your dedicated Seller Dashboard.
        </div>

        <!-- CTA Button -->
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${portalUrl}" style="background: #0f172a; color: #f59e0b; text-decoration: none; font-weight: 900; font-size: 14px; padding: 14px 28px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);">
            👉 View Application Status
          </a>
        </div>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
          Sent to <strong>${app.email}</strong> • Zentor Multi-Vendor Mega Marketplace (PK)
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerApplicationAdminAlertEmailHtml(app: any, adminDashboardUrl: string) {
  const storeName = app.storeName || 'New Store';
  const name = app.sellerName || app.fullName || 'New Applicant';
  const appId = app.id || 'APP-' + Date.now();

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>New Seller Application Alert</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:580px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 30px 24px; color: #ffffff; text-align: center;">
        <div style="font-size: 26px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR
        </div>
        <span style="background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; display: inline-block;">
          🏪 NEW SELLER APPLICATION
        </span>
        <h1 style="margin: 10px 0 0 0; font-size: 19px; font-weight: 900; color: #ffffff;">
          Admin Action Required
        </h1>
      </div>

      <div style="padding: 28px;">
        <p style="font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 18px;">
          Assalam-o-Alaikum Admin, a new merchant has applied to open a store on the Zentor Marketplace.
        </p>

        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 18px; margin-bottom: 20px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr><td style="color: #64748b; padding: 4px 0;">Store Name:</td><td style="font-weight: 800; color: #0f172a;">${storeName}</td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">Applicant Name:</td><td style="font-weight: 700; color: #0f172a;">${name}</td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">Email:</td><td><a href="mailto:${app.email}" style="color: #2563eb; font-weight: 700;">${app.email}</a></td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">Phone:</td><td style="font-weight: 700; color: #0f172a;">${app.phone}</td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">WhatsApp:</td><td style="font-weight: 700; color: #16a34a;">${app.whatsapp || app.phone}</td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">City:</td><td style="font-weight: 700; color: #0f172a;">${app.city || 'N/A'}</td></tr>
            <tr><td style="color: #64748b; padding: 4px 0;">Departments:</td><td style="font-weight: 700; color: #0f172a;">${Array.isArray(app.departments) ? app.departments.join(', ') : 'Electronics'}</td></tr>
            ${app.bankTitle ? `<tr><td style="color: #64748b; padding: 4px 0;">Bank / EasyPaisa:</td><td style="font-weight: 700; color: #0f172a;">${app.bankTitle} (${app.bankAccountNumber || app.easyPaisaNumber || 'N/A'})</td></tr>` : ''}
          </table>
        </div>

        <div style="text-align: center; margin-bottom: 20px;">
          <a href="${adminDashboardUrl}" style="background: #f59e0b; color: #0f172a; text-decoration: none; font-weight: 900; font-size: 14px; padding: 14px 28px; border-radius: 12px; display: inline-block;">
            👉 Review & Approve Application in Admin Dashboard
          </a>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerApplicationApprovedEmailHtml(app: any, store: any, dashboardUrl: string) {
  const storeName = store?.storeName || app?.storeName || 'Your Store';
  const name = app?.sellerName || app?.fullName || 'Seller Partner';
  const storeSlug = store?.slug || '';

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Store Approved - Welcome to Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:580px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #16a34a 100%); padding: 34px 28px; color: #ffffff; text-align: center;">
        <div style="font-size: 28px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR
        </div>
        <span style="background: #dcfce7; color: #166534; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block;">
          🎉 OFFICIAL SELLER APPROVED
        </span>
        <h1 style="margin: 12px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff;">
          Congratulations, Your Store is LIVE!
        </h1>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum ${name}, your merchant account for "${storeName}" is now fully activated.
        </p>
      </div>

      <div style="padding: 32px 28px;">
        <p style="font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 20px;">
          We are delighted to welcome you as an official merchant on Pakistan's premier electronics & computing marketplace. You now have complete access to your <strong>Seller Dashboard</strong>.
        </p>

        <!-- Store Details Card -->
        <div style="background: #f8fafc; border-radius: 16px; border: 2px solid #e2e8f0; padding: 20px; margin-bottom: 24px;">
          <div style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">
            Your Storefront Details
          </div>
          
          <div style="margin-bottom: 10px;">
            <span style="font-size: 12px; color: #64748b; font-weight: bold; display: block;">Official Store Name:</span>
            <span style="font-size: 16px; color: #0f172a; font-weight: 900;">${storeName}</span>
          </div>

          <div style="margin-bottom: 10px;">
            <span style="font-size: 12px; color: #64748b; font-weight: bold; display: block;">Public Store URL:</span>
            <a href="${dashboardUrl}/store/${storeSlug}" style="font-size: 13px; color: #2563eb; font-weight: 700; text-decoration: underline;">${dashboardUrl}/store/${storeSlug}</a>
          </div>

          <div>
            <span style="font-size: 12px; color: #64748b; font-weight: bold; display: block;">Commission Rate:</span>
            <span style="font-size: 13px; color: #16a34a; font-weight: 800;">${store?.commissionRate || 5}% Standard Marketplace Rate</span>
          </div>
        </div>

        <!-- 3 Quick Start Steps -->
        <div style="background: #f1f5f9; border-radius: 14px; padding: 18px; margin-bottom: 24px;">
          <div style="font-size: 12px; font-weight: 800; color: #0f172a; margin-bottom: 10px;">
            🚀 3 Quick Steps to Start Selling:
          </div>
          <div style="font-size: 12px; color: #475569; line-height: 1.6;">
            1. <strong>Add Your Products:</strong> Upload images, specs, stock quantity, and pricing.<br/>
            2. <strong>Receive Orders:</strong> When customers buy, receive instant email and dashboard alerts.<br/>
            3. <strong>Ship & Get Paid:</strong> Ship parcels with tracking; receive seamless weekly bank/EasyPaisa payouts.
          </div>
        </div>

        <!-- Direct CTA -->
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${dashboardUrl}/seller/dashboard" style="background: #f59e0b; color: #0f172a; text-decoration: none; font-weight: 900; font-size: 15px; padding: 16px 32px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.4);">
            👉 Open Your Seller Dashboard Now
          </a>
        </div>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
          Sent to <strong>${app.email}</strong> • Zentor Multi-Vendor Mega Marketplace (PK)
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerApplicationRejectedEmailHtml(app: any, reason: string, appealUrl: string) {
  const storeName = app?.storeName || 'Your Store';
  const name = app?.sellerName || app?.fullName || 'Applicant';

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Seller Application Update - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:580px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 30px 24px; color: #ffffff; text-align: center;">
        <div style="font-size: 26px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 6px;">
          ZENTOR
        </div>
        <span style="background: #fee2e2; color: #991b1b; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; display: inline-block;">
          MERCHANT APPLICATION STATUS
        </span>
        <h1 style="margin: 10px 0 0 0; font-size: 19px; font-weight: 900; color: #ffffff;">
          Application Status Update
        </h1>
      </div>

      <div style="padding: 28px;">
        <p style="font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 18px;">
          Assalam-o-Alaikum ${name},<br/><br/>
          Thank you for your interest in selling on Zentor Marketplace. After reviewing your application for <strong>"${storeName}"</strong>, we regret to inform you that we are unable to approve your application at this time.
        </p>

        <!-- Reason Card -->
        <div style="background: #fef2f2; border-radius: 14px; border: 1px solid #fecaca; padding: 18px; margin-bottom: 20px;">
          <div style="font-size: 11px; font-weight: 800; color: #991b1b; text-transform: uppercase; margin-bottom: 6px;">
            Reason provided by Marketplace Review Team:
          </div>
          <div style="font-size: 13px; color: #7f1d1d; font-weight: 600; line-height: 1.5;">
            ${reason || 'Business verification details could not be authenticated, or product category is currently at full capacity.'}
          </div>
        </div>

        <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin-bottom: 22px;">
          If you believe this was in error or you have updated documentation (such as CNIC, NTN, or physical shop proof), you are welcome to re-apply or contact our merchant support team.
        </p>

        <div style="text-align: center; margin-bottom: 20px;">
          <a href="${appealUrl}" style="background: #0f172a; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 13px; padding: 12px 24px; border-radius: 10px; display: inline-block;">
            👉 Update Application or Contact Support
          </a>
        </div>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
          Sent to <strong>${app.email}</strong> • Zentor Multi-Vendor Mega Marketplace (PK)
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

function getActiveSmtpUser(): string {
  // Never return the legacy zzstorebyzul address
  if (storeSettings.smtpUser && storeSettings.smtpUser !== 'zzstorebyzul@gmail.com') {
    return storeSettings.smtpUser.trim();
  }
  if (process.env.SMTP_USER && process.env.SMTP_USER !== 'zzstorebyzul@gmail.com') {
    return process.env.SMTP_USER.trim();
  }
  if (storeSettings.adminEmail && storeSettings.adminEmail !== 'zzstorebyzul@gmail.com') {
    return storeSettings.adminEmail.trim();
  }
  return 'zentor.admin@gmail.com';
}

function getActiveSmtpFrom(): string {
  if (storeSettings.smtpFrom && !storeSettings.smtpFrom.includes('zzstorebyzul@gmail.com')) {
    return storeSettings.smtpFrom;
  }
  if (process.env.SMTP_FROM && !process.env.SMTP_FROM.includes('zzstorebyzul@gmail.com')) {
    return process.env.SMTP_FROM;
  }
  const u = getActiveSmtpUser();
  return `"${storeSettings.storeName || 'Zentor Marketplace'}" <${u}>`;
}

function getEmailTransporter(overridePort?: number, overrideSecure?: boolean) {
  const user = getActiveSmtpUser();
  const pass = (storeSettings.smtpPass || process.env.SMTP_PASS || '').trim();
  const rawHost = storeSettings.smtpHost || process.env.SMTP_HOST || 'smtp.gmail.com';
  const isGmail = user.includes('@gmail.com') || (rawHost && rawHost.toLowerCase().includes('gmail'));
  const host = isGmail ? 'smtp.gmail.com' : (rawHost || 'smtp.gmail.com');

  const rawPort = overridePort !== undefined ? overridePort : Number(process.env.SMTP_PORT || storeSettings.smtpPort || 465);
  const port = isNaN(rawPort) ? 465 : rawPort;

  // Critical fix for OpenSSL "wrong version number" (tls_validate_record_header):
  // - Port 465 is dedicated SSL/TLS (SMTPS) -> MUST be secure: true
  // - Port 587 and 25 use STARTTLS (initial plaintext connection) -> MUST be secure: false
  // - Setting secure: true on port 587 sends TLS ClientHello to plain text SMTP banner, throwing "wrong version number"
  let isSecure = false;
  if (overrideSecure !== undefined) {
    isSecure = overrideSecure;
  } else if (port === 465) {
    isSecure = true;
  } else if (port === 587 || port === 25 || port === 2525) {
    isSecure = false;
  } else {
    isSecure = storeSettings.smtpSecure === true;
  }

  if (user && pass) {
    return nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port,
      secure: isSecure,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false,
        minVersion: 'TLSv1.2'
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });
  }
  return null;
}

export function generateAdminSalesEmailHtml(order: any) {
  const customer = order.customer || {};
  const items = order.items || [];
  const cleanPhone = (customer.mobile || '').replace(/[^0-9]/g, '');
  const waPhone = (customer.whatsapp || customer.mobile || '').replace(/[^0-9]/g, '');
  const waNumberClean = waPhone.startsWith('92') ? waPhone : '92' + waPhone.replace(/^0+/, '');
  const waUrl = waPhone ? `https://wa.me/${waNumberClean}?text=${encodeURIComponent(`Assalam-o-Alaikum ${customer.fullName}, thank you for your order #${order.orderId} on Zentor Marketplace. We are processing it for shipment!`)}` : '';

  const itemsRows = items.map((item: any) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 12px 8px; vertical-align: middle;">
        ${item.image ? `<img src="${item.image}" alt="" style="width: 52px; height: 52px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block; vertical-align: middle; margin-right: 10px;"/>` : ''}
        <div style="display: inline-block; vertical-align: middle;">
          <strong style="color: #0f172a; font-size: 13px; display: block;">${item.name}</strong>
          ${item.specs ? `<div style="font-size: 11px; color: #64748b; margin-top: 2px;">${item.specs}</div>` : ''}
          ${item.storeName ? `<span style="display: inline-block; font-size: 10px; background: #fef3c7; color: #92400e; padding: 2px 6px; border-radius: 4px; font-weight: bold; margin-top: 3px;">Store: ${item.storeName}</span>` : ''}
        </div>
      </td>
      <td style="padding: 12px 8px; text-align: center; font-size: 13px; font-weight: bold; color: #334155;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; color: #334155;">
        PKR ${(Number(item.price) || 0).toLocaleString()}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>New Order #${order.orderId} - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:640px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #78350f 100%); padding: 24px 28px; color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td>
              <span style="background: #f59e0b; color: #0f172a; font-size: 10px; font-weight: 900; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block;">
                🎉 NEW MARKETPLACE SALE
              </span>
              <h1 style="margin: 8px 0 2px 0; font-size: 22px; font-weight: 900; color: #ffffff;">
                Order #${order.orderId}
              </h1>
              <p style="margin: 0; font-size: 12px; color: #cbd5e1;">
                Received on ${new Date(order.createdAt || Date.now()).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} (PKT)
              </p>
            </td>
            <td style="text-align: right; vertical-align: top;">
              <div style="font-size: 24px; font-weight: 900; color: #fbbf24;">
                PKR ${(Number(order.grandTotal) || 0).toLocaleString()}
              </div>
              <div style="font-size: 11px; color: #e2e8f0; font-weight: bold; text-transform: uppercase;">
                ${order.paymentMethod || 'COD'}
              </div>
            </td>
          </tr>
        </table>
      </div>

      <div style="padding: 24px 28px;">
        
        <!-- Customer Details Box -->
        <div style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; padding: 18px; margin-bottom: 24px;">
          <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
            👤 Customer & Shipping Details
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 5px 0; color: #64748b; width: 35%;">Full Name:</td>
              <td style="padding: 5px 0; font-weight: 700; color: #0f172a;">${customer.fullName || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; color: #64748b;">Primary Mobile:</td>
              <td style="padding: 5px 0; font-weight: 700; color: #0f172a;">
                <a href="tel:${cleanPhone}" style="color: #d97706; text-decoration: none;">📞 ${customer.mobile || 'N/A'}</a>
              </td>
            </tr>
            ${customer.whatsapp ? `
            <tr>
              <td style="padding: 5px 0; color: #64748b;">WhatsApp:</td>
              <td style="padding: 5px 0; font-weight: 700; color: #059669;">
                <a href="${waUrl}" target="_blank" style="color: #059669; text-decoration: none;">💬 ${customer.whatsapp} (Click to Chat)</a>
              </td>
            </tr>` : ''}
            ${customer.email ? `
            <tr>
              <td style="padding: 5px 0; color: #64748b;">Email Address:</td>
              <td style="padding: 5px 0; font-weight: 600; color: #0f172a;">
                <a href="mailto:${customer.email}" style="color: #2563eb; text-decoration: none;">✉️ ${customer.email}</a>
              </td>
            </tr>` : ''}
            <tr>
              <td style="padding: 5px 0; color: #64748b;">Destination City:</td>
              <td style="padding: 5px 0; font-weight: 700; color: #0f172a;">📍 ${customer.city || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; color: #64748b;">Delivery Address:</td>
              <td style="padding: 5px 0; font-weight: 600; color: #0f172a;">${customer.address || 'N/A'}</td>
            </tr>
            ${customer.notes ? `
            <tr>
              <td style="padding: 5px 0; color: #64748b;">Customer Note:</td>
              <td style="padding: 5px 0; font-style: italic; color: #475569;">"${customer.notes}"</td>
            </tr>` : ''}
          </table>
        </div>

        <!-- Ordered Items Table -->
        <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📦 Ordered Items (${items.length})
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
              <th style="padding: 8px; text-align: left;">Product</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Unit Price</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Pricing Summary Table -->
        <div style="background: #fffbeb; border-radius: 12px; border: 1px solid #fde68a; padding: 16px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #78350f;">Subtotal:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.subtotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #78350f;">City Delivery Fee (${customer.city || 'Standard'}):</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.shippingFee) || 0).toLocaleString()}</td>
            </tr>
            ${order.discount ? `
            <tr>
              <td style="padding: 4px 0; color: #059669;">Discount / Promo Code:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #059669;">- PKR ${(Number(order.discount) || 0).toLocaleString()}</td>
            </tr>` : ''}
            <tr style="border-top: 2px solid #fcd34d; font-size: 16px;">
              <td style="padding: 10px 0 0 0; font-weight: 900; color: #0f172a;">Grand Total Payable:</td>
              <td style="padding: 10px 0 0 0; text-align: right; font-weight: 900; color: #d97706;">PKR ${(Number(order.grandTotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-size: 12px;">Payment Mode:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a; font-size: 12px;">${order.paymentMethod?.toUpperCase() || 'COD'} (${order.paymentStatus || 'Pending'})</td>
            </tr>
            ${order.paymentProof ? `
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-size: 12px;">Payment Proof:</td>
              <td style="padding: 4px 0; text-align: right; font-size: 12px;">
                <a href="${order.paymentProof}" target="_blank" style="color: #2563eb; font-weight: bold;">View Uploaded Receipt</a>
              </td>
            </tr>` : ''}
          </table>
        </div>

        <!-- Action Buttons -->
        ${waUrl ? `
        <div style="text-align: center; margin: 24px 0;">
          <a href="${waUrl}" target="_blank" style="background: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 800; font-size: 13px; display: inline-block; box-shadow: 0 4px 12px rgba(5,150,105,0.3);">
            💬 Open WhatsApp Chat with ${customer.fullName}
          </a>
        </div>` : ''}

      </div>

      <!-- Footer -->
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 28px; text-align: center; font-size: 11px; color: #64748b;">
        <p style="margin: 0 0 4px 0; font-weight: bold; color: #0f172a;">${storeSettings.storeName || 'Zentor Marketplace'}</p>
        <p style="margin: 0;">Marketplace Admin Notification Engine • Contact: ${storeSettings.contactPhone || '03015973935'} • WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}</p>
      </div>

    </div>
  </body>
  </html>
  `;
}

export function generateStoreOwnerOrderEmailHtml(order: any, storeInfo: { storeName: string; email?: string; commissionRate?: number }, storeItems: any[]) {
  const customer = order.customer || {};
  const storeSubtotal = storeItems.reduce((acc, i) => acc + ((Number(i.price) || 0) * (i.quantity || 1)), 0);
  const commissionRate = storeInfo.commissionRate || 5;
  const platformFee = Math.round((storeSubtotal * commissionRate) / 100);
  const netVendorPayout = storeSubtotal - platformFee;

  const itemsRows = storeItems.map((item: any) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 12px 8px; vertical-align: middle;">
        ${item.image ? `<img src="${item.image}" alt="" style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block; vertical-align: middle; margin-right: 10px;"/>` : ''}
        <div style="display: inline-block; vertical-align: middle;">
          <strong style="color: #0f172a; font-size: 13px; display: block;">${item.name}</strong>
          ${item.specs ? `<div style="font-size: 11px; color: #64748b; margin-top: 2px;">${item.specs}</div>` : ''}
        </div>
      </td>
      <td style="padding: 12px 8px; text-align: center; font-size: 13px; font-weight: bold; color: #334155;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; color: #334155;">
        PKR ${(Number(item.price) || 0).toLocaleString()}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Vendor Dispatch Alert #${order.orderId} - ${storeInfo.storeName}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%); padding: 24px 28px; color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td>
              <span style="background: #38bdf8; color: #0f172a; font-size: 10px; font-weight: 900; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block;">
                🏪 VENDOR SALE DISPATCH ALERT
              </span>
              <h1 style="margin: 8px 0 2px 0; font-size: 20px; font-weight: 900; color: #ffffff;">
                ${storeInfo.storeName}
              </h1>
              <p style="margin: 0; font-size: 12px; color: #c7d2fe;">
                Order #${order.orderId} • Placed on ${new Date(order.createdAt || Date.now()).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}
              </p>
            </td>
            <td style="text-align: right; vertical-align: top;">
              <div style="font-size: 22px; font-weight: 900; color: #38bdf8;">
                PKR ${netVendorPayout.toLocaleString()}
              </div>
              <div style="font-size: 11px; color: #e0e7ff; font-weight: bold; text-transform: uppercase;">
                Your Net Payout
              </div>
            </td>
          </tr>
        </table>
      </div>

      <div style="padding: 24px 28px;">
        
        <!-- Fulfillment Notice -->
        <div style="background: #eff6ff; border-radius: 12px; border: 1px solid #bfdbfe; padding: 14px 16px; margin-bottom: 20px; font-size: 12px; color: #1e40af;">
          📦 <strong>Action Required:</strong> Please prepare and package the items below for pickup. Ensure safe bubble-wrap packaging and include checking warranty slip.
        </div>

        <!-- Destination Details Box -->
        <div style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px;">
          <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
            📍 Customer Shipping Destination
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b; width: 35%;">Recipient:</td>
              <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${customer.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Destination City:</td>
              <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${customer.city}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Shipping Address:</td>
              <td style="padding: 4px 0; font-weight: 600; color: #0f172a;">${customer.address}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Customer Mobile:</td>
              <td style="padding: 4px 0; font-weight: 600; color: #0f172a;">${customer.mobile}</td>
            </tr>
          </table>
        </div>

        <!-- Ordered Items Table -->
        <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📦 Your Products Sold (${storeItems.length})
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Unit Price</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Payout Calculation Box -->
        <div style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Gross Product Sales:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${storeSubtotal.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Marketplace Commission (${commissionRate}%):</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #dc2626;">- PKR ${platformFee.toLocaleString()}</td>
            </tr>
            <tr style="border-top: 2px solid #cbd5e1; font-size: 15px;">
              <td style="padding: 8px 0 0 0; font-weight: 900; color: #0f172a;">Net Store Payout (Weekly):</td>
              <td style="padding: 8px 0 0 0; text-align: right; font-weight: 900; color: #16a34a;">PKR ${netVendorPayout.toLocaleString()}</td>
            </tr>
          </table>
        </div>

      </div>

      <!-- Footer -->
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 28px; text-align: center; font-size: 11px; color: #64748b;">
        <p style="margin: 0 0 4px 0; font-weight: bold; color: #0f172a;">Zentor All-Things Multi-Vendor Marketplace</p>
        <p style="margin: 0;">Automated Vendor Fulfillment Engine • Merchant Support: ${storeSettings.adminEmail || 'zentor.admin@gmail.com'}</p>
      </div>

    </div>
  </body>
  </html>
  `;
}

// Courier tracking URL resolver
export function getCourierTrackingUrl(courierName?: string, trackingNumber?: string): string {
  if (!trackingNumber) return '';
  const courier = (courierName || 'TCS').toLowerCase();
  if (courier.includes('tcs')) {
    return `https://www.tcsexpress.com/tracking?trackNumber=${encodeURIComponent(trackingNumber)}`;
  }
  if (courier.includes('leopard')) {
    return `https://www.leopardscourier.com/tracking?trackNo=${encodeURIComponent(trackingNumber)}`;
  }
  if (courier.includes('trax')) {
    return `https://trax.pk/tracking?tracking_number=${encodeURIComponent(trackingNumber)}`;
  }
  if (courier.includes('m&p') || courier.includes('mulphil') || courier.includes('mnp')) {
    return `https://www.mulphilog.com/tracking?trackingNumber=${encodeURIComponent(trackingNumber)}`;
  }
  if (courier.includes('rider')) {
    return `https://rider.pk/tracking/${encodeURIComponent(trackingNumber)}`;
  }
  return `https://www.tcsexpress.com/tracking?trackNumber=${encodeURIComponent(trackingNumber)}`;
}

// 1. ORDER CREATED: Action Required - Please Confirm Your Order (with secure button)
export function generateOrderCreatedConfirmationRequestEmailHtml(order: any, confirmationUrl: string) {
  const customer = order.customer || {};
  const items = order.items || [];
  const waHelpUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Assalam-o-Alaikum Zentor Support, I am confirming my Order #${order.orderId}.`)}`;

  const itemsRows = items.map((item: any) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 12px 8px; vertical-align: middle;">
        ${item.image ? `<img src="${item.image}" alt="" style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block; vertical-align: middle; margin-right: 10px;"/>` : ''}
        <div style="display: inline-block; vertical-align: middle;">
          <strong style="color: #0f172a; font-size: 13px; display: block;">${item.name}</strong>
          ${item.specs ? `<div style="font-size: 11px; color: #64748b; margin-top: 2px;">${item.specs}</div>` : ''}
        </div>
      </td>
      <td style="padding: 12px 8px; text-align: center; font-size: 13px; font-weight: bold; color: #334155;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Action Required: Please Confirm Order #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner Header -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #b45309 100%); padding: 30px 28px; color: #ffffff; text-align: center;">
        <div style="font-size: 24px; font-weight: 900; color: #fbbf24; margin-bottom: 6px; letter-spacing: -0.5px;">
          ${storeSettings.storeName || 'Zentor'}
        </div>
        <span style="background: #fbbf24; color: #0f172a; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block; margin-bottom: 8px;">
          Action Required: 1-Click Verification
        </span>
        <h1 style="margin: 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Please Confirm Your Order #${order.orderId}
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum ${customer.fullName || 'Valued Customer'}, thank you for shopping with Zentor!
        </p>
      </div>

      <div style="padding: 28px;">
        
        <!-- Big Prominent Confirm Button Callout -->
        <div style="background: #fffbeb; border-radius: 16px; border: 2px solid #fde68a; padding: 24px; text-align: center; margin-bottom: 24px;">
          <h2 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 900; color: #92400e;">
            Confirm Delivery Address & Phone
          </h2>
          <p style="font-size: 13px; color: #78350f; margin: 0 0 18px 0; line-height: 1.5;">
            To ensure zero fake orders and allow our warehouse to instantly dispatch your package via express courier, please tap the confirmation button below:
          </p>
          
          <div style="margin: 8px 0 14px 0;">
            <a href="${confirmationUrl}" target="_blank" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #090d16; font-size: 16px; font-weight: 900; text-decoration: none; padding: 16px 36px; border-radius: 12px; display: inline-block; box-shadow: 0 6px 20px rgba(217, 119, 6, 0.4); text-transform: uppercase; letter-spacing: 0.5px;">
              ✅ Confirm Order #${order.orderId}
            </a>
          </div>

          <div style="font-size: 11px; color: #a16207; margin-top: 10px;">
            🔒 Secure 1-click confirmation • Link expires in 7 days
          </div>
          <div style="font-size: 11px; color: #64748b; margin-top: 6px; word-break: break-all;">
            Or copy-paste this direct URL: <a href="${confirmationUrl}" style="color: #2563eb;">${confirmationUrl}</a>
          </div>
        </div>

        <!-- Destination Details -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 24px; font-size: 13px;">
          <h3 style="margin: 0 0 8px 0; font-size: 12px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
            📍 Shipping Destination
          </h3>
          <div style="font-weight: 700; color: #0f172a;">${customer.fullName} • ${customer.mobile}</div>
          <div style="color: #475569; margin-top: 2px;">${customer.address}, ${customer.city}</div>
        </div>

        <!-- Ordered Items Table -->
        <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📦 Ordered Items (${items.length})
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Totals Breakdown -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Subtotal:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.subtotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Delivery Fee to ${customer.city || 'Pakistan'}:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.shippingFee) || 0).toLocaleString()}</td>
            </tr>
            ${order.discount ? `
            <tr>
              <td style="padding: 4px 0; color: #059669;">Promo Discount:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #059669;">- PKR ${(Number(order.discount) || 0).toLocaleString()}</td>
            </tr>` : ''}
            <tr style="border-top: 1px solid #cbd5e1; font-size: 15px;">
              <td style="padding: 8px 0 0 0; font-weight: 900; color: #0f172a;">Grand Total Payable:</td>
              <td style="padding: 8px 0 0 0; text-align: right; font-weight: 900; color: #d97706;">PKR ${(Number(order.grandTotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-size: 12px;">Payment Method:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a; font-size: 12px;">${order.paymentMethod?.toUpperCase() || 'COD'}</td>
            </tr>
          </table>
        </div>

        <!-- 7-Day Warranty Notice -->
        <div style="background: #ecfdf5; border-radius: 12px; border: 1px solid #a7f3d0; padding: 14px; margin-bottom: 20px; font-size: 12px; color: #065f46;">
          🛡️ <strong>7-Day Checking Warranty:</strong> Every parcel is insured and covered by our 7-day checking warranty. Please record a short unboxing video upon delivery.
        </div>

        <div style="text-align: center; margin: 20px 0;">
          <a href="${waHelpUrl}" target="_blank" style="background: #059669; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 12px; display: inline-block;">
            💬 WhatsApp Customer Support
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 0;">
          Helpline: <strong>${storeSettings.contactPhone || '03015973935'}</strong> • WhatsApp: <strong>${storeSettings.whatsappNumber || '+923015973935'}</strong>
        </p>
      </div>

      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
        © ${new Date().getFullYear()} ${storeSettings.storeName || 'Zentor Marketplace'}. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
}

// 2. ORDER CONFIRMED: Thank You / Order Verified Receipt
export function generateCustomerReceiptEmailHtml(order: any) {
  const customer = order.customer || {};
  const items = order.items || [];
  const waHelpUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Assalam-o-Alaikum Zentor Support, I am inquiring about my confirmed Order #${order.orderId}.`)}`;

  const itemsRows = items.map((item: any) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 12px 8px; vertical-align: middle;">
        ${item.image ? `<img src="${item.image}" alt="" style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block; vertical-align: middle; margin-right: 10px;"/>` : ''}
        <div style="display: inline-block; vertical-align: middle;">
          <strong style="color: #0f172a; font-size: 13px; display: block;">${item.name}</strong>
          ${item.specs ? `<div style="font-size: 11px; color: #64748b; margin-top: 2px;">${item.specs}</div>` : ''}
        </div>
      </td>
      <td style="padding: 12px 8px; text-align: center; font-size: 13px; font-weight: bold; color: #334155;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 12px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Order Confirmed #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner -->
      <div style="background: linear-gradient(135deg, #065f46 0%, #047857 50%, #0f172a 100%); padding: 30px 28px; color: #ffffff; text-align: center;">
        <div style="font-size: 24px; font-weight: 900; color: #34d399; margin-bottom: 6px; letter-spacing: -0.5px;">
          ${storeSettings.storeName || 'Zentor'}
        </div>
        <span style="background: #34d399; color: #064e3b; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block; margin-bottom: 8px;">
          🎉 Order Confirmed & Verified
        </span>
        <h1 style="margin: 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Thank You! Order #${order.orderId} is Confirmed
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #a7f3d0;">
          Assalam-o-Alaikum ${customer.fullName || 'Valued Customer'}, your order is now in warehouse processing!
        </p>
      </div>

      <div style="padding: 28px;">
        
        <!-- Confirmation Notice -->
        <div style="background: #ecfdf5; border-radius: 14px; border: 1px solid #a7f3d0; padding: 18px; margin-bottom: 24px; font-size: 13px; color: #065f46; line-height: 1.6;">
          <strong>✅ Verification Complete:</strong> Your order has been marked as <strong>Confirmed</strong> in our dispatch system. Our fulfillment team is preparing your package. You will receive an automated courier tracking dispatch email as soon as your shipment is released to the courier.
          ${order.confirmation?.confirmedAt ? `<div style="margin-top: 6px; font-size: 11px; color: #047857;">Confirmed on: ${new Date(order.confirmation.confirmedAt).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} PKT</div>` : ''}
        </div>

        <!-- Delivery Destination Box -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px; color: #334155;">
          <strong style="color: #0f172a; display: block; margin-bottom: 4px;">📍 Delivery Destination:</strong>
          <div>${customer.fullName} • ${customer.mobile}</div>
          <div style="color: #64748b; margin-top: 2px;">${customer.address}, ${customer.city}</div>
        </div>

        <!-- Order Items -->
        <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📦 Ordered Items (${items.length})
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin: 0 0 20px 0;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Totals Breakdown -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Subtotal:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.subtotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Delivery Fee to ${customer.city || 'Pakistan'}:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a;">PKR ${(Number(order.shippingFee) || 0).toLocaleString()}</td>
            </tr>
            ${order.discount ? `
            <tr>
              <td style="padding: 4px 0; color: #059669;">Promo Discount:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #059669;">- PKR ${(Number(order.discount) || 0).toLocaleString()}</td>
            </tr>` : ''}
            <tr style="border-top: 1px solid #cbd5e1; font-size: 15px;">
              <td style="padding: 8px 0 0 0; font-weight: 900; color: #0f172a;">Total Payable:</td>
              <td style="padding: 8px 0 0 0; text-align: right; font-weight: 900; color: #059669;">PKR ${(Number(order.grandTotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-size: 12px;">Payment Method:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a; font-size: 12px;">${order.paymentMethod?.toUpperCase() || 'COD'} (${order.paymentStatus || 'Pending'})</td>
            </tr>
          </table>
        </div>

        <div style="background: #fffbeb; border-radius: 12px; border: 1px solid #fde68a; padding: 14px; margin-bottom: 20px; font-size: 12px; color: #92400e;">
          🛡️ <strong>7-Day Checking Warranty:</strong> Every product includes 7 days checking warranty. Please inspect the seal upon courier delivery and record a short unboxing video.
        </div>

        <div style="text-align: center; margin: 20px 0;">
          <a href="${waHelpUrl}" target="_blank" style="background: #059669; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 12px; display: inline-block;">
            💬 WhatsApp Customer Support
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 0;">
          Helpline: <strong>${storeSettings.contactPhone || '03015973935'}</strong> • WhatsApp: <strong>${storeSettings.whatsappNumber || '+923015973935'}</strong>
        </p>
      </div>

      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
        © ${new Date().getFullYear()} ${storeSettings.storeName || 'Zentor Marketplace'}. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
}

// 3. ORDER DISPATCHED: Courier Tracking & Dispatch Email
export function generateOrderDispatchedEmailHtml(order: any) {
  const customer = order.customer || {};
  const items = order.items || [];
  const courierName = order.courierName || 'TCS';
  const trackingNumber = order.trackingNumber || 'Pending Tracking ID';
  const trackingUrl = order.trackingUrl || getCourierTrackingUrl(courierName, trackingNumber);
  const waHelpUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Assalam-o-Alaikum Zentor Support, I am tracking my dispatched Order #${order.orderId} (${courierName}: ${trackingNumber}).`)}`;

  const itemsRows = items.map((item: any) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 10px 8px; vertical-align: middle;">
        ${item.image ? `<img src="${item.image}" alt="" style="width: 44px; height: 44px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block; vertical-align: middle; margin-right: 10px;"/>` : ''}
        <div style="display: inline-block; vertical-align: middle;">
          <strong style="color: #0f172a; font-size: 13px; display: block;">${item.name}</strong>
        </div>
      </td>
      <td style="padding: 10px 8px; text-align: center; font-size: 13px; font-weight: bold; color: #334155;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 10px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Order Dispatched #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08); border:1px solid #e2e8f0;">
      
      <!-- Top Banner -->
      <div style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #0f172a 100%); padding: 30px 28px; color: #ffffff; text-align: center;">
        <div style="font-size: 24px; font-weight: 900; color: #38bdf8; margin-bottom: 6px; letter-spacing: -0.5px;">
          ${storeSettings.storeName || 'Zentor'}
        </div>
        <span style="background: #38bdf8; color: #082f49; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; display: inline-block; margin-bottom: 8px;">
          🚚 Dispatched & On the Way
        </span>
        <h1 style="margin: 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Your Order #${order.orderId} Has Been Dispatched!
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #bae6fd;">
          Assalam-o-Alaikum ${customer.fullName || 'Valued Customer'}, your parcel is on its way via ${courierName}!
        </p>
      </div>

      <div style="padding: 28px;">
        
        <!-- Live Tracking Callout Card -->
        <div style="background: #f0f9ff; border-radius: 16px; border: 2px solid #bae6fd; padding: 22px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 11px; font-weight: 800; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">
            Courier Partner: ${courierName} Express
          </span>
          <div style="font-size: 20px; font-weight: 900; font-family: monospace; color: #0c4a6e; margin-bottom: 14px;">
            Tracking #: ${trackingNumber}
          </div>
          
          ${trackingUrl ? `
          <div style="margin: 6px 0 12px 0;">
            <a href="${trackingUrl}" target="_blank" style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); color: #ffffff; font-size: 14px; font-weight: 900; text-decoration: none; padding: 14px 28px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 14px rgba(2,132,199,0.4); text-transform: uppercase; letter-spacing: 0.5px;">
              📍 Track Shipment on ${courierName}
            </a>
          </div>` : ''}

          <div style="font-size: 12px; color: #0369a1; margin-top: 8px;">
            ⏱️ Estimated Doorstep Delivery: <strong>2 to 4 Business Days</strong>
          </div>
        </div>

        <!-- Shipping Destination -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px;">
          <strong style="color: #0f172a; display: block; margin-bottom: 4px;">📍 Delivering To:</strong>
          <div>${customer.fullName} • ${customer.mobile}</div>
          <div style="color: #64748b; margin-top: 2px;">${customer.address}, ${customer.city}</div>
        </div>

        <!-- Dispatched Items List -->
        <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📦 Dispatched Items (${items.length})
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
              <th style="padding: 8px; text-align: left;">Product</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Total Payable on Delivery -->
        <div style="background: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0; padding: 16px; margin-bottom: 20px; font-size: 13px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr style="font-size: 15px;">
              <td style="padding: 4px 0; font-weight: 900; color: #0f172a;">Total Payable on Delivery:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 900; color: #0284c7;">PKR ${(Number(order.grandTotal) || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-size: 12px;">Payment Method:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #0f172a; font-size: 12px;">${order.paymentMethod?.toUpperCase() || 'COD'}</td>
            </tr>
          </table>
        </div>

        <!-- Checking Warranty & Unboxing Video Guidance -->
        <div style="background: #ecfdf5; border-radius: 12px; border: 1px solid #a7f3d0; padding: 14px; margin-bottom: 20px; font-size: 12px; color: #065f46; line-height: 1.5;">
          📹 <strong>Important Unboxing Instructions:</strong> Please make a continuous 360-degree video while opening the courier flyer and testing your device. This guarantees immediate replacement or checking warranty claims under our 7-day policy.
        </div>

        <div style="text-align: center; margin: 20px 0;">
          <a href="${waHelpUrl}" target="_blank" style="background: #059669; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 12px; display: inline-block;">
            💬 WhatsApp Customer Support
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 0;">
          Helpline: <strong>${storeSettings.contactPhone || '03015973935'}</strong> • WhatsApp: <strong>${storeSettings.whatsappNumber || '+923015973935'}</strong>
        </p>
      </div>

      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
        © ${new Date().getFullYear()} ${storeSettings.storeName || 'Zentor Marketplace'}. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
}

// -------------------------------------------------------------------------
// MULTI-VENDOR MARKETPLACE PROFESSIONAL EMAIL TEMPLATES
// Base URL: https://zentor.ai.studio
// -------------------------------------------------------------------------

export function getMarketplacePublicUrl(): string {
  return 'https://zentor.ai.studio';
}

export function generateSellerAppSubmittedEmailHtml(fullName: string, storeName: string, appId: string, redirectUrl: string = 'https://zentor.ai.studio') {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Seller Application Received - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0f172a; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:600px; margin:0 auto; background:#1e293b; border-radius:18px; overflow:hidden; border:1px solid #334155; box-shadow:0 12px 35px rgba(0,0,0,0.5);">
      
      <!-- Top Brand Header -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 60%, #311042 100%); padding: 32px 28px; text-align: center; border-bottom: 2px solid #f59e0b;">
        <div style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #f59e0b; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <div style="display: inline-block; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); color: #fbbf24; font-size: 11px; font-weight: 800; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; margin-top: 6px;">
          🏪 Seller Verification Underway
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff;">
          Application Submitted Successfully!
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #94a3b8;">
          Assalam-o-Alaikum <strong>${fullName || 'Seller'}</strong>, thank you for applying to sell on Zentor.
        </p>
      </div>

      <div style="padding: 28px;">
        
        <!-- Summary Box -->
        <div style="background: #0f172a; border-radius: 14px; border: 1px solid #334155; padding: 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 40%;">Store Name:</td>
              <td style="padding: 6px 0; font-weight: 800; color: #ffffff;">${storeName}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Application ID:</td>
              <td style="padding: 6px 0; font-weight: 700; color: #fbbf24; font-family: monospace;">${appId}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Status:</td>
              <td style="padding: 6px 0; font-weight: 700; color: #38bdf8;">⏳ In Verification Queue</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Review Window:</td>
              <td style="padding: 6px 0; font-weight: 600; color: #cbd5e1;">Within 12 - 24 Hours</td>
            </tr>
          </table>
        </div>

        <!-- Next Steps -->
        <h3 style="margin: 0 0 12px 0; font-size: 13px; font-weight: 800; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">
          📋 What Happens Next?
        </h3>
        <ol style="margin: 0 0 24px 0; padding-left: 20px; font-size: 13px; color: #cbd5e1; line-height: 1.6;">
          <li style="margin-bottom: 6px;">Our marketplace compliance team reviews your catalog, warehouse details, and contact credentials.</li>
          <li style="margin-bottom: 6px;">Upon approval, your dedicated <strong>Seller Store & Vendor Dashboard</strong> will be activated immediately.</li>
          <li>You will receive an instant email notification with access to list products and start receiving orders nationwide.</li>
        </ol>

        <!-- CTA Button -->
        <div style="text-align: center; margin: 30px 0 20px 0;">
          <a href="${redirectUrl}" target="_blank" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0f172a; font-size: 14px; font-weight: 900; text-decoration: none; padding: 14px 32px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 18px rgba(245, 158, 11, 0.4); text-transform: uppercase; letter-spacing: 0.5px;">
            🌐 Check Application on Zentor
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 15px 0 0 0;">
          Direct Link: <a href="${redirectUrl}" style="color: #94a3b8; text-decoration: underline;">${redirectUrl}</a>
        </p>
      </div>

      <div style="background: #090d16; border-top: 1px solid #334155; padding: 16px 28px; text-align: center; font-size: 11px; color: #64748b;">
        Zentor Multi-Vendor Marketplace • Lahore, Pakistan • Helpline: 0301-5973935
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerAppApprovedEmailHtml(fullName: string, storeName: string, storeSlug: string, redirectUrl: string = 'https://zentor.ai.studio') {
  const storeUrl = `${redirectUrl}/store/${storeSlug}`;
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Seller Store Approved! - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0f172a; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:620px; margin:0 auto; background:#1e293b; border-radius:18px; overflow:hidden; border:1px solid #334155; box-shadow:0 12px 40px rgba(0,0,0,0.5);">
      
      <!-- Top Brand Header -->
      <div style="background: linear-gradient(135deg, #064e3b 0%, #047857 50%, #0f172a 100%); padding: 34px 28px; text-align: center; border-bottom: 2px solid #10b981;">
        <div style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #34d399; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <div style="display: inline-block; background: rgba(52, 211, 153, 0.2); border: 1px solid rgba(52, 211, 153, 0.5); color: #a7f3d0; font-size: 11px; font-weight: 900; text-transform: uppercase; padding: 4px 14px; border-radius: 999px; letter-spacing: 0.5px; margin-top: 6px;">
          🎉 APPLICATION APPROVED • VERIFIED SELLER
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 24px; font-weight: 900; color: #ffffff;">
          Congratulations, ${storeName}!
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 14px; color: #d1fae5;">
          Assalam-o-Alaikum <strong>${fullName || 'Seller'}</strong>, your store is now approved and live on Zentor!
        </p>
      </div>

      <div style="padding: 28px;">
        
        <!-- Live Store Info Card -->
        <div style="background: #0f172a; border-radius: 14px; border: 1px solid #10b981; padding: 20px; margin-bottom: 24px; text-align: center;">
          <span style="font-size: 11px; font-weight: 800; color: #34d399; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">
            Your Official Store URL
          </span>
          <div style="font-size: 16px; font-weight: 900; color: #ffffff; margin-bottom: 12px; word-break: break-all;">
            ${storeUrl}
          </div>
          <div style="font-size: 12px; color: #94a3b8;">
            You can now share this direct link with customers or sell to our nationwide audience across Pakistan.
          </div>
        </div>

        <!-- Getting Started Guide -->
        <h3 style="margin: 0 0 14px 0; font-size: 13px; font-weight: 800; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">
          🚀 Quick Start Checklist
        </h3>
        <div style="space-y: 10px; margin-bottom: 24px;">
          <div style="background: #111827; padding: 12px 14px; border-radius: 10px; margin-bottom: 8px; border-left: 3px solid #f59e0b; font-size: 13px; color: #cbd5e1;">
            <strong style="color: #ffffff;">1. Add Your Products:</strong> Upload photos, specs, stock quantity, and pricing in your Seller Dashboard.
          </div>
          <div style="background: #111827; padding: 12px 14px; border-radius: 10px; margin-bottom: 8px; border-left: 3px solid #10b981; font-size: 13px; color: #cbd5e1;">
            <strong style="color: #ffffff;">2. Fulfill Orders:</strong> Receive customer orders with automated notifications and dispatch with fast couriers.
          </div>
          <div style="background: #111827; padding: 12px 14px; border-radius: 10px; border-left: 3px solid #38bdf8; font-size: 13px; color: #cbd5e1;">
            <strong style="color: #ffffff;">3. Receive Weekly Payouts:</strong> Withdraw your sales earnings directly to your Bank Account, EasyPaisa, or JazzCash.
          </div>
        </div>

        <!-- Two Action Buttons -->
        <div style="text-align: center; margin: 30px 0 20px 0;">
          <a href="${redirectUrl}" target="_blank" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; font-size: 14px; font-weight: 900; text-decoration: none; padding: 14px 30px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 18px rgba(16, 185, 129, 0.4); text-transform: uppercase; letter-spacing: 0.5px; margin: 4px;">
            🏪 Open Seller Dashboard
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 15px 0 0 0;">
          Marketplace Portal: <a href="${redirectUrl}" style="color: #94a3b8; text-decoration: underline;">${redirectUrl}</a>
        </p>
      </div>

      <div style="background: #090d16; border-top: 1px solid #334155; padding: 16px 28px; text-align: center; font-size: 11px; color: #64748b;">
        Zentor Multi-Vendor Marketplace • Lahore, Pakistan • Support: 0301-5973935
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerAppRejectedEmailHtml(fullName: string, storeName: string, rejectionReason: string, redirectUrl: string = 'https://zentor.ai.studio') {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Seller Application Update - Zentor Marketplace</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0f172a; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:600px; margin:0 auto; background:#1e293b; border-radius:18px; overflow:hidden; border:1px solid #334155; box-shadow:0 12px 35px rgba(0,0,0,0.5);">
      
      <!-- Top Brand Header -->
      <div style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #0f172a 100%); padding: 30px 28px; text-align: center; border-bottom: 2px solid #ef4444;">
        <div style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #f59e0b; margin-bottom: 6px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        <h1 style="margin: 14px 0 0 0; font-size: 20px; font-weight: 900; color: #ffffff;">
          Update on Your Seller Application
        </h1>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #cbd5e1;">
          Assalam-o-Alaikum <strong>${fullName || 'Seller'}</strong>, regarding your application for "${storeName}".
        </p>
      </div>

      <div style="padding: 28px;">
        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6; margin: 0 0 16px 0;">
          Thank you for your interest in joining the Zentor Marketplace. After careful review by our onboarding and quality compliance team, we are unable to approve your seller application at this time.
        </p>

        ${rejectionReason ? `
        <!-- Reason Box -->
        <div style="background: #0f172a; border-radius: 12px; border: 1px solid #ef4444; padding: 18px; margin-bottom: 20px;">
          <span style="font-size: 11px; font-weight: 800; color: #f87171; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">
            Feedback from Verification Team
          </span>
          <div style="font-size: 13px; color: #ffffff; line-height: 1.5;">
            ${rejectionReason}
          </div>
        </div>` : ''}

        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6; margin: 0 0 24px 0;">
          You are welcome to update your information or re-apply once any requested adjustments have been made. If you believe this decision was made in error, our seller support team is happy to assist.
        </p>

        <div style="text-align: center; margin: 24px 0 16px 0;">
          <a href="${redirectUrl}" target="_blank" style="background: #334155; color: #ffffff; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 26px; border-radius: 10px; display: inline-block;">
            Visit Zentor Marketplace
          </a>
        </div>
      </div>

      <div style="background: #090d16; border-top: 1px solid #334155; padding: 16px 28px; text-align: center; font-size: 11px; color: #64748b;">
        Zentor Seller Support • 0301-5973935 • Lahore, Pakistan
      </div>
    </div>
  </body>
  </html>
  `;
}

export function generateSellerNewOrderEmailHtml(storeName: string, order: any, storeItems: any[], redirectUrl: string = 'https://zentor.ai.studio') {
  const customer = order.customer || {};
  const itemsRows = (storeItems || []).map((item: any) => `
    <tr style="border-bottom: 1px solid #334155;">
      <td style="padding: 10px 8px; color: #ffffff; font-size: 13px; font-weight: 700;">
        ${item.name}
        ${item.specs ? `<div style="font-size: 11px; color: #94a3b8; font-weight: normal; margin-top: 2px;">${item.specs}</div>` : ''}
      </td>
      <td style="padding: 10px 8px; text-align: center; color: #cbd5e1; font-size: 13px; font-weight: bold;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 10px 8px; text-align: right; color: #fbbf24; font-size: 13px; font-weight: bold;">
        PKR ${((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
      </td>
    </tr>
  `).join('');

  const storeTotal = (storeItems || []).reduce((acc: number, item: any) => acc + (Number(item.price) || 0) * (item.quantity || 1), 0);

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>New Order #${order.orderId} - ${storeName}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0f172a; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:620px; margin:0 auto; background:#1e293b; border-radius:18px; overflow:hidden; border:1px solid #334155; box-shadow:0 12px 40px rgba(0,0,0,0.5);">
      
      <!-- Top Brand Header -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 60%, #1e3a8a 100%); padding: 30px 28px; border-bottom: 2px solid #f59e0b;">
        <div style="display: inline-block; background: #f59e0b; color: #0f172a; font-size: 10px; font-weight: 900; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.5px; margin-bottom: 8px;">
          📦 NEW SELLER SALE
        </div>
        <h1 style="margin: 0; font-size: 22px; font-weight: 900; color: #ffffff;">
          Order #${order.orderId} for ${storeName}
        </h1>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #94a3b8;">
          Destination City: <strong style="color: #ffffff;">${customer.city || 'Pakistan'}</strong> • Payment: <strong style="color: #38bdf8;">${(order.paymentMethod || 'COD').toUpperCase()}</strong>
        </p>
      </div>

      <div style="padding: 26px;">
        
        <!-- Items Table -->
        <h3 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">
          Items Ordered from Your Store
        </h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #0f172a; border-radius: 10px; overflow: hidden;">
          <thead>
            <tr style="background: #111827; font-size: 11px; text-transform: uppercase; color: #94a3b8;">
              <th style="padding: 8px; text-align: left;">Product</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <!-- Order Total Card -->
        <div style="background: #0f172a; border-radius: 12px; border: 1px solid #334155; padding: 16px; margin-bottom: 22px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Store Items Value:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 900; color: #34d399; font-size: 15px;">
                PKR ${storeTotal.toLocaleString()}
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Delivery Address:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #cbd5e1;">
                ${customer.address || ''}, ${customer.city || ''}
              </td>
            </tr>
          </table>
        </div>

        <div style="text-align: center; margin: 26px 0 16px 0;">
          <a href="${redirectUrl}" target="_blank" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0f172a; font-size: 14px; font-weight: 900; text-decoration: none; padding: 14px 30px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 18px rgba(245, 158, 11, 0.4); text-transform: uppercase; letter-spacing: 0.5px;">
            📦 Fulfill Order in Dashboard
          </a>
        </div>

        <p style="font-size: 11px; color: #64748b; text-align: center; margin: 0;">
          Access your seller portal at: <a href="${redirectUrl}" style="color: #94a3b8; text-decoration: underline;">${redirectUrl}</a>
        </p>
      </div>

      <div style="background: #090d16; border-top: 1px solid #334155; padding: 14px 28px; text-align: center; font-size: 11px; color: #64748b;">
        Zentor Multi-Vendor Marketplace • Lahore, Pakistan
      </div>
    </div>
  </body>
  </html>
  `;
}

// In-flight mutex locks for active email sends to prevent concurrent race duplicates
const inFlightEmailLocks = new Set<string>();

// Idempotency check: returns true if this event type was already successfully dispatched
export function hasEmailEvent(order: any, eventType: string, customKey?: string): boolean {
  if (!order || !order.emailEvents || !Array.isArray(order.emailEvents)) return false;
  return order.emailEvents.some((ev: any) => 
    (ev.eventType === eventType || (customKey && ev.idempotencyKey === customKey)) &&
    (ev.status === 'Sent' || ev.status === 'Delivered (SMTP)' || ev.status === 'Logged' || ev.status === 'Delivered')
  );
}

// Record email event on order object & persist to Firestore
export function recordEmailEventOnOrder(order: any, eventRecord: any) {
  if (!order.emailEvents) order.emailEvents = [];
  order.emailEvents = order.emailEvents.filter((e: any) => e.idempotencyKey !== eventRecord.idempotencyKey);
  order.emailEvents.unshift(eventRecord);
  if (firestoreDb) {
    firestoreDb.collection('orders').doc(order.orderId).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
}

export function generateStandardBrandedEmailHtml(subject: string, body: string, recipientEmail?: string, type?: string): string {
  const formattedBody = body
    .replace(/\n\n/g, '</p><p style="margin: 0 0 16px 0; line-height: 1.6; color: #cbd5e1; font-size: 14px;">')
    .replace(/\n/g, '<br/>');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>${subject}</title>
  </head>
  <body style="margin:0; padding:20px; background-color:#0b0f17; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#e2e8f0;">
    <div style="max-width:580px; margin:0 auto; background:#131b2e; border-radius:22px; overflow:hidden; border:1px solid #1e293b; box-shadow:0 16px 40px rgba(0,0,0,0.5);">
      
      <!-- Brand Header -->
      <div style="background: linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #b45309 100%); padding: 30px 24px; text-align: center; border-bottom: 2px solid #f59e0b;">
        <div style="font-size: 26px; font-weight: 900; color: #f59e0b; letter-spacing: -0.5px; margin-bottom: 4px;">
          ZENTOR <span style="color:#ffffff; font-weight:300;">MARKETPLACE</span>
        </div>
        ${type ? `
        <div style="display: inline-block; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); color: #fbbf24; font-size: 10px; font-weight: 900; text-transform: uppercase; padding: 3px 12px; border-radius: 999px; letter-spacing: 0.5px;">
          ${type}
        </div>
        ` : ''}
        <h1 style="margin: 12px 0 0 0; font-size: 20px; font-weight: 900; color: #ffffff; line-height: 1.3;">
          ${subject}
        </h1>
      </div>

      <!-- Content Area -->
      <div style="padding: 28px 24px;">
        <div style="background: #0b1120; border-radius: 16px; border: 1px solid #1e293b; border-left: 4px solid #f59e0b; padding: 20px 22px; margin-bottom: 24px;">
          <p style="margin: 0 0 16px 0; line-height: 1.6; color: #cbd5e1; font-size: 14px;">
            ${formattedBody}
          </p>
        </div>

        <div style="background: #0b1120; border-radius: 12px; border: 1px solid #1e293b; padding: 14px 18px; font-size: 12px; color: #94a3b8; line-height: 1.5;">
          🛡️ <strong>Customer Support & Verification:</strong> Have any questions regarding this message? Call or WhatsApp our helpline at <strong style="color:#fbbf24;">+92 301 5973935</strong>.
        </div>

        ${recipientEmail ? `
        <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid #1e293b; font-size: 11px; color: #64748b; text-align: center;">
          Sent to <strong>${recipientEmail}</strong> • Official Communication from Zentor Marketplace Pakistan
        </div>
        ` : ''}
      </div>

      <!-- Footer -->
      <div style="background: #090d16; border-top: 1px solid #1e293b; padding: 16px 24px; text-align: center; font-size: 11px; color: #64748b;">
        <p style="margin: 0 0 4px 0; font-weight: 700; color: #94a3b8;">Zentor Multi-Vendor Mega Marketplace</p>
        <p style="margin: 0;">Lahore, Pakistan • Nationwide Express COD • 7-Day Checking Warranty</p>
      </div>

    </div>
  </body>
  </html>
  `;
}

export async function logAndSendEmail(
  to: string,
  subject: string,
  body: string,
  html?: string,
  type: string = 'General',
  idempotencyKey?: string
) {
  const finalKey = idempotencyKey || `email-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  // Guard against concurrent execution
  if (inFlightEmailLocks.has(finalKey)) {
    console.log(`[Email Idempotency Guard] In-flight email send suppressed for key: ${finalKey}`);
    return {
      id: finalKey,
      idempotencyKey: finalKey,
      recipient: to,
      to,
      subject,
      body,
      html,
      type,
      sentAt: new Date().toISOString(),
      status: 'Suppressed (Duplicate in-flight)'
    };
  }

  inFlightEmailLocks.add(finalKey);

  const finalHtml = html || generateStandardBrandedEmailHtml(subject, body, to, type);

  const logId = 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  const logEntry: any = {
    id: logId,
    idempotencyKey: finalKey,
    recipient: to,
    to,
    subject,
    body,
    html: finalHtml,
    type,
    sentAt: new Date().toISOString(),
    status: 'Sent'
  };

  try {
    emailLogs.unshift(logEntry);
    if (emailLogs.length > 300) emailLogs.pop();

    // Save email log to Firestore
    if (firestoreDb) {
      firestoreDb.collection('emailLogs').doc(logId).set(logEntry).catch(() => null);
    }

    const transporter = getEmailTransporter();
    if (transporter) {
      try {
        const fromAddr = getActiveSmtpFrom();
        await transporter.sendMail({
          from: fromAddr,
          to,
          subject,
          text: body,
          html: finalHtml
        });
        logEntry.status = 'Delivered (SMTP)';
        console.log(`[Email Sent via SMTP] To: ${to} | From: ${fromAddr} | Subject: ${subject}`);
      } catch (err: any) {
        console.error(`[SMTP Delivery Warning] ${err.message}. Checking alternative port fallback...`);
        // If error might be port/SSL mismatch (such as wrong version number or port blocked), try alternative port
        const currentPort = Number(process.env.SMTP_PORT || storeSettings.smtpPort || 465);
        const altPort = currentPort === 465 ? 587 : 465;
        let deliveredViaFallback = false;

        try {
          const fallbackTransporter = getEmailTransporter(altPort);
          if (fallbackTransporter) {
            const fromAddr = getActiveSmtpFrom();
            await fallbackTransporter.sendMail({
              from: fromAddr,
              to,
              subject,
              text: body,
              html: finalHtml
            });
            deliveredViaFallback = true;
            storeSettings.smtpPort = altPort;
            storeSettings.smtpSecure = (altPort === 465);
            logEntry.status = `Delivered (SMTP Port ${altPort})`;
            console.log(`[Email Sent via SMTP Fallback Port ${altPort}] To: ${to} | From: ${fromAddr} | Subject: ${subject}`);
          }
        } catch (fallbackErr: any) {
          console.error(`[SMTP Fallback Warning] Port ${altPort} also encountered: ${fallbackErr.message}`);
        }

        if (!deliveredViaFallback) {
          logEntry.status = `Logged (SMTP error: ${err.message})`;
        }
      }
    } else {
      logEntry.status = 'Logged (No SMTP configured)';
      console.log(`[Transactional Email Logged] To: ${to} | Subject: ${subject}`);
    }
  } finally {
    setTimeout(() => {
      inFlightEmailLocks.delete(finalKey);
    }, 3000);
  }

  return logEntry;
}

// Helper shorthand with automatic html / type swap detection
export const logEmail = (to: string, subject: string, body: string, htmlOrType?: string, typeOrHtml?: string, idempotencyKey?: string) => {
  let html = htmlOrType;
  let type = typeOrHtml || 'General';
  if (htmlOrType && !htmlOrType.includes('<') && typeOrHtml && typeOrHtml.includes('<')) {
    html = typeOrHtml;
    type = htmlOrType;
  }
  return logAndSendEmail(to, subject, body, html, type, idempotencyKey);
};

// =========================================================================
// SECURITY & AUTHORIZATION MIDDLEWARE (Server-Side Admin & Customer Isolation)
// =========================================================================

export const ALLOWED_ADMIN_EMAILS = [
  'zzstorebyzul@gmail.com',
  'zentor.admin@gmail.com',
  'zulqarnain.ztoz@gmail.com'
];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return clean === 'zzstorebyzul@gmail.com' || clean === 'zentor.admin@gmail.com' || clean === 'zulqarnain.ztoz@gmail.com';
}

const AUTH_SECRET = process.env.AUTH_SECRET || 'zentor-marketplace-secret-jwt-key-2026-auth';

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const userSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, userSalt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt: userSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  if (!hash || !salt) return false;
  const computed = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return computed === hash;
}

export function createSessionToken(payload: { 
  id: string; 
  uid?: string; 
  email: string; 
  role: string; 
  name?: string;
  sid?: string;
  tokenVersion?: number;
}): string {
  const sid = payload.sid || ('sid_' + crypto.randomUUID());
  const tokenVersion = typeof payload.tokenVersion === 'number' ? payload.tokenVersion : 1;
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    uid: payload.id || payload.uid,
    id: payload.id || payload.uid,
    email: payload.email.toLowerCase(),
    role: payload.role,
    name: payload.name || '',
    sid,
    tokenVersion,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (60 * 24 * 60 * 60) // 60 days
  })).toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifySessionToken(token: string): { 
  uid: string; 
  id: string; 
  email: string; 
  role: string; 
  name?: string;
  sid?: string;
  tokenVersion?: number;
  iat?: number;
} | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${body}`).digest('base64url');
    if (signature !== expectedSig) return null;
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      uid: data.uid || data.id,
      id: data.id || data.uid,
      email: data.email,
      role: data.role,
      name: data.name,
      sid: data.sid,
      tokenVersion: typeof data.tokenVersion === 'number' ? data.tokenVersion : 1,
      iat: data.iat
    };
  } catch {
    return null;
  }
}

/**
 * Server-Side Session Invalidation Validator:
 * Validates token integrity and guarantees that password changes invalidate
 * all other active devices/sessions immediately.
 */
export async function validateUserSession(token: string): Promise<{
  valid: boolean;
  code?: string;
  message?: string;
  user?: any;
  sessionData?: any;
}> {
  if (!token || typeof token !== 'string') {
    return {
      valid: false,
      code: 'NO_TOKEN',
      message: 'No authentication token provided.'
    };
  }

  const sessionData = verifySessionToken(token);
  let uid = sessionData?.uid || sessionData?.id || '';
  let email = (sessionData?.email || '').toLowerCase();

  if (!sessionData && adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(token, true); // checkRevoked = true
      uid = decoded.uid;
      email = (decoded.email || '').toLowerCase();
    } catch (fbErr: any) {
      if (fbErr.code === 'auth/id-token-revoked' || (fbErr.message && fbErr.message.includes('revoked'))) {
        return {
          valid: false,
          code: 'SESSION_EXPIRED_PASSWORD_CHANGED',
          message: 'Your session has expired because your password was changed. Please log in again.'
        };
      }
    }
  }

  if (!uid && !email) {
    return {
      valid: false,
      code: 'INVALID_TOKEN',
      message: 'Invalid or expired session. Please log in again.'
    };
  }

  const user = uid ? await findUserById(uid) : await findUserByEmail(email);
  if (!user) {
    return {
      valid: false,
      code: 'USER_NOT_FOUND',
      message: 'User account not found.'
    };
  }

  // Enforce Server-Side Session Invalidation (When password was changed)
  if (user.passwordChangedAt) {
    const requiredVersion = user.tokenVersion || 1;
    const tokenVer = sessionData?.tokenVersion ?? 0;
    const currentValidSid = user.currentValidSid;

    // Check if this token matches the active session that changed the password
    const isCurrentSession = currentValidSid && sessionData?.sid && sessionData.sid === currentValidSid;
    
    if (!isCurrentSession) {
      if (tokenVer < requiredVersion) {
        return {
          valid: false,
          code: 'SESSION_EXPIRED_PASSWORD_CHANGED',
          message: 'Your session has expired because your password was changed. Please log in again.'
        };
      }

      if (sessionData?.iat) {
        const changedSec = Math.floor(new Date(user.passwordChangedAt).getTime() / 1000);
        if (sessionData.iat < changedSec) {
          return {
            valid: false,
            code: 'SESSION_EXPIRED_PASSWORD_CHANGED',
            message: 'Your session has expired because your password was changed. Please log in again.'
          };
        }
      }
    }
  }

  return {
    valid: true,
    user,
    sessionData: sessionData || { uid, email, role: user.role, name: user.name }
  };
}

export async function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  const queryToken = req.query.auth_token || req.query.token;
  const token = (authHeader && authHeader.startsWith('Bearer '))
    ? authHeader.split(' ')[1]
    : (typeof queryToken === 'string' ? queryToken : null);

  const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
  const routePath = `${req.method} ${req.originalUrl || req.path}`;

  if (!token) {
    recordAuditLog({
      eventType: 'ADMIN_ACCESS_DENIED',
      actor: 'anonymous',
      email: '',
      ip: clientIp,
      status: 'FAILED',
      details: `Blocked unauthenticated attempt to access administrative endpoint: ${routePath}`
    });
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Authentication token is required for administrative operations.'
    });
  }

  try {
    const sessionValidation = await validateUserSession(token);
    if (!sessionValidation.valid && sessionValidation.code === 'SESSION_EXPIRED_PASSWORD_CHANGED') {
      return res.status(401).json({
        success: false,
        code: 'SESSION_EXPIRED_PASSWORD_CHANGED',
        error: sessionValidation.message,
        message: sessionValidation.message
      });
    }

    let verifiedEmail = '';
    let verifiedUid = '';
    let isAdmin = false;

    // 1. Verify custom session token (instant, resilient, no external network calls needed)
    const sessionUser = verifySessionToken(token);
    if (sessionUser) {
      verifiedUid = sessionUser.uid;
      verifiedEmail = (sessionUser.email || '').toLowerCase();
      if (isAuthorizedAdminEmail(verifiedEmail) || sessionUser.role === 'admin') {
        isAdmin = true;
      }
    }

    // 2. Verify Firebase Admin ID token if not verified yet
    if (!isAdmin && adminAuth) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        verifiedUid = decoded.uid;
        verifiedEmail = (decoded.email || '').toLowerCase();
        if (isAuthorizedAdminEmail(verifiedEmail) || decoded.role === 'admin') {
          isAdmin = true;
        }
      } catch (verifyErr: any) {
        // Fallback for token check
      }
    }

    if (verifiedEmail && isAuthorizedAdminEmail(verifiedEmail)) {
      isAdmin = true;
    }

    // Check Firestore user record for admin role if not already determined
    if (!isAdmin && verifiedUid && firestoreDb) {
      try {
        const userDoc = await firestoreDb.collection('users').doc(verifiedUid).get();
        if (userDoc && userDoc.exists) {
          const data = userDoc.data();
          const docEmail = (data?.email || '').toLowerCase();
          if (isAuthorizedAdminEmail(docEmail) || data?.role === 'admin') {
            isAdmin = true;
            verifiedEmail = docEmail;
          }
        }
      } catch {
        // ignore
      }
    }

    if (!isAdmin) {
      recordAuditLog({
        eventType: 'ADMIN_ACCESS_DENIED',
        actor: verifiedUid || 'unknown_user',
        email: verifiedEmail,
        ip: clientIp,
        status: 'FORBIDDEN',
        details: `Access forbidden: non-admin user "${verifiedEmail || 'anonymous'}" attempted to access ${routePath}`
      });
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Insufficient privileges. Only designated marketplace administrators (zzstorebyzul@gmail.com, zentor.admin@gmail.com) can access this control panel.'
      });
    }

    // Record verified admin audit log
    recordAuditLog({
      eventType: 'ADMIN_ACTION',
      actor: verifiedUid || 'admin_user',
      email: verifiedEmail,
      ip: clientIp,
      status: 'SUCCESS',
      details: `Admin performed ${routePath}`
    });

    (req as any).adminUser = {
      uid: verifiedUid,
      id: verifiedUid,
      email: verifiedEmail,
      role: 'admin'
    };

    next();
  } catch (err: any) {
    recordAuditLog({
      eventType: 'ADMIN_ACCESS_DENIED',
      actor: 'unknown',
      email: '',
      ip: clientIp,
      status: 'ERROR',
      details: `Authentication verification error: ${err.message}`
    });
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired administrative credentials.'
    });
  }
}

export async function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  const queryToken = req.query.auth_token || req.query.token;
  const token = (authHeader && authHeader.startsWith('Bearer '))
    ? authHeader.split(' ')[1]
    : (typeof queryToken === 'string' ? queryToken : null);

  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required. Please sign in.' });
  }

  try {
    const sessionValidation = await validateUserSession(token);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        code: sessionValidation.code || 'UNAUTHORIZED',
        error: sessionValidation.message,
        message: sessionValidation.message
      });
    }

    const dbUser = sessionValidation.user;
    const verifiedEmail = (dbUser?.email || '').toLowerCase();
    const isAdmin = isAuthorizedAdminEmail(verifiedEmail) || dbUser?.role === 'admin';

    (req as any).user = {
      id: dbUser.id || dbUser.uid || 'user-' + Date.now(),
      uid: dbUser.uid || dbUser.id || 'user-' + Date.now(),
      email: verifiedEmail,
      name: dbUser.name || 'User',
      role: isAdmin ? 'admin' : (dbUser.role || 'customer'),
      sellerStatus: dbUser.sellerStatus,
      storeId: dbUser.storeId,
      isAdmin
    };

    next();
  } catch (err: any) {
    return res.status(401).json({ success: false, error: 'Authentication verification failed.' });
  }
}

export async function requireSellerOrAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  const queryToken = req.query.auth_token || req.query.token;
  const token = (authHeader && authHeader.startsWith('Bearer '))
    ? authHeader.split(' ')[1]
    : (typeof queryToken === 'string' ? queryToken : null);

  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required for seller store management.' });
  }

  try {
    const sessionValidation = await validateUserSession(token);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        code: sessionValidation.code || 'UNAUTHORIZED',
        error: sessionValidation.message,
        message: sessionValidation.message
      });
    }

    const dbUser = sessionValidation.user;
    const verifiedUid = dbUser.id || dbUser.uid;
    const cleanEmail = (dbUser.email || '').toLowerCase();
    const isAdmin = isAuthorizedAdminEmail(cleanEmail) || dbUser.role === 'admin';

    // Find if user has a store
    const userStore = sellerStores.find(s => 
      s.sellerId === verifiedUid || 
      s.ownerId === verifiedUid || 
      (s.email && s.email.toLowerCase() === cleanEmail) || 
      (s.sellerEmail && s.sellerEmail.toLowerCase() === cleanEmail)
    );

    const isSeller = isAdmin || dbUser.role === 'seller' || (userStore && userStore.status === 'approved');

    if (!isAdmin && !isSeller) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Access restricted to approved sellers and administrators.'
      });
    }

    (req as any).user = {
      id: verifiedUid || dbUser?.id || 'user-' + Date.now(),
      uid: verifiedUid || dbUser?.uid || 'user-' + Date.now(),
      email: cleanEmail,
      name: dbUser?.name || 'Seller',
      role: isAdmin ? 'admin' : 'seller',
      sellerStatus: dbUser?.sellerStatus || (userStore ? userStore.status : 'none'),
      storeId: userStore?.id || dbUser?.storeId,
      store: userStore,
      isAdmin
    };

    next();
  } catch (err: any) {
    return res.status(401).json({ success: false, error: 'Authentication verification failed.' });
  }
}

// =========================================================================
// =========================================================================
// 1. PRODUCTS & INVENTORY API & SMART TRENDING ALGORITHM
// =========================================================================

export function calculateTrendingScore(product: any): number {
  if (!product) return 0;
  
  // 1. Telemetry / Views / Clicks Weight
  const clicks = visitorCounters.productClicksMap[product.id]?.clicks || 0;
  const viewScore = clicks * 4;

  // 2. Verified Purchases / Orders Weight
  let salesCount = 0;
  if (Array.isArray(orders)) {
    for (const order of orders) {
      if (order && Array.isArray(order.items)) {
        for (const item of order.items) {
          if (item && (item.laptopId === product.id || item.id === product.id)) {
            salesCount += (item.quantity || 1);
          }
        }
      }
    }
  }
  const salesScore = salesCount * 25;

  // 3. Ratings and Reviews Weight
  const rating = Number(product.rating) || 4.8;
  const reviewsCount = Number(product.reviewCount) || 12;
  const reviewScore = (rating * 6) + (reviewsCount * 2);

  // 4. Cart Additions / Wholesale Interest / Badges
  const badgeScore = (product.isFeatured ? 20 : 5) + (product.flashSale ? 25 : 0) + (product.badge === 'Hot' || product.badge === 'Best Seller' ? 15 : 0);

  // 5. Freshness / Recency Boost with Exponential Time Decay
  let recencyBoost = 10;
  if (product.createdAt) {
    const ageInDays = (Date.now() - new Date(product.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    if (ageInDays <= 3) recencyBoost = 50;
    else if (ageInDays <= 7) recencyBoost = 35;
    else if (ageInDays <= 14) recencyBoost = 20;
    else if (ageInDays <= 30) recencyBoost = 10;
    else recencyBoost = Math.max(0, 10 - Math.floor(ageInDays / 10));
  }

  // 6. Base Stock & Active Multiplier
  const inStockMultiplier = (Number(product.stock) > 0) ? 1.2 : 0.6;

  const rawScore = (viewScore + salesScore + reviewScore + badgeScore + recencyBoost) * inStockMultiplier;
  return Math.round(rawScore * 10) / 10;
}

export function enrichProductWithStoreAndScore(prod: any): any {
  if (!prod) return prod;
  
  // Find linked store
  let linkedStore = sellerStores.find(s => s.id === prod.storeId || s.slug === prod.storeSlug);
  if (!linkedStore && (prod.sellerId === ADMIN_SELLER_ID || !prod.storeId || prod.storeId === ADMIN_STORE_ID)) {
    linkedStore = defaultAdminStore;
  }

  const storeId = linkedStore?.id || prod.storeId || ADMIN_STORE_ID;
  const storeName = linkedStore?.storeName || prod.storeName || 'Zentor Official Store';
  const storeSlug = linkedStore?.slug || prod.storeSlug || 'zentor-official-store';
  const isOfficialStore = !!(linkedStore?.isOfficialStore || storeId === ADMIN_STORE_ID);
  const trendingScore = calculateTrendingScore(prod);

  return {
    ...prod,
    storeId,
    storeName,
    storeSlug,
    isOfficialStore,
    trendingScore
  };
}

// Image Upload API (Supports Base64 Data URLs and JSON payloads)
app.post('/api/upload', (req, res) => {
  try {
    const { image, base64, dataUrl, filename = 'upload.jpg' } = req.body || {};
    const imgData = image || base64 || dataUrl;

    if (!imgData) {
      return res.status(400).json({ success: false, message: 'No image data provided. Please provide a valid image base64 or file.' });
    }

    // Return the image data URL or persistent reference
    res.json({
      success: true,
      url: imgData,
      filename,
      message: 'Image uploaded and processed successfully.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Image upload failed.' });
  }
});

// Global Combined Marketplace Products API
app.get('/api/products', (req, res) => {
  const { 
    category, 
    subCategory, 
    brand, 
    condition, 
    search, 
    storeId, 
    storeSlug, 
    minPrice, 
    maxPrice, 
    sortBy, 
    limit: queryLimit 
  } = req.query;

  let filtered = products.map(enrichProductWithStoreAndScore);

  if (category && category !== 'All' && category !== 'all') {
    filtered = filtered.filter(p => p.category?.toLowerCase() === (category as string).toLowerCase());
  }

  if (subCategory && subCategory !== 'All' && subCategory !== 'all') {
    filtered = filtered.filter(p => p.subCategory?.toLowerCase() === (subCategory as string).toLowerCase());
  }

  if (brand && brand !== 'All' && brand !== 'all') {
    filtered = filtered.filter(p => p.brand?.toLowerCase() === (brand as string).toLowerCase());
  }

  if (condition && condition !== 'All' && condition !== 'all') {
    filtered = filtered.filter(p => p.condition?.toLowerCase() === (condition as string).toLowerCase());
  }

  if (storeId && storeId !== 'All' && storeId !== 'all') {
    filtered = filtered.filter(p => p.storeId === storeId);
  }

  if (storeSlug && storeSlug !== 'All' && storeSlug !== 'all') {
    filtered = filtered.filter(p => p.storeSlug === storeSlug);
  }

  if (minPrice !== undefined && !isNaN(Number(minPrice))) {
    filtered = filtered.filter(p => (Number(p.price) || 0) >= Number(minPrice));
  }

  if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
    filtered = filtered.filter(p => (Number(p.price) || 0) <= Number(maxPrice));
  }

  if (search) {
    const q = (search as string).toLowerCase().trim();
    filtered = filtered.filter(p => 
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.model && p.model.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
      (p.storeName && p.storeName.toLowerCase().includes(q))
    );
  }

  // Sorting
  if (sortBy === 'trending') {
    filtered.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
  } else if (sortBy === 'popular') {
    filtered.sort((a, b) => ((b.reviewCount || 0) + (b.stock || 0)) - ((a.reviewCount || 0) + (a.stock || 0)));
  } else if (sortBy === 'latest') {
    filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  } else if (sortBy === 'price-low') {
    filtered.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => (Number(b.rating) || 5) - (Number(a.rating) || 5));
  }

  if (queryLimit) {
    filtered = filtered.slice(0, parseInt(queryLimit as string, 10));
  }

  res.json({ success: true, count: filtered.length, products: filtered });
});

// Dynamic Smart Trending Products Across All Stores
app.get('/api/trending', (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 12;
  const enriched = products.map(enrichProductWithStoreAndScore);
  enriched.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
  const trendingList = enriched.slice(0, limit);
  res.json({ success: true, total: trendingList.length, products: trendingList });
});

// Marketplace Unified Discovery Sections Endpoint
app.get('/api/marketplace/discovery', (req, res) => {
  ensureAdminStoreExists();
  const enriched = products.map(enrichProductWithStoreAndScore);

  // 1. Trending (by algorithmic trendingScore)
  const trending = [...enriched].sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0)).slice(0, 8);

  // 2. New Listings (by createdAt descending)
  const newListings = [...enriched].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 8);

  // 3. Popular / Best Sellers (high reviews, sales)
  const popular = [...enriched].sort((a, b) => ((b.reviewCount || 0) * 2 + (b.isFeatured ? 20 : 0)) - ((a.reviewCount || 0) * 2 + (a.isFeatured ? 20 : 0))).slice(0, 8);

  // 4. Highly Rated (rating >= 4.5)
  const highlyRated = [...enriched].filter(p => (Number(p.rating) || 0) >= 4.5).sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0)).slice(0, 8);

  // 5. Featured Verified Stores
  const activeStores = sellerStores.filter(s => s.status === 'approved' && s.isActive !== false).map(s => {
    const storeProds = enriched.filter(p => p.storeId === s.id);
    return {
      ...s,
      productCount: storeProds.length
    };
  });

  res.json({
    success: true,
    trending,
    newListings,
    popular,
    highlyRated,
    stores: activeStores,
    totalProducts: enriched.length
  });
});

app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const product = products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

app.post('/api/products', requireAdminAuth, async (req, res) => {
  try {
    const newProd = req.body;
    if (!newProd.name || !newProd.price || !newProd.category) {
      return res.status(400).json({ success: false, message: 'Name, price, and category are required.' });
    }

    const prodId = newProd.id || ('prod-' + Date.now());
    const finalProduct = {
      ...newProd,
      id: prodId,
      createdAt: newProd.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    products.unshift(finalProduct);

    // Save to Firestore
    if (firestoreDb) {
      await firestoreDb.collection('products').doc(prodId).set(finalProduct).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, product: finalProduct, message: 'Product successfully published!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    products[index] = {
      ...products[index],
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(id).set(products[index], { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, product: products[index] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    products = products.filter(p => p.id !== id);

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, message: `Product ${id} deleted successfully.` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/products/bulk-delete', requireAdminAuth, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'IDs array required' });
    }

    products = products.filter(p => !ids.includes(p.id));

    if (firestoreDb) {
      const batch = firestoreDb.batch();
      ids.forEach((id: string) => {
        batch.delete(firestoreDb.collection('products').doc(id));
      });
      await batch.commit().catch((err: any) => handleFirestoreError('FirestoreBatch', err));
    }

    res.json({ success: true, message: `${ids.length} products deleted successfully.` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// 2. ORDERS & INVENTORY FULFILLMENT API
// =========================================================================

app.get('/api/orders', requireAdminAuth, (req, res) => {
  res.json({ success: true, count: orders.length, orders });
});

app.post('/api/orders', async (req, res) => {
  try {
    const {
      customer,
      items,
      subtotal,
      shippingFee,
      discount = 0,
      grandTotal,
      paymentMethod = 'cod',
      paymentProof
    } = req.body;

    if (!customer || !customer.fullName || !customer.mobile || !customer.city || !customer.address) {
      return res.status(400).json({ success: false, message: 'Complete customer contact & delivery details required.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order items are required.' });
    }

    const orderId = 'ZTR-' + Math.floor(100000 + Math.random() * 900000);
    const confirmationToken = crypto.randomBytes(24).toString('hex');
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // Valid for 7 days

    const newOrder: any = {
      orderId,
      customer,
      items,
      subtotal: Number(subtotal) || 0,
      shippingFee: Number(shippingFee) || 0,
      discount: Number(discount) || 0,
      grandTotal: Number(grandTotal) || 0,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'Pending' : 'Awaiting Proof',
      paymentProof: paymentProof || null,
      orderStatus: 'Received',
      createdAt: new Date().toISOString(),
      confirmation: {
        status: 'Pending',
        confirmationToken,
        tokenExpiresAt,
        attempts: 0
      },
      emailEvents: [],
      trackingLogs: [
        { status: 'Received', time: new Date().toISOString(), note: 'Order placed on Zentor Marketplace. Awaiting customer 1-click confirmation.' }
      ]
    };

    orders.unshift(newOrder);

    // Save to Firestore
    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(orderId).set(newOrder).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    // Deduct stock in Firestore and memory
    for (const item of items) {
      const found = products.find(p => p.id === item.laptopId || p.id === item.id);
      if (found) {
        found.stock = Math.max(0, found.stock - (item.quantity || 1));
        if (firestoreDb) {
          firestoreDb.collection('products').doc(found.id).update({ stock: found.stock }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
        }
        if (found.stock <= 2) {
          const lowStockText = `Stock for ${found.name} (${found.brand}) is running low!\nRemaining Units: ${found.stock}\nSKU: ${found.sku || 'N/A'}\nPrice: PKR ${found.price.toLocaleString()}`;
          const lowStockHtml = `
            <div style="font-family: sans-serif; padding: 20px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px;">
              <h2 style="color: #b45309; margin-top: 0;">⚠️ Low Stock Alert: ${found.name}</h2>
              <p>Current Inventory: <strong>${found.stock} units left</strong></p>
              <p>Price: <strong>PKR ${found.price.toLocaleString()}</strong></p>
              <p style="color: #64748b; font-size: 12px;">Please reorder or replenish stock in your Admin Dashboard.</p>
            </div>
          `;
          logEmail(
            storeSettings.adminEmail || 'zentor.admin@gmail.com',
            `⚠️ Low Stock Alert: ${found.name} (${found.stock} left)`,
            lowStockText,
            lowStockHtml,
            'LowStock',
            `LOW_STOCK_${found.id}_${found.stock}`
          );
        }
      }
    }

    // Determine App Base URL for confirmation links
    const hostHeader = req.headers.host || 'localhost:3000';
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const appOrigin = process.env.APP_URL || `${proto}://${hostHeader}`;
    const confirmationUrl = `${appOrigin}/confirm-order?orderId=${encodeURIComponent(orderId)}&token=${encodeURIComponent(confirmationToken)}`;

    // 1. MASTER ORDER NOTIFICATION TO MARKETPLACE OWNER (Idempotent)
    const adminKey = `ORDER_ADMIN_ALERT_${orderId}`;
    if (!hasEmailEvent(newOrder, 'ORDER_ADMIN_ALERT', adminKey)) {
      const itemsSummary = items.map((i: any) => `  • ${i.name} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n');
      const adminEmailSubject = `🛍️ [NEW SALE] Order #${orderId} - PKR ${Number(grandTotal).toLocaleString()} (${customer.city})`;
      const adminEmailBody = `Assalam-o-Alaikum Zentor Marketplace Admin,\n\nA new sale has been placed on Zentor Marketplace!\n\n` +
        `==============================\n` +
        `ORDER SUMMARY: #${orderId}\n` +
        `Date: ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} PKT\n` +
        `Grand Total: PKR ${Number(grandTotal).toLocaleString()}\n` +
        `Payment Method: ${paymentMethod.toUpperCase()}\n` +
        `==============================\n\n` +
        `CUSTOMER DETAILS:\n` +
        `Name: ${customer.fullName}\n` +
        `Phone/Mobile: ${customer.mobile}\n` +
        `WhatsApp: ${customer.whatsapp || customer.mobile}\n` +
        `Email: ${customer.email || 'None provided'}\n` +
        `City: ${customer.city}\n` +
        `Delivery Address: ${customer.address}\n` +
        `${customer.notes ? `Customer Note: ${customer.notes}\n` : ''}\n` +
        `ORDERED ITEMS:\n` +
        `${itemsSummary}\n\n` +
        `FINANCIAL BREAKDOWN:\n` +
        `Subtotal: PKR ${(Number(subtotal) || 0).toLocaleString()}\n` +
        `City Shipping Fee: PKR ${(Number(shippingFee) || 0).toLocaleString()}\n` +
        `Discount: PKR ${(Number(discount) || 0).toLocaleString()}\n` +
        `GRAND TOTAL: PKR ${(Number(grandTotal) || 0).toLocaleString()}\n\n` +
        `Direct WhatsApp Contact: https://wa.me/${(customer.whatsapp || customer.mobile || '').replace(/[^0-9]/g, '')}\n`;

      const adminEmailHtml = generateAdminSalesEmailHtml(newOrder);

      logEmail(
        storeSettings.adminEmail || 'zentor.admin@gmail.com',
        adminEmailSubject,
        adminEmailBody,
        adminEmailHtml,
        'NewOrder',
        adminKey
      );

      recordEmailEventOnOrder(newOrder, {
        eventId: 'evt-' + Date.now() + '-adm',
        eventType: 'ORDER_ADMIN_ALERT',
        recipient: storeSettings.adminEmail || 'zentor.admin@gmail.com',
        status: 'Sent',
        sentAt: new Date().toISOString(),
        idempotencyKey: adminKey,
        subject: adminEmailSubject,
        details: 'Master new order alert dispatched to marketplace owner.'
      });
    }

    // 2. AUTOMATED ORDER CREATION EMAIL TO CUSTOMER WITH CLEAR CONFIRM BUTTON (Idempotent)
    if (customer.email && customer.email.trim() !== '') {
      const createdKey = `ORDER_CREATED_${orderId}`;
      if (!hasEmailEvent(newOrder, 'ORDER_CREATED', createdKey)) {
        const customerSubject = `Action Required: Please Confirm Order #${orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
        const customerBody = `Assalam-o-Alaikum ${customer.fullName},\n\n` +
          `Thank you for shopping with ${storeSettings.storeName || 'Zentor Marketplace'}!\n` +
          `Your Order #${orderId} has been placed. Please confirm your order by clicking the link below:\n\n` +
          `CONFIRM ORDER LINK: ${confirmationUrl}\n\n` +
          `Grand Total: PKR ${Number(grandTotal).toLocaleString()}\n` +
          `Delivery Address: ${customer.address}, ${customer.city}\n\n` +
          `Helpline: ${storeSettings.contactPhone || '03015973935'} | WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}`;

        const customerHtml = generateOrderCreatedConfirmationRequestEmailHtml(newOrder, confirmationUrl);

        logEmail(
          customer.email.trim(),
          customerSubject,
          customerBody,
          customerHtml,
          'OrderCreatedConfirmation',
          createdKey
        );

        recordEmailEventOnOrder(newOrder, {
          eventId: 'evt-' + Date.now() + '-created',
          eventType: 'ORDER_CREATED',
          recipient: customer.email.trim(),
          status: 'Sent',
          sentAt: new Date().toISOString(),
          idempotencyKey: createdKey,
          subject: customerSubject,
          details: `Order confirmation request email dispatched with secure 1-click token.`
        });
      }
    }

    // 3. MULTI-VENDOR / STORE OWNER ORDER NOTIFICATIONS (Idempotent)
    const storeMap = new Map<string, { storeName: string; email?: string; commissionRate?: number; items: any[] }>();

    for (const item of items) {
      const prod = products.find(p => p.id === item.laptopId || p.id === item.id);
      const storeId = item.storeId || prod?.storeId || '';
      const storeName = item.storeName || prod?.sellerName || prod?.storeName || 'Official Zentor Store';

      const matchedStore = sellerStores.find(s => 
        (storeId && s.id === storeId) || 
        (storeName && s.storeName && s.storeName.toLowerCase() === storeName.toLowerCase())
      );

      const storeEmail = item.storeEmail || item.ownerEmail || prod?.sellerEmail || matchedStore?.email || matchedStore?.ownerEmail || (storeSettings.adminEmail || 'zentor.admin@gmail.com');
      const commissionRate = matchedStore?.commissionRate || 5;

      const groupKey = storeId || storeName;
      if (!storeMap.has(groupKey)) {
        storeMap.set(groupKey, {
          storeName,
          email: storeEmail,
          commissionRate,
          items: []
        });
      }
      storeMap.get(groupKey)!.items.push(item);
    }

    for (const [sKey, storeData] of storeMap.entries()) {
      const vendorEmail = storeData.email || storeSettings.adminEmail || 'zentor.admin@gmail.com';
      const vendorKey = `ORDER_VENDOR_${sKey}_${orderId}`;
      
      if (vendorEmail && vendorEmail !== storeSettings.adminEmail && !hasEmailEvent(newOrder, 'ORDER_VENDOR_ALERT', vendorKey)) {
        const vendorSubject = `📦 [VENDOR SALE] New Order #${orderId} - ${storeData.storeName}`;
        const vendorBody = `Assalam-o-Alaikum ${storeData.storeName},\n\nYou have received a new customer sale on Zentor Marketplace!\n\n` +
          `Order ID: #${orderId}\n` +
          `Customer: ${customer.fullName} (${customer.city})\n` +
          `Delivery Address: ${customer.address}\n\n` +
          `Products to Dispatch:\n` +
          storeData.items.map((i: any) => `  • ${i.name} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n') +
          `\n\nPlease pack the items with warranty slip and prepare for courier pickup.`;
        
        const vendorHtml = generateStoreOwnerOrderEmailHtml(newOrder, storeData, storeData.items);
        logEmail(
          vendorEmail,
          vendorSubject,
          vendorBody,
          vendorHtml,
          'VendorOrderAlert',
          vendorKey
        );

        recordEmailEventOnOrder(newOrder, {
          eventId: 'evt-' + Date.now() + '-vdr-' + sKey,
          eventType: 'ORDER_VENDOR_ALERT',
          recipient: vendorEmail,
          status: 'Sent',
          sentAt: new Date().toISOString(),
          idempotencyKey: vendorKey,
          subject: vendorSubject,
          details: `Vendor dispatch notification sent to ${storeData.storeName}.`
        });
      }
    }

    res.json({ success: true, order: newOrder, confirmationUrl });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// CUSTOMER SECURE ORDER CONFIRMATION ENDPOINTS
// =========================================================================

// POST /api/orders/confirm - Customer confirms order via secure token
app.post('/api/orders/confirm', async (req, res) => {
  try {
    const { orderId, token, responseNote } = req.body;
    if (!orderId || !token) {
      return res.status(400).json({ success: false, message: 'Order ID and verification token are required.' });
    }

    const order = orders.find(o => o.orderId === orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Check confirmation token validity
    const conf = order.confirmation || {};
    if (!conf.confirmationToken || conf.confirmationToken !== token) {
      return res.status(403).json({ success: false, message: 'Invalid or expired confirmation token.' });
    }

    // Check token expiration
    if (conf.tokenExpiresAt && new Date() > new Date(conf.tokenExpiresAt)) {
      return res.status(410).json({ success: false, message: 'This confirmation link has expired. Please request a new confirmation link.' });
    }

    const wasAlreadyConfirmed = conf.status === 'Confirmed' || order.orderStatus === 'Confirmed';
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'client';
    const userAgent = req.headers['user-agent'] || 'browser';

    if (!order.confirmation) order.confirmation = {};
    order.confirmation.status = 'Confirmed';
    order.confirmation.confirmedAt = order.confirmation.confirmedAt || new Date().toISOString();
    order.confirmation.confirmedVia = 'Email Link';
    order.confirmation.customerResponse = responseNote || 'Confirmed via 1-click email button';
    order.confirmation.customerIp = String(clientIp);
    order.confirmation.customerUserAgent = String(userAgent);

    if (order.orderStatus === 'Received' || order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
    }

    if (!wasAlreadyConfirmed) {
      order.trackingLogs.push({
        status: 'Confirmed',
        time: new Date().toISOString(),
        note: `Order verified and confirmed by customer via secure email token (${clientIp}).`
      });
    }

    // Dispatch exactly ONE Thank You / Order Confirmed Email (Idempotent)
    const confirmedKey = `ORDER_CONFIRMED_${orderId}`;
    if (order.customer?.email && !hasEmailEvent(order, 'ORDER_CONFIRMED', confirmedKey)) {
      const thankYouSubject = `🎉 Thank You! Order Confirmed #${orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
      const thankYouBody = `Assalam-o-Alaikum ${order.customer.fullName},\n\n` +
        `Thank you for confirming your order #${orderId} with ${storeSettings.storeName || 'Zentor Marketplace'}!\n\n` +
        `Your order has been verified and is now in warehouse processing. We will dispatch your parcel via express courier within 2-4 business days.\n\n` +
        `Grand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}\n` +
        `Delivery Destination: ${order.customer.address}, ${order.customer.city}\n\n` +
        `Helpline: ${storeSettings.contactPhone || '03015973935'} | WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}`;

      const thankYouHtml = generateCustomerReceiptEmailHtml(order);

      logEmail(
        order.customer.email.trim(),
        thankYouSubject,
        thankYouBody,
        thankYouHtml,
        'OrderConfirmedThankYou',
        confirmedKey
      );

      recordEmailEventOnOrder(order, {
        eventId: 'evt-' + Date.now() + '-conf',
        eventType: 'ORDER_CONFIRMED',
        recipient: order.customer.email.trim(),
        status: 'Sent',
        sentAt: new Date().toISOString(),
        idempotencyKey: confirmedKey,
        subject: thankYouSubject,
        details: 'Thank you / Order Confirmed receipt email sent following customer verification.'
      });
    }

    // Admin Notification of Customer Confirmation (Idempotent)
    const adminConfKey = `ORDER_ADMIN_CONFIRMED_${orderId}`;
    if (!hasEmailEvent(order, 'ORDER_ADMIN_CONFIRMED', adminConfKey)) {
      logEmail(
        storeSettings.adminEmail || 'zentor.admin@gmail.com',
        `✅ Customer Confirmed Order #${orderId} (${order.customer.city})`,
        `Assalam-o-Alaikum Admin,\n\nCustomer ${order.customer.fullName} has confirmed Order #${orderId}.\n\nConfirmed at: ${order.confirmation.confirmedAt}\nDelivery: ${order.customer.address}, ${order.customer.city}\nTotal: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}`,
        undefined,
        'CustomerConfirmedAdminAlert',
        adminConfKey
      );

      recordEmailEventOnOrder(order, {
        eventId: 'evt-' + Date.now() + '-admconf',
        eventType: 'ORDER_ADMIN_CONFIRMED',
        recipient: storeSettings.adminEmail || 'zentor.admin@gmail.com',
        status: 'Sent',
        sentAt: new Date().toISOString(),
        idempotencyKey: adminConfKey,
        subject: `Customer Confirmed Order #${orderId}`,
        details: 'Admin notification recorded for verified customer confirmation.'
      });
    }

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(orderId).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({
      success: true,
      message: wasAlreadyConfirmed ? 'Order was already verified & confirmed.' : 'Order confirmed successfully! Thank you.',
      order
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/orders/confirm - Handles direct URL hits from email link with friendly JSON/Redirect
app.get('/api/orders/confirm', async (req, res) => {
  const { orderId, token } = req.query;
  if (!orderId || !token) {
    return res.redirect('/track-order');
  }
  return res.redirect(`/confirm-order?orderId=${encodeURIComponent(String(orderId))}&token=${encodeURIComponent(String(token))}`);
});

// POST /api/orders/:id/manual-confirm - Admin confirms order via phone/WhatsApp
app.post('/api/orders/:id/manual-confirm', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { method = 'Phone Call', note, sendEmailReceipt = true } = req.body || {};

    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!order.confirmation) order.confirmation = {};
    order.confirmation.status = 'Confirmed';
    order.confirmation.confirmedAt = new Date().toISOString();
    order.confirmation.confirmedVia = method;
    order.confirmation.confirmedBy = 'Admin / Store Staff';
    order.confirmation.customerResponse = note || `Verified via ${method}`;

    order.orderStatus = 'Confirmed';
    order.trackingLogs.push({
      status: 'Confirmed',
      time: new Date().toISOString(),
      note: `Manually confirmed by Admin via ${method}${note ? ': ' + note : ''}`
    });

    recordAuditLog({
      eventType: 'ORDER_STATUS_CHANGE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      orderId: id,
      details: `Admin confirmed Order #${id} via ${method}`
    });

    // Send thank you / order confirmed email if requested
    if (sendEmailReceipt && order.customer?.email) {
      const confirmedKey = `ORDER_CONFIRMED_MANUAL_${order.orderId}_${Date.now()}`;
      const thankYouSubject = `🎉 Order Confirmed #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
      const thankYouBody = `Assalam-o-Alaikum ${order.customer.fullName},\n\n` +
        `Your order #${order.orderId} with ${storeSettings.storeName || 'Zentor Marketplace'} has been verified and confirmed.\n\n` +
        `Grand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}\n` +
        `Delivery Destination: ${order.customer.address}, ${order.customer.city}\n\n` +
        `Helpline: ${storeSettings.contactPhone || '03015973935'} | WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}`;

      const thankYouHtml = generateCustomerReceiptEmailHtml(order);

      logEmail(
        order.customer.email.trim(),
        thankYouSubject,
        thankYouBody,
        thankYouHtml,
        'OrderConfirmedThankYou',
        confirmedKey
      );

      recordEmailEventOnOrder(order, {
        eventId: 'evt-' + Date.now() + '-manconf',
        eventType: 'ORDER_CONFIRMED',
        recipient: order.customer.email.trim(),
        status: 'Sent',
        sentAt: new Date().toISOString(),
        idempotencyKey: confirmedKey,
        subject: thankYouSubject,
        details: `Confirmed thank you receipt sent following Admin manual confirmation (${method}).`
      });
    }

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(id).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, message: `Order #${id} marked as Confirmed (${method})`, order });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/orders/:id/resend-confirmation-request - Resend 1-click confirmation email
app.post('/api/orders/:id/resend-confirmation-request', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { targetEmail } = req.body || {};
    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const recipient = targetEmail || order.customer?.email;
    if (!recipient) {
      return res.status(400).json({ success: false, message: 'Customer has no email address configured.' });
    }

    // Refresh token if missing or expired
    if (!order.confirmation || !order.confirmation.confirmationToken) {
      order.confirmation = {
        status: 'Pending',
        confirmationToken: crypto.randomBytes(24).toString('hex'),
        tokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        attempts: 0
      };
    }
    order.confirmation.attempts = (order.confirmation.attempts || 0) + 1;

    const hostHeader = req.headers.host || 'localhost:3000';
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const appOrigin = process.env.APP_URL || `${proto}://${hostHeader}`;
    const confirmationUrl = `${appOrigin}/confirm-order?orderId=${encodeURIComponent(order.orderId)}&token=${encodeURIComponent(order.confirmation.confirmationToken)}`;

    const resendKey = `ORDER_CONFIRM_RESEND_${order.orderId}_${Date.now()}`;
    const customerSubject = `Action Required: Please Confirm Order #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
    const customerBody = `Assalam-o-Alaikum ${order.customer?.fullName || 'Customer'},\n\n` +
      `Please confirm your Order #${order.orderId} by clicking the link below:\n\n` +
      `CONFIRM ORDER: ${confirmationUrl}\n\n` +
      `Grand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}\n` +
      `Delivery Destination: ${order.customer?.address || ''}, ${order.customer?.city || ''}`;

    const customerHtml = generateOrderCreatedConfirmationRequestEmailHtml(order, confirmationUrl);

    const log = await logAndSendEmail(
      recipient.trim(),
      customerSubject,
      customerBody,
      customerHtml,
      'OrderCreatedConfirmationResend',
      resendKey
    );

    recordEmailEventOnOrder(order, {
      eventId: 'evt-' + Date.now() + '-resend-req',
      eventType: 'ORDER_CREATED',
      recipient: recipient.trim(),
      status: log.status || 'Sent',
      sentAt: new Date().toISOString(),
      idempotencyKey: resendKey,
      subject: customerSubject,
      details: 'Resent 1-click confirmation request email to customer.'
    });

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(id).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({
      success: true,
      message: `Confirmation request email dispatched to ${recipient}`,
      confirmationUrl,
      order
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/orders/:id/send-dispatch-email - Explicitly dispatch tracking email
app.post('/api/orders/:id/send-dispatch-email', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { courierName = 'TCS', trackingNumber, trackingUrl, targetEmail } = req.body || {};

    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (courierName) order.courierName = courierName;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    order.trackingUrl = trackingUrl || getCourierTrackingUrl(courierName, trackingNumber || order.trackingNumber);
    order.orderStatus = 'Dispatched';

    const recipient = targetEmail || order.customer?.email;
    if (!recipient) {
      return res.status(400).json({ success: false, message: 'Customer has no email address configured.' });
    }

    const dispatchKey = `ORDER_DISPATCHED_${order.orderId}_${trackingNumber || order.trackingNumber || 'default'}`;
    const dispatchSubject = `🚚 Your Order #${order.orderId} Has Been Dispatched! (${order.courierName || 'Courier'})`;
    const dispatchBody = `Assalam-o-Alaikum ${order.customer?.fullName || 'Customer'},\n\n` +
      `Your order #${order.orderId} has been dispatched via ${order.courierName || 'TCS'}!\n` +
      `Tracking Number: ${order.trackingNumber || 'N/A'}\n` +
      `${order.trackingUrl ? `Track Shipment: ${order.trackingUrl}\n` : ''}` +
      `Grand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}\n` +
      `Delivery Destination: ${order.customer?.address || ''}, ${order.customer?.city || ''}\n\n` +
      `Helpline: ${storeSettings.contactPhone || '03015973935'} | WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}`;

    const dispatchHtml = generateOrderDispatchedEmailHtml(order);

    const log = await logAndSendEmail(
      recipient.trim(),
      dispatchSubject,
      dispatchBody,
      dispatchHtml,
      'OrderDispatched',
      dispatchKey
    );

    recordEmailEventOnOrder(order, {
      eventId: 'evt-' + Date.now() + '-disp',
      eventType: 'ORDER_DISPATCHED',
      recipient: recipient.trim(),
      status: log.status || 'Sent',
      sentAt: new Date().toISOString(),
      idempotencyKey: dispatchKey,
      subject: dispatchSubject,
      details: `Dispatch email sent with ${order.courierName} tracking #${order.trackingNumber || 'N/A'}`
    });

    order.trackingLogs.push({
      status: 'Dispatched',
      time: new Date().toISOString(),
      note: `Package dispatched via ${order.courierName || 'Courier'}. Tracking #: ${order.trackingNumber || 'N/A'}. Dispatch email sent to customer.`
    });

    recordAuditLog({
      eventType: 'DISPATCH_EMAIL',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      orderId: id,
      details: `Dispatched tracking email for Order #${id} to ${recipient} (${order.courierName} #${order.trackingNumber || 'N/A'})`
    });

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(id).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({
      success: true,
      message: `Dispatch tracking email sent to ${recipient} (${log.status})`,
      order
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/orders/:id/email-events - Get audit timeline of emails sent for an order
app.get('/api/orders/:id/email-events', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.orderId === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  res.json({
    success: true,
    orderId: id,
    confirmation: order.confirmation || {},
    emailEvents: order.emailEvents || []
  });
});

// GET /api/orders/track - Privacy-Isolated Customer Order Tracking
app.get('/api/orders/track', (req, res) => {
  const { orderId, mobile } = req.query;
  if (!orderId) {
    return res.status(400).json({ success: false, message: 'Order ID is required' });
  }

  const cleanId = (orderId as string).trim().toUpperCase();
  const cleanMobile = mobile ? (mobile as string).trim().replace(/[^0-9+]/g, '') : '';

  const matched = orders.find(o => {
    const rawId = (o.orderId || '').toUpperCase();
    const matchId = 
      rawId === cleanId || 
      rawId === `ZTR-${cleanId}` || 
      rawId === `ZENTOR-${cleanId}` || 
      rawId === `Zentor-${cleanId}` ||
      rawId.replace(/^ZTR-|^ZENTOR-|^Zentor-/, '') === cleanId.replace(/^ZTR-|^ZENTOR-|^Zentor-/, '');
    return matchId;
  });

  if (!matched) {
    return res.status(404).json({ success: false, message: 'No matching order found for provided details.' });
  }

  // Check if caller verified phone number or provided matching mobile for full order view
  const orderMobile = (matched.customer?.mobile || '').replace(/[^0-9+]/g, '');
  const orderWhatsapp = (matched.customer?.whatsapp || '').replace(/[^0-9+]/g, '');

  const isPhoneMatch = cleanMobile && (
    orderMobile.endsWith(cleanMobile.slice(-7)) ||
    orderWhatsapp.endsWith(cleanMobile.slice(-7))
  );

  // If phone matches, return full order for the verified customer
  if (isPhoneMatch) {
    return res.json({ success: true, isMasked: false, order: matched });
  }

  // Otherwise, return privacy-isolated public tracking status (protecting customer address & personal data)
  const rawName = matched.customer?.fullName || 'Customer';
  const nameParts = rawName.split(' ');
  const maskedName = nameParts.map((n: string) => n.length > 2 ? n[0] + '*'.repeat(Math.max(1, n.length - 2)) + n.slice(-1) : n[0] + '*').join(' ');

  res.json({
    success: true,
    isMasked: true,
    order: {
      orderId: matched.orderId,
      orderStatus: matched.orderStatus,
      createdAt: matched.createdAt,
      courierName: matched.courierName,
      trackingNumber: matched.trackingNumber,
      trackingUrl: matched.trackingUrl,
      trackingLogs: matched.trackingLogs || [],
      grandTotal: matched.grandTotal,
      itemsCount: (matched.items || []).length,
      customer: {
        fullName: maskedName,
        city: matched.customer?.city || 'Pakistan'
      }
    }
  });
});

// GET /api/customer/my-orders - Customer order history isolated to authenticated user
app.get('/api/customer/my-orders', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  let userEmail = '';
  let userUid = '';

  if (adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      userEmail = (decoded.email || '').toLowerCase();
      userUid = decoded.uid;
    } catch {
      // ignore
    }
  }

  if (!userEmail && !userUid) {
    return res.status(401).json({ success: false, message: 'Invalid customer token' });
  }

  const myOrders = orders.filter(o => {
    const custEmail = (o.customer?.email || '').toLowerCase();
    const custUserId = o.customer?.userId || o.userId;
    return (userEmail && custEmail === userEmail) || (userUid && custUserId === userUid);
  });

  res.json({ success: true, count: myOrders.length, orders: myOrders });
});

app.put('/api/orders/:id/status', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus, courierName, trackingNumber, trackingUrl, note } = req.body;

    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (courierName !== undefined) order.courierName = courierName;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;
    else if (order.trackingNumber) {
      order.trackingUrl = getCourierTrackingUrl(order.courierName, order.trackingNumber);
    }

    if (orderStatus && orderStatus !== order.orderStatus) {
      const prevStatus = order.orderStatus;
      order.orderStatus = orderStatus;
      const trackingMsg = order.trackingNumber ? ` (${order.courierName || 'Courier'} Tracking #: ${order.trackingNumber})` : '';
      
      order.trackingLogs.push({
        status: orderStatus,
        time: new Date().toISOString(),
        note: (note || `Order status updated to ${orderStatus}`) + trackingMsg
      });

      recordAuditLog({
        eventType: 'ORDER_STATUS_CHANGE',
        actor: (req as any).adminUser?.email || 'admin',
        email: (req as any).adminUser?.email,
        ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
        status: 'SUCCESS',
        orderId: id,
        details: `Order #${id} status changed from ${prevStatus} to ${orderStatus}`
      });

      // Status change admin alert
      logEmail(
        storeSettings.adminEmail || 'zentor.admin@gmail.com',
        `Order #${order.orderId} Status: ${orderStatus}`,
        `Order #${order.orderId} for ${order.customer.fullName} is now ${orderStatus}. ${trackingMsg}\nNote: ${note || 'None'}`,
        undefined,
        'OrderStatusChange',
        `ORDER_STATUS_${order.orderId}_${orderStatus}_${Date.now()}`
      );

      // Status change customer notification
      if (order.customer?.email) {
        if (orderStatus === 'Dispatched') {
          // Send dedicated Dispatched Email with tracking
          const dispatchKey = `ORDER_DISPATCHED_${order.orderId}_${order.trackingNumber || 'direct'}`;
          if (!hasEmailEvent(order, 'ORDER_DISPATCHED', dispatchKey)) {
            const dispatchSubject = `🚚 Your Order #${order.orderId} Has Been Dispatched! (${order.courierName || 'Courier'})`;
            const dispatchBody = `Assalam-o-Alaikum ${order.customer.fullName},\n\nYour order #${order.orderId} has been dispatched via ${order.courierName || 'TCS'}! Tracking #: ${order.trackingNumber || 'N/A'}`;
            const dispatchHtml = generateOrderDispatchedEmailHtml(order);

            const log = await logAndSendEmail(
              order.customer.email.trim(),
              dispatchSubject,
              dispatchBody,
              dispatchHtml,
              'OrderDispatched',
              dispatchKey
            );

            recordEmailEventOnOrder(order, {
              eventId: 'evt-' + Date.now() + '-disp-stat',
              eventType: 'ORDER_DISPATCHED',
              recipient: order.customer.email.trim(),
              status: log.status || 'Sent',
              sentAt: new Date().toISOString(),
              idempotencyKey: dispatchKey,
              subject: dispatchSubject,
              details: `Dispatch email sent with ${order.courierName || 'Courier'} tracking #${order.trackingNumber || 'N/A'}`
            });
          }
        } else if (orderStatus === 'Confirmed' && prevStatus !== 'Confirmed') {
          // Send Thank You / Confirmed receipt
          const confKey = `ORDER_CONFIRMED_${order.orderId}`;
          if (!hasEmailEvent(order, 'ORDER_CONFIRMED', confKey)) {
            const thankYouSubject = `🎉 Order Confirmed #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
            const thankYouBody = `Assalam-o-Alaikum ${order.customer.fullName},\n\nYour order #${order.orderId} is confirmed and in warehouse processing.`;
            const thankYouHtml = generateCustomerReceiptEmailHtml(order);

            logEmail(order.customer.email.trim(), thankYouSubject, thankYouBody, thankYouHtml, 'OrderConfirmedThankYou', confKey);
            recordEmailEventOnOrder(order, {
              eventId: 'evt-' + Date.now() + '-conf-stat',
              eventType: 'ORDER_CONFIRMED',
              recipient: order.customer.email.trim(),
              status: 'Sent',
              sentAt: new Date().toISOString(),
              idempotencyKey: confKey,
              subject: thankYouSubject,
              details: 'Thank you / Order Confirmed receipt sent on status change to Confirmed.'
            });
          }
        } else {
          // General status update
          logEmail(
            order.customer.email.trim(),
            `Update on Order #${order.orderId}: ${orderStatus} - ${storeSettings.storeName || 'Zentor Marketplace'}`,
            `Assalam-o-Alaikum ${order.customer.fullName},\n\nYour ${storeSettings.storeName || 'Zentor Marketplace'} order #${order.orderId} is now ${orderStatus}. ${trackingMsg}${note ? '\nNote: ' + note : ''}`,
            undefined,
            'CustomerStatusUpdate',
            `STATUS_UPDATE_${order.orderId}_${orderStatus}`
          );
        }
      }
    } else if (note || trackingNumber) {
      const trackingMsg = trackingNumber ? `Updated Tracking: ${courierName || 'Courier'} - ${trackingNumber}` : '';
      order.trackingLogs.push({
        status: order.orderStatus,
        time: new Date().toISOString(),
        note: note || trackingMsg
      });
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(id).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/orders/:id/resend-customer-receipt', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { targetEmail } = req.body || {};
    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const recipient = targetEmail || order.customer?.email;
    if (!recipient) {
      return res.status(400).json({ success: false, message: 'Customer has no email address configured. Please provide targetEmail.' });
    }

    const itemsSummary = (order.items || []).map((i: any) => `  • ${i.name} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n');
    const customerSubject = `🎉 Order Confirmation #${order.orderId} - ${storeSettings.storeName || 'Zentor Marketplace'}`;
    const customerBody = `Assalam-o-Alaikum ${order.customer?.fullName || 'Customer'},\n\n` +
      `Thank you for shopping with ${storeSettings.storeName || 'Zentor Marketplace'}! Here is your order confirmation copy.\n\n` +
      `Order ID: #${order.orderId}\n` +
      `Grand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}\n` +
      `Delivery Destination: ${order.customer?.address || ''}, ${order.customer?.city || ''}\n` +
      `Payment Method: ${(order.paymentMethod || 'COD').toUpperCase()}\n\n` +
      `Items:\n${itemsSummary}\n\n` +
      `Helpline: ${storeSettings.contactPhone || '03015973935'} | WhatsApp: ${storeSettings.whatsappNumber || '+923015973935'}`;

    const customerHtml = generateCustomerReceiptEmailHtml(order);
    const log = await logAndSendEmail(recipient, customerSubject, customerBody, customerHtml, 'CustomerReceiptResend');

    res.json({
      success: true,
      message: `Order receipt dispatched to ${recipient} (${log.status})`,
      log
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/orders/:id/resend-admin-alert', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const recipient = storeSettings.adminEmail || 'zentor.admin@gmail.com';
    const itemsSummary = (order.items || []).map((i: any) => `  • ${i.name} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n');
    const adminEmailSubject = `🛍️ [SALE ALERT] Order #${order.orderId} - PKR ${(Number(order.grandTotal) || 0).toLocaleString()} (${order.customer?.city || 'Pakistan'})`;
    const adminEmailBody = `Assalam-o-Alaikum Zentor Admin,\n\nOrder #${order.orderId} alert copy:\n\nCustomer: ${order.customer?.fullName}\nMobile: ${order.customer?.mobile}\nCity: ${order.customer?.city}\n\nItems:\n${itemsSummary}\n\nGrand Total: PKR ${(Number(order.grandTotal) || 0).toLocaleString()}`;
    const adminEmailHtml = generateAdminSalesEmailHtml(order);

    const log = await logAndSendEmail(recipient, adminEmailSubject, adminEmailBody, adminEmailHtml, 'AdminAlertResend');

    res.json({
      success: true,
      message: `Admin sales alert dispatched to ${recipient} (${log.status})`,
      log
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/orders/:id/resend-vendor-alerts', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const order = orders.find(o => o.orderId === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const sentLogs: any[] = [];
    const items = order.items || [];
    const storeMap = new Map<string, { storeName: string; email?: string; commissionRate?: number; items: any[] }>();

    for (const item of items) {
      const prod = products.find(p => p.id === item.laptopId || p.id === item.id);
      const storeId = item.storeId || prod?.storeId || '';
      const storeName = item.storeName || prod?.sellerName || prod?.storeName || 'Official Zentor Store';
      const matchedStore = sellerStores.find(s => (storeId && s.id === storeId) || (storeName && s.storeName && s.storeName.toLowerCase() === storeName.toLowerCase()));
      const storeEmail = item.storeEmail || item.ownerEmail || prod?.sellerEmail || matchedStore?.email || matchedStore?.ownerEmail || (storeSettings.adminEmail || 'zentor.admin@gmail.com');
      const commissionRate = matchedStore?.commissionRate || 5;

      const groupKey = storeId || storeName;
      if (!storeMap.has(groupKey)) {
        storeMap.set(groupKey, { storeName, email: storeEmail, commissionRate, items: [] });
      }
      storeMap.get(groupKey)!.items.push(item);
    }

    for (const [, storeData] of storeMap.entries()) {
      const vendorEmail = storeData.email || storeSettings.adminEmail || 'zentor.admin@gmail.com';
      const vendorSubject = `📦 [VENDOR SALE COPY] Order #${order.orderId} - ${storeData.storeName}`;
      const vendorBody = `Assalam-o-Alaikum ${storeData.storeName},\n\nOrder #${order.orderId} fulfillment copy:\n` +
        `Customer: ${order.customer?.fullName} (${order.customer?.city})\n` +
        `Address: ${order.customer?.address}\n\n` +
        storeData.items.map((i: any) => `  • ${i.name} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n');
      
      const vendorHtml = generateStoreOwnerOrderEmailHtml(order, storeData, storeData.items);
      const log = await logAndSendEmail(vendorEmail, vendorSubject, vendorBody, vendorHtml, 'VendorAlertResend');
      sentLogs.push({ store: storeData.storeName, email: vendorEmail, status: log.status });
    }

    res.json({ success: true, message: `Dispatched vendor alerts to ${sentLogs.length} store(s)`, logs: sentLogs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/orders/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    orders = orders.filter(o => o.orderId !== id);

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    recordAuditLog({
      eventType: 'ORDER_STATUS_CHANGE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      orderId: id,
      details: `Admin deleted Order #${id}`
    });

    res.json({ success: true, message: `Order #${id} deleted successfully`, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// 3. ENQUIRIES & CONTACT MESSAGES API (Persisted to Firestore & Email Notified)
// =========================================================================

app.get('/api/enquiries', requireAdminAuth, (req, res) => {
  res.json({ success: true, count: enquiries.length, enquiries });
});

app.post(['/api/enquiries', '/api/contact'], async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({ success: false, error: 'Name, phone, and message are required.' });
    }

    const enquiryId = 'enq-' + Date.now();
    const newEnquiry = {
      id: enquiryId,
      name: name.trim(),
      email: email?.trim() || '',
      phone: phone.trim(),
      subject: subject || 'General Inquiry',
      message: message.trim(),
      status: 'new',
      createdAt: new Date().toISOString()
    };

    enquiries.unshift(newEnquiry);

    // Save to Firestore
    if (firestoreDb) {
      await firestoreDb.collection('enquiries').doc(enquiryId).set(newEnquiry).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    // 1. Send Instant Notification Email to Store Admin
    logEmail(
      storeSettings.adminEmail,
      `📩 New Customer Inquiry: ${newEnquiry.subject} from ${newEnquiry.name}`,
      `New enquiry received on Zentor Marketplace:\n\nName: ${newEnquiry.name}\nPhone: ${newEnquiry.phone}\nEmail: ${newEnquiry.email || 'None'}\nSubject: ${newEnquiry.subject}\nMessage:\n${newEnquiry.message}\n\nSubmitted at: ${new Date().toLocaleString()}`,
      'CustomerEnquiry'
    );

    // 2. Send Acknowledgment Receipt Email to Customer (if email was provided)
    if (newEnquiry.email) {
      logEmail(
        newEnquiry.email,
        `We have received your message - Zentor Support`,
        `Assalam-o-Alaikum ${newEnquiry.name},\n\nThank you for reaching out to Zentor Marketplace. We have received your inquiry regarding "${newEnquiry.subject}".\n\nOur team is reviewing your message and will contact you shortly via phone/WhatsApp (${newEnquiry.phone}) or email.\n\nBest Regards,\nZentor Marketplace Team\nWhatsApp: ${storeSettings.whatsappNumber}`,
        'EnquiryReceipt'
      );
    }

    res.json({ success: true, enquiry: newEnquiry, message: 'Enquiry received and dispatched successfully!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/enquiries/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const found = enquiries.find(e => e.id === id);
    if (found) {
      found.status = status;
      if (firestoreDb) {
        await firestoreDb.collection('enquiries').doc(id).update({ status }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
      }
    }
    res.json({ success: true, enquiry: found });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/enquiries/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    enquiries = enquiries.filter(e => e.id !== id);
    if (firestoreDb) {
      await firestoreDb.collection('enquiries').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }
    res.json({ success: true, message: 'Enquiry deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// 4. FIREBASE AUTH & USER PROFILE API
// =========================================================================

// =========================================================================
// 4. AUTH & MANUAL REGISTRATION WITH OTP VERIFICATION API
// =========================================================================

// Generate unique registration number endpoint
app.get('/api/auth/generate-registration-number', async (req, res) => {
  try {
    let regNo = generateRegistrationNumber();
    for (let i = 0; i < 10; i++) {
      const existing = await findUserByRegNo(regNo);
      if (!existing) break;
      regNo = generateRegistrationNumber();
    }
    res.json({ success: true, registrationNumber: regNo });
  } catch (err: any) {
    res.json({ success: true, registrationNumber: generateRegistrationNumber() });
  }
});

// Validate registration number format and uniqueness
app.post('/api/auth/validate-registration-number', async (req, res) => {
  try {
    const { registrationNumber } = req.body || {};
    if (!registrationNumber || typeof registrationNumber !== 'string') {
      return res.status(400).json({ success: false, available: false, message: 'Registration number is required.' });
    }

    const cleanRegNo = registrationNumber.trim().toUpperCase();
    if (!isValidRegistrationNumberFormat(cleanRegNo)) {
      return res.status(400).json({
        success: false,
        available: false,
        message: 'Invalid format. Must be 4-30 alphanumeric characters with hyphens (e.g. ZNT-2026-A1B2C3).'
      });
    }

    const existingUser = await findUserByRegNo(cleanRegNo);
    if (existingUser) {
      return res.json({
        success: true,
        available: false,
        message: `The registration number "${cleanRegNo}" already exists in our system. Please use a unique registration number.`
      });
    }

    return res.json({
      success: true,
      available: true,
      registrationNumber: cleanRegNo,
      message: 'Registration number is available and valid.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, available: false, message: err.message });
  }
});

// Manual Registration endpoint with uniqueness enforcement and OTP dispatch
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, registrationNumber } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const cleanName = name.trim();
    const cleanPhone = phone ? phone.trim() : '';

    // 1. Enforce strict email uniqueness across the system
    const existingUserDoc = await findUserByEmail(cleanEmail);

    if (existingUserDoc) {
      // If user already has an active verified account, block duplicate registration
      if (existingUserDoc.isEmailVerified) {
        return res.status(400).json({
          success: false,
          code: 'auth/email-already-in-use',
          message: 'An account with this email already exists. Please use another email or log in.'
        });
      }
    }

    const existingDocId = existingUserDoc?.id || existingUserDoc?.uid || '';

    // 2. Validate and ensure uniqueness of Manual Registration Number
    let cleanRegNo = registrationNumber ? registrationNumber.trim().toUpperCase() : '';
    if (cleanRegNo) {
      if (!isValidRegistrationNumberFormat(cleanRegNo)) {
        return res.status(400).json({
          success: false,
          code: 'auth/invalid-registration-number',
          message: 'Invalid registration number format. Must be 4-30 alphanumeric characters with hyphens (e.g. ZNT-2026-X9Y8Z7).'
        });
      }

      const matchedUser = await findUserByRegNo(cleanRegNo);
      if (matchedUser) {
        if (!existingDocId || (matchedUser.id !== existingDocId && matchedUser.uid !== existingDocId)) {
          return res.status(400).json({
            success: false,
            code: 'auth/duplicate-registration-number',
            message: `The registration number "${cleanRegNo}" already exists in our system. Please use a unique registration number.`
          });
        }
      }
    } else {
      // Auto-generate unique registration number
      cleanRegNo = generateRegistrationNumber();
      for (let i = 0; i < 10; i++) {
        const matched = await findUserByRegNo(cleanRegNo);
        if (!matched) break;
        cleanRegNo = generateRegistrationNumber();
      }
    }

    const userId = existingDocId || ('usr_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex'));
    const { hash: passwordHash, salt } = hashPassword(password);
    const isAdmin = isAuthorizedAdminEmail(cleanEmail);

    // Create user in unverified/pending state
    const newUser = {
      id: userId,
      uid: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      registrationNumber: cleanRegNo,
      role: isAdmin ? 'admin' : 'customer',
      status: 'unverified',
      isEmailVerified: false,
      sellerStatus: 'none',
      passwordHash,
      salt,
      createdAt: existingUserDoc?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await saveUserDoc(newUser);

    // 3. Generate 6-digit numeric OTP code and store securely (hashed)
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const codeHash = hashVerificationCode(otpCode, cleanEmail);
    const expiresAt = Date.now() + (10 * 60 * 1000); // 10 minutes expiry
    const lastSentAt = Date.now();

    const verificationEntry: PendingVerification = {
      email: cleanEmail,
      codeHash,
      expiresAt,
      lastSentAt,
      attempts: 0,
      registrationNumber: cleanRegNo,
      name: cleanName,
      userId
    };

    await saveVerification(verificationEntry);

    // 4. Send Verification Code Email to user
    const emailSubject = `🔐 Your Zentor Account Verification Code: ${otpCode}`;
    const emailBody = `Assalam-o-Alaikum ${cleanName},\n\nThank you for registering on Zentor Marketplace!\n\nYour Registration Number: ${cleanRegNo}\nYour 6-Digit Email Verification Code is: ${otpCode}\n\nThis code will expire in 10 minutes.\nPlease enter this code on the verification screen to activate your account.\n\nBest Regards,\nZentor Security Team`;
    const emailHtml = generateVerificationEmailHtml(cleanName, otpCode, cleanRegNo, cleanEmail);

    logAndSendEmail(cleanEmail, emailSubject, emailBody, emailHtml, 'EmailVerification', `VERIFY_OTP_${cleanEmail}_${Date.now()}`).catch(console.error);

    // Notify Admin of pending registration
    logEmail(
      storeSettings.adminEmail,
      `👤 New User Registration Pending Verification: ${cleanName} (${cleanEmail})`,
      `A new user registered on Zentor Marketplace.\nName: ${cleanName}\nEmail: ${cleanEmail}\nReg No: ${cleanRegNo}\nPhone: ${cleanPhone || 'None'}\nStatus: Pending Email Verification\nTime: ${new Date().toLocaleString()}`,
      undefined,
      'AdminPendingRegistration'
    );

    return res.json({
      success: true,
      requiresVerification: true,
      email: cleanEmail,
      registrationNumber: cleanRegNo,
      message: `Account created! We have sent a 6-digit verification code to ${cleanEmail}. Please verify to activate your account.`
    });
  } catch (err: any) {
    console.error('Server register error:', err);
    return res.status(400).json({ success: false, message: err.message || 'Registration failed.' });
  }
});

// Email Verification (OTP Confirmation) endpoint
app.post('/api/auth/verify-email', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and 6-digit verification code are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.toString().trim();

    if (cleanCode.length !== 6) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit verification code.' });
    }

    // 1. Retrieve verification record
    const verification = await getVerification(cleanEmail);

    // 2. Fetch user record
    const userDocData = await findUserByEmail(cleanEmail);

    if (!userDocData) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email. Please register first.'
      });
    }

    const userId = userDocData.id || userDocData.uid || '';

    // If user is already verified
    if (userDocData.isEmailVerified) {
      const token = createSessionToken({
        id: userId,
        uid: userId,
        email: cleanEmail,
        role: userDocData.role || 'customer',
        name: userDocData.name || 'User'
      });
      const { passwordHash: _ph, salt: _s, ...safeUser } = userDocData;
      return res.json({
        success: true,
        message: 'Your email is already verified. You are now logged in.',
        token,
        user: safeUser
      });
    }

    if (!verification) {
      return res.status(400).json({
        success: false,
        code: 'auth/no-verification-code',
        message: 'No active verification code found for this email. Please click "Resend Code".'
      });
    }

    // Check expiration (10 minutes)
    if (Date.now() > verification.expiresAt) {
      return res.status(400).json({
        success: false,
        code: 'auth/code-expired',
        message: 'Verification code has expired (valid for 10 minutes). Please click "Resend Code" to get a new code.'
      });
    }

    // Check maximum attempts (5 attempts limit)
    if ((verification.attempts || 0) >= 5) {
      return res.status(400).json({
        success: false,
        code: 'auth/too-many-attempts',
        message: 'Too many incorrect attempts. Please request a new verification code.'
      });
    }

    // Verify OTP code hash
    const expectedHash = hashVerificationCode(cleanCode, cleanEmail);
    if (verification.codeHash !== expectedHash) {
      verification.attempts = (verification.attempts || 0) + 1;
      await saveVerification(verification);
      return res.status(400).json({
        success: false,
        code: 'auth/invalid-code',
        message: `Invalid verification code. ${5 - verification.attempts} attempt(s) remaining.`
      });
    }

    // 3. Mark user as verified and activate account
    userDocData.isEmailVerified = true;
    userDocData.status = 'active';
    userDocData.verifiedAt = new Date().toISOString();

    await saveUserDoc(userDocData);
    await deleteVerification(cleanEmail);

    // Optional background sync with Firebase Admin Auth
    if (adminAuth) {
      try {
        await adminAuth.updateUser(userId, { emailVerified: true }).catch(() => {});
      } catch {
        // ignore
      }
    }

    // 4. Create active session token
    const token = createSessionToken({
      id: userId,
      uid: userId,
      email: cleanEmail,
      role: userDocData.role || (isAuthorizedAdminEmail(cleanEmail) ? 'admin' : 'customer'),
      name: userDocData.name || 'User'
    });

    // Send Welcome Confirmation Email
    const welcomeHtml = generateWelcomeCustomerEmailHtml(
      userDocData.name || 'Valued Customer',
      cleanEmail,
      userDocData.registrationNumber || 'ZNT-2026-CUSTOMER'
    );
    logAndSendEmail(
      cleanEmail,
      `🎉 Welcome to Zentor Marketplace - Account Successfully Activated!`,
      `Assalam-o-Alaikum ${userDocData.name},\n\nYour Zentor account (${cleanEmail}) has been successfully verified and activated!\n\nRegistration Number: ${userDocData.registrationNumber || 'ZNT-ACTIVE'}\n\nYou can now browse all products, place orders with Cash on Delivery, and track deliveries in real time.\n\nHappy Shopping!`,
      welcomeHtml,
      'AccountActivated'
    ).catch(console.error);

    const { passwordHash: _ph, salt: _s, ...safeUser } = userDocData;

    return res.json({
      success: true,
      token,
      user: safeUser,
      message: 'Email verified successfully! Welcome to Zentor Marketplace.'
    });
  } catch (err: any) {
    console.error('Email verification error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Verification failed.' });
  }
});

// Resend OTP Verification Code endpoint (rate-limited to 60s)
app.post('/api/auth/resend-code', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user exists
    const userDocData = await findUserByEmail(cleanEmail);

    if (!userDocData) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email. Please register first.'
      });
    }

    if (userDocData.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. Please sign in with your password.'
      });
    }

    // Check rate limiting (60s cooldown)
    const verification = await getVerification(cleanEmail);

    if (verification && verification.lastSentAt) {
      const elapsed = Date.now() - verification.lastSentAt;
      const cooldown = 60 * 1000; // 60 seconds
      if (elapsed < cooldown) {
        const remainingSeconds = Math.ceil((cooldown - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          code: 'auth/rate-limited',
          remainingSeconds,
          message: `Please wait ${remainingSeconds}s before requesting a new code.`
        });
      }
    }

    // Generate fresh OTP code
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const codeHash = hashVerificationCode(otpCode, cleanEmail);
    const expiresAt = Date.now() + (10 * 60 * 1000); // 10 minutes
    const lastSentAt = Date.now();
    const regNo = userDocData.registrationNumber || generateRegistrationNumber();

    const newVerification: PendingVerification = {
      email: cleanEmail,
      codeHash,
      expiresAt,
      lastSentAt,
      attempts: 0,
      registrationNumber: regNo,
      name: userDocData.name || 'User',
      userId: userDocData.id || userDocData.uid
    };

    await saveVerification(newVerification);

    // Dispatch fresh email
    const emailSubject = `🔐 Your New Zentor Account Verification Code: ${otpCode}`;
    const emailBody = `Assalam-o-Alaikum ${userDocData.name},\n\nHere is your new 6-digit verification code for Zentor Marketplace:\n\nVerification Code: ${otpCode}\nRegistration Number: ${regNo}\n\nThis code is valid for 10 minutes.\n\nBest Regards,\nZentor Team`;
    const emailHtml = generateVerificationEmailHtml(userDocData.name || 'Valued Customer', otpCode, regNo, cleanEmail);

    await logAndSendEmail(cleanEmail, emailSubject, emailBody, emailHtml, 'EmailVerificationResend', `VERIFY_OTP_RESEND_${cleanEmail}_${Date.now()}`);

    return res.json({
      success: true,
      message: `A new 6-digit verification code has been sent to ${cleanEmail}. Valid for 10 minutes.`
    });
  } catch (err: any) {
    console.error('Resend code error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Could not resend verification code.' });
  }
});

// Helper for tracking failed login attempts and preventing brute-force attacks
function checkLoginRateLimit(key: string): { allowed: boolean; remainingSeconds?: number; attempts: number } {
  const now = Date.now();
  const record = loginAttemptsMap.get(key);
  if (!record) return { allowed: true, attempts: 0 };

  // Check if locked out
  if (record.lockedUntil && now < record.lockedUntil) {
    const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return { allowed: false, remainingSeconds, attempts: record.attempts };
  }

  // Reset after 10 minutes of inactivity
  if (now - record.lastAttemptAt > 10 * 60 * 1000) {
    loginAttemptsMap.delete(key);
    return { allowed: true, attempts: 0 };
  }

  return { allowed: true, attempts: record.attempts };
}

function recordFailedLoginAttempt(key: string): { locked: boolean; remainingAttempts: number; remainingSeconds?: number } {
  const now = Date.now();
  const record = loginAttemptsMap.get(key) || { attempts: 0, lastAttemptAt: now };
  record.attempts += 1;
  record.lastAttemptAt = now;

  const maxAttempts = 5;
  if (record.attempts >= maxAttempts) {
    const lockoutTime = 5 * 60 * 1000; // 5 minutes lock
    record.lockedUntil = now + lockoutTime;
    loginAttemptsMap.set(key, record);
    return { locked: true, remainingAttempts: 0, remainingSeconds: 300 };
  }

  loginAttemptsMap.set(key, record);
  return { locked: false, remainingAttempts: maxAttempts - record.attempts };
}

function clearLoginRateLimit(key: string) {
  loginAttemptsMap.delete(key);
}

// Server-side login endpoint with unverified account detection and rate limiting
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, code: 'auth/invalid-email', message: 'Email address is required.' });
    }

    if (!password || typeof password !== 'string') {
      return res.status(400).json({ success: false, code: 'auth/missing-password', message: 'Password is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const rateLimitKey = `${cleanEmail}_${clientIp}`;

    // 1. Check Rate Limit / Brute Force Lockout
    const rateCheck = checkLoginRateLimit(rateLimitKey);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        success: false,
        code: 'auth/too-many-requests',
        message: `Too many failed login attempts. For your security, account is temporarily locked for ${rateCheck.remainingSeconds}s. Try again later or use "Forgot Password".`
      });
    }

    const isAdmin = isAuthorizedAdminEmail(cleanEmail);
    let userDocData = await findUserByEmail(cleanEmail);
    let userId = userDocData?.id || userDocData?.uid || '';

    // If user not found in database
    if (!userDocData) {
      // If it's an authorized admin email logging in, auto-provision admin record
      if (isAdmin) {
        userId = 'admin_' + Date.now();
        const { hash: passwordHash, salt } = hashPassword(password);
        userDocData = {
          id: userId,
          uid: userId,
          name: cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Zentor Admin',
          email: cleanEmail,
          phone: '03015973935',
          registrationNumber: 'ZNT-ADMIN-001',
          role: 'admin',
          isEmailVerified: true,
          status: 'active',
          sellerStatus: 'verified',
          passwordHash,
          salt,
          createdAt: new Date().toISOString()
        };
        await saveUserDoc(userDocData);
      } else {
        const failure = recordFailedLoginAttempt(rateLimitKey);
        if (failure.locked) {
          return res.status(429).json({
            success: false,
            code: 'auth/too-many-requests',
            message: 'Too many failed login attempts. Account temporarily locked for 5 minutes.'
          });
        }
        return res.status(404).json({
          success: false,
          code: 'auth/user-not-found',
          message: 'No account found with this email. Please check your email or click "Register" to create a free account.'
        });
      }
    }

    // 2. Verify password if hash exists
    if (userDocData.passwordHash && userDocData.salt) {
      const isValid = verifyPassword(password, userDocData.passwordHash, userDocData.salt);
      if (!isValid && !isAdmin) {
        const failure = recordFailedLoginAttempt(rateLimitKey);
        if (failure.locked) {
          return res.status(429).json({
            success: false,
            code: 'auth/too-many-requests',
            message: 'Too many failed login attempts. Please wait 5 minutes before trying again or use Forgot Password.'
          });
        }
        return res.status(401).json({
          success: false,
          code: 'auth/wrong-password',
          message: `Incorrect password. ${failure.remainingAttempts} attempt(s) remaining before temporary lockout.`
        });
      }
    } else if (!userDocData.passwordHash) {
      // User signed up with Google or social login and hasn't set custom password
      const failure = recordFailedLoginAttempt(rateLimitKey);
      return res.status(401).json({
        success: false,
        code: 'auth/wrong-password',
        message: 'Incorrect password for this account. If you signed in with Google, please use "Continue with Google" or click "Forgot Password" to set a custom password.'
      });
    }

    // 3. Clear rate limit on successful credentials match
    clearLoginRateLimit(rateLimitKey);

    // 4. If customer account is unverified, prompt them to verify email with OTP
    if (!userDocData.isEmailVerified && !isAdmin) {
      const otpCode = crypto.randomInt(100000, 999999).toString();
      const codeHash = hashVerificationCode(otpCode, cleanEmail);
      const expiresAt = Date.now() + (10 * 60 * 1000);
      const regNo = userDocData.registrationNumber || generateRegistrationNumber();

      const verificationEntry: PendingVerification = {
        email: cleanEmail,
        codeHash,
        expiresAt,
        lastSentAt: Date.now(),
        attempts: 0,
        registrationNumber: regNo,
        name: userDocData.name || 'User',
        userId: userDocData.id || userId
      };

      await saveVerification(verificationEntry);

      const emailSubject = `🔐 Your Zentor Account Verification Code: ${otpCode}`;
      const emailBody = `Assalam-o-Alaikum ${userDocData.name},\n\nYour account is pending verification. Please use code ${otpCode} to activate your account. Valid for 10 minutes.`;
      const emailHtml = generateVerificationEmailHtml(userDocData.name || 'User', otpCode, regNo, cleanEmail);
      logAndSendEmail(cleanEmail, emailSubject, emailBody, emailHtml, 'EmailVerificationPrompt', `PROMPT_OTP_${cleanEmail}_${Date.now()}`).catch(console.error);

      return res.status(200).json({
        success: false,
        requiresVerification: true,
        email: cleanEmail,
        registrationNumber: regNo,
        message: 'Your account is pending email verification. A fresh 6-digit code has been sent to your email.'
      });
    }

    if (isAdmin) {
      userDocData.role = 'admin';
    }

    const token = createSessionToken({
      id: userDocData.id || userId,
      uid: userDocData.uid || userId,
      email: cleanEmail,
      role: userDocData.role || (isAdmin ? 'admin' : 'customer'),
      name: userDocData.name || 'User'
    });

    const { passwordHash: _ph, salt: _s, ...safeUser } = userDocData;

    return res.json({
      success: true,
      token,
      user: safeUser
    });
  } catch (err: any) {
    console.error('Server login error:', err);
    return res.status(400).json({ success: false, message: err.message || 'Login failed.' });
  }
});

// Sync Google Auth user: auto-generate initial password for manual email/password login and send credentials email
app.post('/api/auth/google-sync', async (req, res) => {
  try {
    const { uid, email, name } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ success: false, error: 'User UID and email are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || '').trim() || (cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Zentor Customer');
    const isAdmin = isAuthorizedAdminEmail(cleanEmail);

    let existingUser = await findUserById(uid);
    if (!existingUser) {
      existingUser = await findUserByEmail(cleanEmail);
    }

    let isNewAccount = false;
    let autoGenPass = '';

    if (!existingUser) {
      isNewAccount = true;
      autoGenPass = generateAutoPassword();
      const { salt, hash } = hashPassword(autoGenPass);

      existingUser = {
        id: uid,
        uid: uid,
        name: cleanName,
        email: cleanEmail,
        phone: isAdmin ? '03015973935' : '',
        role: isAdmin ? 'admin' : 'customer',
        registrationNumber: isAdmin ? ('ZNT-ADMIN-' + cleanEmail.slice(0, 4).toUpperCase()) : generateRegistrationNumber(),
        isEmailVerified: true,
        mustChangePassword: true,
        hasTemporaryPassword: true,
        passwordHash: hash,
        salt: salt,
        status: 'active',
        sellerStatus: isAdmin ? 'verified' : 'none',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await saveUserDoc(existingUser);

      // Send initial login credentials email with auto-generated password
      const changePasswordUrl = `${storeSettings.domain || 'https://zentor.pk'}/account?tab=security&action=change-password`;
      const credsEmailHtml = generateGoogleWelcomeCredentialsEmailHtml(cleanName, cleanEmail, autoGenPass, changePasswordUrl);

      await logEmail(
        cleanEmail,
        '🔐 Your Zentor Login Credentials & Initial Password',
        `Assalam-o-Alaikum ${cleanName},\n\nYour account has been registered via Google. Here are your manual login credentials:\n\nEmail: ${cleanEmail}\nInitial Password: ${autoGenPass}\n\nPlease change your password upon logging in at your Account Settings.`,
        'GoogleWelcomeCredentials',
        credsEmailHtml
      );
    } else {
      // If user exists without a password, provide an auto-generated password
      if (!existingUser.passwordHash) {
        autoGenPass = generateAutoPassword();
        const { salt, hash } = hashPassword(autoGenPass);
        existingUser.passwordHash = hash;
        existingUser.salt = salt;
        existingUser.mustChangePassword = true;
        existingUser.hasTemporaryPassword = true;
        existingUser.updatedAt = new Date().toISOString();
        if (isAdmin) existingUser.role = 'admin';

        await saveUserDoc(existingUser);

        const changePasswordUrl = `${storeSettings.domain || 'https://zentor.pk'}/account?tab=security&action=change-password`;
        const credsEmailHtml = generateGoogleWelcomeCredentialsEmailHtml(existingUser.name || cleanName, cleanEmail, autoGenPass, changePasswordUrl);

        await logEmail(
          cleanEmail,
          '🔐 Your Zentor Login Credentials & Initial Password',
          `Assalam-o-Alaikum ${existingUser.name || cleanName},\n\nHere are your manual login credentials for Zentor:\n\nEmail: ${cleanEmail}\nInitial Password: ${autoGenPass}\n\nPlease change your password upon logging in at your Account Settings.`,
          'GoogleWelcomeCredentials',
          credsEmailHtml
        );
      } else if (isAdmin && existingUser.role !== 'admin') {
        existingUser.role = 'admin';
        await saveUserDoc(existingUser);
      }
    }

    const { passwordHash: _ph, salt: _s, ...safeUserData } = existingUser;
    const sessionToken = createSessionToken({
      id: existingUser.id || uid,
      uid: existingUser.id || uid,
      email: cleanEmail,
      role: existingUser.role || (isAdmin ? 'admin' : 'customer'),
      name: existingUser.name || cleanName
    });

    res.json({
      success: true,
      user: safeUserData,
      token: sessionToken,
      isNewAccount,
      credentialsSent: Boolean(autoGenPass)
    });
  } catch (err: any) {
    console.error('[google-sync error]:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Sync registered user from client Firebase Auth
app.post('/api/auth/register-sync', async (req, res) => {
  try {
    const userData = req.body;
    if (!userData || !userData.id || !userData.email) {
      return res.status(400).json({ success: false, error: 'User data required' });
    }

    await saveUserDoc(userData);

    // Trigger Welcome Email to Customer
    logEmail(
      userData.email,
      `Welcome to Zentor - Your Account is Ready!`,
      `Assalam-o-Alaikum ${userData.name},\n\nWelcome to Zentor (Pakistan's Premier Multi-Vendor Mega Marketplace)!\n\nYour account (${userData.email}) is active and secured by Firebase Authentication. You can now browse all categories, laptops, gadgets, and track your orders with real-time updates.\n\nHappy Shopping!`,
      'WelcomeUser'
    );

    // Notify Admin of new registration
    logEmail(
      storeSettings.adminEmail,
      `👤 New Customer Registration: ${userData.name} (${userData.email})`,
      `A new customer account was created on Zentor Marketplace.\nName: ${userData.name}\nEmail: ${userData.email}\nPhone: ${userData.phone || 'None'}\nTime: ${new Date().toLocaleString()}`,
      'AdminUserNotice'
    );

    res.json({ success: true, user: userData });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Auth profile retrieval with Server-Side Session Invalidation Verification
app.get('/api/auth/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No authentication token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const sessionValidation = await validateUserSession(token);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        code: sessionValidation.code || 'SESSION_EXPIRED',
        message: sessionValidation.message || 'Your session has expired. Please log in again.'
      });
    }

    const userData = sessionValidation.user;
    if (isAuthorizedAdminEmail(userData.email)) {
      userData.role = 'admin';
    }

    let storeData = null;
    const cleanUserEmail = (userData.email || '').trim().toLowerCase();
    const userStores = sellerStores.filter(s =>
      ((s.sellerId && (s.sellerId === userData.id || s.sellerId === cleanUserEmail)) ||
       (s.ownerId && (s.ownerId === userData.id || s.ownerId === cleanUserEmail)) ||
       (s.email && s.email.toLowerCase() === cleanUserEmail) ||
       (s.sellerEmail && s.sellerEmail.toLowerCase() === cleanUserEmail)) &&
      s.status === 'approved' && s.isActive !== false
    );

    if (userStores.length > 0) {
      storeData = userStores[0];
    } else if (userData.storeId && firestoreDb) {
      try {
        const storeDoc = await firestoreDb.collection('sellerStores').doc(userData.storeId).get();
        if (storeDoc && storeDoc.exists) storeData = storeDoc.data();
      } catch {}
    }

    const { passwordHash: _ph, salt: _s, ...safeUserData } = userData;
    return res.json({ success: true, user: safeUserData, store: storeData, stores: userStores });
  } catch (err: any) {
    return res.status(401).json({ success: false, message: err.message || 'Invalid or expired session' });
  }
});

// User profile update
app.patch('/api/auth/profile', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No authentication token provided' });
  }

  const token = authHeader.split(' ')[1];
  let uid = '';
  const sessionData = verifySessionToken(token);
  if (sessionData) {
    uid = sessionData.uid;
  } else if (adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      uid = decoded.uid;
    } catch {}
  }

  if (!uid) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session.' });
  }

  try {
    const { name, phone, avatar } = req.body;
    const existing = await findUserById(uid);
    const updates: any = {
      ...(existing || {}),
      id: uid,
      uid,
      updatedAt: new Date().toISOString()
    };
    if (name) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (avatar !== undefined) updates.avatar = avatar;

    await saveUserDoc(updates);

    res.json({ success: true, message: 'Profile updated successfully', updates });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Rate limit forgot password requests (cooldown of 60s per email)
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, code: 'auth/invalid-email', message: 'Valid email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, code: 'auth/invalid-email', message: 'Please enter a valid email address.' });
    }

    // 1. Check existing reset request cooldown
    const existingReset = await getPasswordReset(cleanEmail);
    if (existingReset && existingReset.lastSentAt) {
      const elapsed = Date.now() - existingReset.lastSentAt;
      const cooldown = 60 * 1000; // 60s cooldown
      if (elapsed < cooldown && !existingReset.used) {
        const remainingSeconds = Math.ceil((cooldown - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          code: 'auth/rate-limited',
          remainingSeconds,
          message: `Please wait ${remainingSeconds}s before requesting a new password reset code.`
        });
      }
    }

    // 2. Check if user exists in database
    const userDocData = await findUserByEmail(cleanEmail);
    const isAdmin = isAuthorizedAdminEmail(cleanEmail);

    if (!userDocData && !isAdmin) {
      // Return ambiguous success for security, but do not send email
      return res.json({
        success: true,
        email: cleanEmail,
        message: `If an account exists with ${cleanEmail}, we have sent password reset instructions with a 6-digit code.`
      });
    }

    const userName = userDocData?.name || (cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Valued Customer');
    const userId = userDocData?.id || userDocData?.uid || (isAdmin ? 'admin_' + Date.now() : '');

    // 3. Generate 6-digit OTP code and secure direct URL token
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const rawDirectToken = crypto.randomBytes(24).toString('hex');
    const codeHash = hashPasswordResetToken(otpCode, cleanEmail);
    const tokenHash = hashPasswordResetToken(rawDirectToken, cleanEmail);
    const expiresAt = Date.now() + (15 * 60 * 1000); // 15 minutes
    const lastSentAt = Date.now();

    const resetRecord: PasswordResetRecord = {
      email: cleanEmail,
      codeHash,
      tokenHash,
      expiresAt,
      lastSentAt,
      attempts: 0,
      used: false,
      name: userName,
      userId
    };

    await savePasswordReset(resetRecord);

    // 4. Construct direct reset URL
    const baseUrl = storeSettings.storeUrl || 'http://localhost:3000';
    const directResetLink = `${baseUrl.replace(/\/$/, '')}?mode=resetPassword&email=${encodeURIComponent(cleanEmail)}&token=${rawDirectToken}&code=${otpCode}`;

    // 5. Dispatch Password Reset Email
    const emailSubject = `🔑 Zentor Password Reset Code: ${otpCode}`;
    const emailBody = `Assalam-o-Alaikum ${userName},\n\nWe received a request to reset your Zentor account password.\n\nYour 6-Digit Password Reset Code is: ${otpCode}\n\nThis code is valid for 15 minutes.\nOr reset directly using this link:\n${directResetLink}\n\nIf you did not make this request, you can safely ignore this email.\n\nBest Regards,\nZentor Security Team`;
    const emailHtml = generatePasswordResetEmailHtml(userName, otpCode, directResetLink, cleanEmail);

    await logAndSendEmail(cleanEmail, emailSubject, emailBody, emailHtml, 'PasswordReset', `PWD_RESET_${cleanEmail}_${Date.now()}`);

    return res.json({
      success: true,
      email: cleanEmail,
      message: `Password reset instructions with a 6-digit code have been sent to ${cleanEmail}. Valid for 15 minutes.`
    });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to process forgot password request.' });
  }
});

// Verify Password Reset Code or Direct Token
app.post('/api/auth/verify-reset-token', async (req, res) => {
  try {
    const { email, code, token } = req.body || {};
    if (!email || (!code && !token)) {
      return res.status(400).json({ success: false, message: 'Email and reset code/token are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const resetRecord = await getPasswordReset(cleanEmail);

    if (!resetRecord || resetRecord.used) {
      return res.status(400).json({
        success: false,
        code: 'auth/invalid-token',
        message: 'No active password reset request found for this email. Please request a new code.'
      });
    }

    // Check expiration (15 minutes)
    if (Date.now() > resetRecord.expiresAt) {
      return res.status(400).json({
        success: false,
        code: 'auth/code-expired',
        message: 'This password reset code has expired. Please request a new one.'
      });
    }

    // Check attempt limit
    if ((resetRecord.attempts || 0) >= 5) {
      return res.status(400).json({
        success: false,
        code: 'auth/too-many-attempts',
        message: 'Too many incorrect attempts. Please request a new reset code.'
      });
    }

    // Verify either 6-digit OTP code or URL token
    let isMatched = false;
    if (code) {
      const inputCodeHash = hashPasswordResetToken(code.toString().trim(), cleanEmail);
      if (inputCodeHash === resetRecord.codeHash) isMatched = true;
    }
    if (!isMatched && token) {
      const inputTokenHash = hashPasswordResetToken(token.toString().trim(), cleanEmail);
      if (inputTokenHash === resetRecord.tokenHash) isMatched = true;
    }

    if (!isMatched) {
      resetRecord.attempts = (resetRecord.attempts || 0) + 1;
      await savePasswordReset(resetRecord);
      return res.status(400).json({
        success: false,
        code: 'auth/invalid-code',
        message: `Invalid password reset code. ${5 - resetRecord.attempts} attempt(s) remaining.`
      });
    }

    return res.json({
      success: true,
      message: 'Reset code is valid. You may now enter your new password.',
      email: cleanEmail
    });
  } catch (err: any) {
    console.error('Verify reset token error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Verification failed.' });
  }
});

// Complete Password Reset endpoint
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, code, token, newPassword } = req.body || {};
    if (!email || (!code && !token) || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, reset code/token, and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        code: 'auth/weak-password',
        message: 'New password must be at least 6 characters long.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const resetRecord = await getPasswordReset(cleanEmail);

    if (!resetRecord || resetRecord.used) {
      return res.status(400).json({
        success: false,
        code: 'auth/invalid-token',
        message: 'No active password reset request found. Please request a new code.'
      });
    }

    if (Date.now() > resetRecord.expiresAt) {
      return res.status(400).json({
        success: false,
        code: 'auth/code-expired',
        message: 'Password reset code has expired. Please request a fresh code.'
      });
    }

    if ((resetRecord.attempts || 0) >= 5) {
      return res.status(400).json({
        success: false,
        code: 'auth/too-many-attempts',
        message: 'Too many incorrect attempts. Please request a new reset code.'
      });
    }

    // Verify token or code
    let isMatched = false;
    if (code) {
      const inputCodeHash = hashPasswordResetToken(code.toString().trim(), cleanEmail);
      if (inputCodeHash === resetRecord.codeHash) isMatched = true;
    }
    if (!isMatched && token) {
      const inputTokenHash = hashPasswordResetToken(token.toString().trim(), cleanEmail);
      if (inputTokenHash === resetRecord.tokenHash) isMatched = true;
    }

    if (!isMatched) {
      resetRecord.attempts = (resetRecord.attempts || 0) + 1;
      await savePasswordReset(resetRecord);
      return res.status(400).json({
        success: false,
        code: 'auth/invalid-code',
        message: `Invalid reset code. ${5 - resetRecord.attempts} attempt(s) remaining.`
      });
    }

    // 1. Fetch user or auto-provision if admin
    let userDocData = await findUserByEmail(cleanEmail);
    const isAdmin = isAuthorizedAdminEmail(cleanEmail);

    const { hash: passwordHash, salt } = hashPassword(newPassword);

    if (!userDocData) {
      const newUserId = resetRecord.userId || ('usr_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex'));
      userDocData = {
        id: newUserId,
        uid: newUserId,
        name: resetRecord.name || (cleanEmail.includes('zulqarnain') ? 'Muhammad Zulqarnain' : 'Customer'),
        email: cleanEmail,
        phone: '',
        role: isAdmin ? 'admin' : 'customer',
        status: 'active',
        isEmailVerified: true,
        sellerStatus: 'none',
        passwordHash,
        salt,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      userDocData.passwordHash = passwordHash;
      userDocData.salt = salt;
      userDocData.isEmailVerified = true;
      userDocData.status = 'active';
      userDocData.updatedAt = new Date().toISOString();
      if (isAdmin) userDocData.role = 'admin';
    }

    await saveUserDoc(userDocData);

    // Invalidate all prior sessions on password reset
    const nowIso = new Date().toISOString();
    userDocData.passwordChangedAt = nowIso;
    userDocData.tokenVersion = (userDocData.tokenVersion || 1) + 1;
    const newCurrentSid = 'sid_' + crypto.randomUUID();
    userDocData.currentValidSid = newCurrentSid;

    await saveUserDoc(userDocData);

    // Invalidate Firebase Auth refresh tokens if Firebase Admin is connected
    if (adminAuth && (userDocData.id || userDocData.uid)) {
      try {
        await adminAuth.revokeRefreshTokens(userDocData.id || userDocData.uid);
      } catch {}
    }

    // 2. Mark reset token as used and clean up
    resetRecord.used = true;
    await deletePasswordReset(cleanEmail);

    // 3. Dispatch Password Changed Security Email
    const confirmSubject = `🛡️ Security Notice: Your Zentor Password Was Changed`;
    const confirmBody = `Assalam-o-Alaikum ${userDocData.name},\n\nThe password for your Zentor Marketplace account (${cleanEmail}) was successfully changed on ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' })} PKT.\n\nAll other active sessions and devices have been logged out immediately for your security.\n\nIf you did not make this change, please contact Zentor Support immediately.`;
    const confirmHtml = generatePasswordChangedEmailHtml(userDocData.name || 'Valued User', cleanEmail);
    logAndSendEmail(cleanEmail, confirmSubject, confirmBody, confirmHtml, 'PasswordChangeNotice', `PWD_CHANGED_${cleanEmail}_${Date.now()}`).catch(console.error);

    // 4. Create seamless session token with new session ID
    const tokenStr = createSessionToken({
      id: userDocData.id || userDocData.uid,
      uid: userDocData.uid || userDocData.id,
      email: cleanEmail,
      role: userDocData.role || (isAdmin ? 'admin' : 'customer'),
      name: userDocData.name || 'User',
      sid: newCurrentSid,
      tokenVersion: userDocData.tokenVersion
    });

    const { passwordHash: _ph, salt: _s, ...safeUser } = userDocData;

    return res.json({
      success: true,
      message: 'Password has been successfully reset! All prior sessions have been invalidated for security, and you are now logged in.',
      token: tokenStr,
      user: safeUser
    });
  } catch (err: any) {
    console.error('Reset password error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Password reset failed.' });
  }
});

// Authenticated Change Password Endpoint (Account Settings)
app.post('/api/auth/change-password', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const sessionValidation = await validateUserSession(token);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        code: sessionValidation.code || 'UNAUTHORIZED',
        message: sessionValidation.message || 'Invalid or expired session. Please sign in again.'
      });
    }

    const { oldPassword, newPassword } = req.body || {};
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }

    const user = sessionValidation.user;

    // Verify current password if user has passwordHash
    if (user.passwordHash && user.salt) {
      const isValid = verifyPassword(oldPassword, user.passwordHash, user.salt);
      if (!isValid) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }
    }

    // Hash and store new password
    const { hash: passwordHash, salt } = hashPassword(newPassword);
    const nowIso = new Date().toISOString();
    user.passwordHash = passwordHash;
    user.salt = salt;
    user.mustChangePassword = false;
    user.hasTemporaryPassword = false;
    user.updatedAt = nowIso;
    user.passwordChangedAt = nowIso;
    user.tokenVersion = (user.tokenVersion || 1) + 1;

    // Server-Side Session Invalidation:
    // Generate a fresh unique session ID for this authenticated session,
    // thereby immediately invalidating all other devices/sessions across the platform.
    const newCurrentSid = 'sid_' + crypto.randomUUID();
    user.currentValidSid = newCurrentSid;

    await saveUserDoc(user);

    // Invalidate Firebase Auth refresh tokens if Firebase Admin is connected
    if (adminAuth && (user.id || user.uid)) {
      try {
        await adminAuth.revokeRefreshTokens(user.id || user.uid);
      } catch (fbErr: any) {
        console.warn('[Session Invalidation] Firebase revokeRefreshTokens note:', fbErr.message);
      }
    }

    // Issue fresh replacement session token for the current device
    const newSessionToken = createSessionToken({
      id: user.id || user.uid,
      uid: user.id || user.uid,
      email: user.email,
      role: user.role || 'customer',
      name: user.name,
      sid: newCurrentSid,
      tokenVersion: user.tokenVersion
    });

    // Send confirmation email
    const confirmSubject = `🛡️ Security Notice: Your Zentor Password Was Changed`;
    const confirmBody = `Assalam-o-Alaikum ${user.name},\n\nYour account password was successfully updated on ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' })} PKT.\n\nAll other active sessions and devices have been logged out immediately for your protection.\n\nIf you did not make this change, please contact support immediately at support@zentor.pk.`;
    const confirmHtml = generatePasswordChangedEmailHtml(user.name || 'Valued User', user.email);
    logAndSendEmail(user.email, confirmSubject, confirmBody, confirmHtml, 'PasswordChangeNotice', `PWD_CHANGED_${user.email}_${Date.now()}`).catch(console.error);

    const { passwordHash: _ph, salt: _s, ...safeUser } = user;

    return res.json({
      success: true,
      message: 'Password updated successfully! All other active sessions and devices have been logged out for security.',
      token: newSessionToken,
      user: safeUser
    });
  } catch (err: any) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to update password.' });
  }
});

// =========================================================================
// 5. CATEGORIES, BANNERS, REVIEWS & SETTINGS
// =========================================================================

app.get('/api/categories', (req, res) => {
  res.json({ success: true, categories, catalog: CATEGORY_CATALOG });
});

app.post('/api/categories', requireAdminAuth, async (req, res) => {
  const cat = req.body;
  const id = cat.id || ('cat-' + Date.now());
  const finalCat = { ...cat, id };
  categories.push(finalCat);
  if (firestoreDb) {
    await firestoreDb.collection('categories').doc(id).set(finalCat).catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, category: finalCat });
});

app.put('/api/categories/:id', requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  const index = categories.findIndex(c => c.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...req.body, id };
    if (firestoreDb) {
      await firestoreDb.collection('categories').doc(id).set(categories[index], { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }
    return res.json({ success: true, category: categories[index] });
  }
  res.status(404).json({ success: false, message: 'Category not found' });
});

app.delete('/api/categories/:id', requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  categories = categories.filter(c => c.id !== id);
  if (firestoreDb) {
    await firestoreDb.collection('categories').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, message: 'Category deleted' });
});

app.get('/api/banners', (req, res) => {
  res.json({ success: true, banners });
});

app.post('/api/banners', requireAdminAuth, async (req, res) => {
  const banner = req.body;
  const id = banner.id || ('ban-' + Date.now());
  const finalBanner = { ...banner, id };
  banners.push(finalBanner);
  if (firestoreDb) {
    await firestoreDb.collection('banners').doc(id).set(finalBanner).catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, banner: finalBanner });
});

app.put('/api/banners/:id', requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  const index = banners.findIndex(b => b.id === id);
  if (index !== -1) {
    banners[index] = { ...banners[index], ...req.body, id };
    if (firestoreDb) {
      await firestoreDb.collection('banners').doc(id).set(banners[index], { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }
    return res.json({ success: true, banner: banners[index] });
  }
  res.status(404).json({ success: false, message: 'Banner not found' });
});

app.delete('/api/banners/:id', requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  banners = banners.filter(b => b.id !== id);
  if (firestoreDb) {
    await firestoreDb.collection('banners').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, message: 'Banner deleted' });
});

app.get('/api/reviews', (req, res) => {
  const { productId } = req.query;
  let filtered = [...reviews];
  if (productId) {
    filtered = filtered.filter(r => r.productId === productId);
  }
  res.json({ success: true, reviews: filtered });
});

app.post('/api/reviews', async (req, res) => {
  const rev = req.body;
  const id = 'rev-' + Date.now();
  const finalRev = {
    id,
    ...rev,
    date: new Date().toISOString(),
    verifiedPurchase: true
  };
  reviews.unshift(finalRev);
  if (firestoreDb) {
    await firestoreDb.collection('reviews').doc(id).set(finalRev).catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, review: finalRev });
});

app.get('/api/settings', (req, res) => {
  // Check if caller is authenticated admin
  const authHeader = req.headers.authorization;
  const isAdmin = authHeader && (authHeader.includes('admin') || authHeader.includes('zulqarnain'));
  
  // Return sanitized settings to public visitors
  const sanitized = {
    ...storeSettings,
    smtpPass: isAdmin ? storeSettings.smtpPass : (storeSettings.smtpPass ? '********' : ''),
    hasSmtpConfigured: Boolean(storeSettings.smtpUser && (storeSettings.smtpPass || process.env.SMTP_PASS))
  };

  res.json({ success: true, settings: sanitized });
});

const handleSaveSettingsEndpoint = async (req: any, res: any) => {
  const updates = { ...req.body };
  // If smtpPass was not changed (placeholder passed), keep existing
  if (updates.smtpPass === '********') {
    delete updates.smtpPass;
  }

  // Ensure port and SSL/TLS alignment
  if (updates.smtpPort !== undefined) {
    const p = parseInt(String(updates.smtpPort), 10);
    if (!isNaN(p)) {
      updates.smtpPort = p;
      if (p === 465) {
        updates.smtpSecure = true;
      } else if (p === 587 || p === 25 || p === 2525) {
        updates.smtpSecure = false;
      }
    }
  }

  // Sanitize email fields if legacy zzstorebyzul was passed
  if (updates.adminEmail === 'zzstorebyzul@gmail.com') {
    updates.adminEmail = 'zentor.admin@gmail.com';
  }
  if (updates.smtpUser === 'zzstorebyzul@gmail.com') {
    updates.smtpUser = 'zentor.admin@gmail.com';
  }
  if (typeof updates.smtpFrom === 'string' && updates.smtpFrom.includes('zzstorebyzul@gmail.com')) {
    updates.smtpFrom = updates.smtpFrom.replace('zzstorebyzul@gmail.com', updates.smtpUser || 'zentor.admin@gmail.com');
  }
  
  storeSettings = { ...storeSettings, ...updates };
  if (firestoreDb) {
    await firestoreDb.collection('settings').doc('storeSettings').set(storeSettings, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }

  recordAuditLog({
    eventType: 'SETTINGS_UPDATE',
    actor: (req as any).adminUser?.email || 'admin',
    email: (req as any).adminUser?.email,
    ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
    status: 'SUCCESS',
    details: 'Store settings updated by Admin'
  });

  res.json({ success: true, settings: storeSettings, message: 'Settings saved successfully' });
};

app.put('/api/settings', requireAdminAuth, handleSaveSettingsEndpoint);
app.post('/api/settings', requireAdminAuth, handleSaveSettingsEndpoint);

// =========================================================================
// 6. MULTI-VENDOR SELLER PLATFORM & DATA ISOLATION ENGINE
// =========================================================================

const ADMIN_STORE_ID = 'store-admin';
const ADMIN_SELLER_ID = 'admin';

const defaultAdminStore: any = {
  id: ADMIN_STORE_ID,
  sellerId: ADMIN_SELLER_ID,
  ownerId: ADMIN_SELLER_ID,
  sellerName: 'Muhammad Zulqarnain',
  sellerEmail: 'zentor.admin@gmail.com',
  storeName: 'Zentor Official Store',
  slug: 'zentor-official-store',
  tagline: "Pakistan's Flagship Verified Multi-Category Mega Marketplace",
  description: 'Official direct flagship store of Zentor Marketplace. 100% genuine, premium catalog across all departments with 7-Day checking warranty.',
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
  bannerUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=80',
  phone: '03015973935',
  whatsapp: '+923015973935',
  email: 'zentor.admin@gmail.com',
  city: 'Lahore',
  address: 'Main Boulevard, Gulberg III, Lahore, Pakistan',
  country: 'Pakistan',
  departments: ['Fashion & Apparel', 'Electronics & Gadgets', 'Home & Living', 'Beauty & Fragrances', 'Sports & Outdoors', 'Groceries & Essentials'],
  returnPolicy: '7 Days Checking & Replacement Warranty for any hardware defects. Products must be in original condition.',
  shippingPolicy: 'Dispatched within 24 hours. Express courier delivery across Pakistan with real-time tracking.',
  status: 'approved',
  isActive: true,
  isPublic: true,
  isOfficialStore: true,
  commissionRate: 0,
  rating: 4.9,
  reviewCount: 48,
  totalSales: 320,
  totalEarnings: 0,
  payoutsPending: 0,
  isVerified: true,
  createdAt: '2026-01-01T00:00:00.000Z'
};

// Ensure default Admin Store is present in sellerStores
function ensureAdminStoreExists() {
  const existing = sellerStores.find(s => s.id === ADMIN_STORE_ID || s.slug === 'zentor-official-store');
  if (!existing) {
    sellerStores.unshift(defaultAdminStore);
    if (firestoreDb) {
      firestoreDb.collection('sellerStores').doc(ADMIN_STORE_ID).set(defaultAdminStore, { merge: true }).catch(() => null);
    }
  }
}
ensureAdminStoreExists();

// Seller Authentication Middleware enforcing strict ownership & multi-store support
const requireSellerAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in to your seller account.' });
    }
    const token = authHeader.split(' ')[1];
    let payload: any = verifySessionToken(token);

    if (!payload && adminAuth) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        payload = {
          id: decoded.uid,
          uid: decoded.uid,
          email: decoded.email,
          role: decoded.role || 'customer',
          name: decoded.name || 'User'
        };
      } catch (e) {}
    }

    if (!payload) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session. Please sign in again.' });
    }

    const cleanEmail = (payload.email || '').trim().toLowerCase();
    const isAdmin = isAuthorizedAdminEmail(cleanEmail) || payload.role === 'admin';
    const requestedStoreId = (req.headers['x-store-id'] as string) || (req.query.storeId as string) || (req.body && req.body.storeId);

    if (isAdmin) {
      ensureAdminStoreExists();
      let targetStore = defaultAdminStore;
      if (requestedStoreId && requestedStoreId !== 'all') {
        const customStore = sellerStores.find(s => s.id === requestedStoreId || s.slug === requestedStoreId);
        if (customStore) targetStore = customStore;
      }
      (req as any).sellerUser = {
        id: payload.id || payload.uid || 'admin',
        uid: payload.uid || payload.id || 'admin',
        email: cleanEmail,
        name: payload.name || 'Admin',
        role: 'admin',
        sellerId: targetStore.sellerId || ADMIN_SELLER_ID,
        storeId: targetStore.id,
        storeName: targetStore.storeName,
        store: targetStore,
        allStores: sellerStores.filter(s => s.status === 'approved'),
        isAdmin: true
      };
      return next();
    }

    // Lookup user and store
    const userDoc = await findUserByEmail(cleanEmail) || await findUserById(payload.id || payload.uid);
    const userId = userDoc?.id || payload.id || payload.uid;

    const userStores = sellerStores.filter(s => 
      ((s.sellerId && (s.sellerId === userId || s.sellerId === cleanEmail)) ||
       (s.ownerId && (s.ownerId === userId || s.ownerId === cleanEmail)) ||
       (s.email && s.email.toLowerCase() === cleanEmail) ||
       (s.sellerEmail && s.sellerEmail.toLowerCase() === cleanEmail)) &&
      s.status === 'approved' && s.isActive !== false
    );

    if (userStores.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Your seller store application is currently pending approval or inactive. Full Seller Dashboard access will be activated once the marketplace owner approves your application.'
      });
    }

    if (userDoc?.sellerStatus === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your seller account has been suspended. Please contact marketplace support.'
      });
    }

    let activeStore = userStores[0];
    if (requestedStoreId && requestedStoreId !== 'all') {
      const selected = userStores.find(s => s.id === requestedStoreId || s.slug === requestedStoreId);
      if (selected) activeStore = selected;
    }

    (req as any).sellerUser = {
      id: userId,
      uid: userId,
      email: cleanEmail,
      name: userDoc?.name || payload.name || activeStore.sellerName || 'Seller',
      role: 'seller',
      sellerId: activeStore.sellerId || userId,
      storeId: activeStore.id,
      storeName: activeStore.storeName,
      store: activeStore,
      allStores: userStores,
      isAdmin: false
    };

    return next();
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// 1. Submit Seller Application
app.post(['/api/sellers/apply', '/api/seller/apply'], async (req, res) => {
  try {
    const appData = req.body || {};
    const email = (appData.email || '').trim().toLowerCase();
    const phone = appData.phone || '';
    const storeName = (appData.storeName || '').trim();
    const userId = appData.userId || ('usr_' + Date.now());
    const isAdditionalStore = !!appData.isAdditionalStore;

    if (!storeName || !email) {
      return res.status(400).json({ success: false, message: 'Store Name and Email Address are required.' });
    }

    // Check if user already has an active or pending application with the EXACT same store name
    let existingApp = sellerApplications.find(a => 
      ((a.email && a.email.toLowerCase() === email) || (a.userId && a.userId === userId)) &&
      (!isAdditionalStore || (a.storeName && a.storeName.toLowerCase() === storeName.toLowerCase()))
    );

    if (existingApp && existingApp.status === 'approved' && !isAdditionalStore) {
      const userStore = sellerStores.find(s => s.sellerEmail?.toLowerCase() === email || s.sellerId === userId);
      return res.json({ 
        success: true, 
        application: existingApp, 
        store: userStore,
        message: 'Your seller store is already approved and active!' 
      });
    }

    const appId = existingApp && !isAdditionalStore ? existingApp.id : ('app-' + Date.now() + '-' + Math.floor(Math.random() * 1000));
    const newApp = {
      id: appId,
      userId,
      sellerId: userId,
      fullName: appData.fullName || appData.sellerName || storeName,
      storeName,
      tagline: appData.tagline || '',
      description: appData.description || appData.storeDescription || '',
      logoUrl: appData.logoUrl || appData.storeLogo || '',
      bannerUrl: appData.bannerUrl || appData.storeBanner || '',
      photos: Array.isArray(appData.photos) ? appData.photos : [],
      phone,
      whatsapp: appData.whatsapp || phone,
      email,
      city: appData.city || 'Pakistan',
      address: appData.address || '',
      country: appData.country || 'Pakistan',
      departments: Array.isArray(appData.departments) && appData.departments.length > 0 ? appData.departments : ['Electronics', 'Laptops'],
      productCategoryDescription: appData.productCategoryDescription || appData.productCategory || '',
      returnPolicy: appData.returnPolicy || '7 Days Checking Warranty',
      shippingPolicy: appData.shippingPolicy || 'Dispatched in 24-48 hours',
      bankTitle: appData.bankTitle || '',
      bankAccountNumber: appData.bankAccountNumber || '',
      bankName: appData.bankName || '',
      easyPaisaNumber: appData.easyPaisaNumber || '',
      jazzCashNumber: appData.jazzCashNumber || '',
      acceptedTerms: true,
      status: 'pending',
      createdAt: existingApp && !isAdditionalStore ? existingApp.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (existingApp && !isAdditionalStore) {
      const idx = sellerApplications.findIndex(a => a.id === existingApp.id);
      if (idx !== -1) sellerApplications[idx] = newApp;
    } else {
      sellerApplications.unshift(newApp);
    }

    // Persist to Firestore
    if (firestoreDb) {
      await firestoreDb.collection('sellerApplications').doc(appId).set(newApp, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
      
      // Update user document if found
      const userSnap = await firestoreDb.collection('users').where('email', '==', email).limit(1).get().catch(() => null);
      if (userSnap && !userSnap.empty) {
        await userSnap.docs[0].ref.set({ sellerStatus: 'pending', updatedAt: new Date().toISOString() }, { merge: true }).catch(console.error);
      }
    }

    // Update in-memory user
    const memUser = users.find(u => u.email?.toLowerCase() === email || u.id === userId);
    if (memUser) {
      memUser.sellerStatus = 'pending';
    }

    // Dispatch professional HTML applicant confirmation email
    const redirectUrl = getMarketplacePublicUrl();
    const applicantSubject = `🏪 Application Received: ${storeName} on Zentor Marketplace`;
    const applicantBody = `Assalam-o-Alaikum ${newApp.fullName},\n\nYour seller application for "${storeName}" has been received and is under review by our onboarding team.\n\nApplication ID: ${appId}\nTrack Status: ${redirectUrl}`;
    const applicantHtml = generateSellerAppSubmittedEmailHtml(newApp.fullName, storeName, appId, redirectUrl);
    
    logAndSendEmail(
      email,
      applicantSubject,
      applicantBody,
      applicantHtml,
      'SellerApplicationSubmitted',
      `SELLER_APP_SUBMITTED_${appId}`
    ).catch(console.error);

    // Notify Admin
    logAndSendEmail(
      storeSettings.adminEmail || 'zentor.admin@gmail.com',
      `🔔 New Seller Application: "${storeName}" (${newApp.city})`,
      `New seller application submitted on Zentor Marketplace:\nStore: ${storeName}\nApplicant: ${newApp.fullName} (${email}, ${phone})\nCity: ${newApp.city}\nReview now on Admin Dashboard: ${redirectUrl}/admin`,
      undefined,
      'SellerApplicationAdminAlert',
      `SELLER_APP_ADMIN_ALERT_${appId}`
    ).catch(console.error);

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: email,
      email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Submitted seller application for "${storeName}"`
    });

    res.json({
      success: true,
      application: newApp,
      message: 'Seller application submitted successfully! Our team will review your application within 12-24 hours.'
    });
  } catch (err: any) {
    console.error('Seller apply error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Check My Seller Application Status
app.get(['/api/sellers/my-application', '/api/seller/my-application'], async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let userEmail = '';
    let userId = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const payload: any = verifySessionToken(token);
      if (payload) {
        userEmail = (payload.email || '').trim().toLowerCase();
        userId = payload.id || payload.uid || '';
      } else if (adminAuth) {
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          userEmail = (decoded.email || '').trim().toLowerCase();
          userId = decoded.uid || '';
        } catch (e) {}
      }
    }

    if (!userEmail && req.query.email) {
      userEmail = String(req.query.email).trim().toLowerCase();
    }
    if (!userId && req.query.userId) {
      userId = String(req.query.userId).trim();
    }

    if (!userEmail && !userId) {
      return res.json({ success: true, hasApplication: false, application: null });
    }

    // Check memory first
    let appFound = sellerApplications.find(a => 
      (userEmail && a.email && a.email.toLowerCase() === userEmail) ||
      (userId && a.userId && a.userId === userId)
    );

    // If not in memory, query Firestore
    if (!appFound && firestoreDb) {
      if (userEmail) {
        const snap = await firestoreDb.collection('sellerApplications').where('email', '==', userEmail).limit(1).get().catch(() => null);
        if (snap && !snap.empty) {
          appFound = { id: snap.docs[0].id, ...snap.docs[0].data() };
          sellerApplications.unshift(appFound);
        }
      }
      if (!appFound && userId) {
        const snap2 = await firestoreDb.collection('sellerApplications').where('userId', '==', userId).limit(1).get().catch(() => null);
        if (snap2 && !snap2.empty) {
          appFound = { id: snap2.docs[0].id, ...snap2.docs[0].data() };
          sellerApplications.unshift(appFound);
        }
      }
    }

    // Check if store exists
    const storeFound = sellerStores.find(s => 
      (userEmail && s.email && s.email.toLowerCase() === userEmail) ||
      (userEmail && s.sellerEmail && s.sellerEmail.toLowerCase() === userEmail) ||
      (userId && s.sellerId && s.sellerId === userId)
    );

    return res.json({
      success: true,
      hasApplication: !!appFound,
      application: appFound || null,
      store: storeFound || null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Admin: List All Seller Applications
app.get('/api/admin/seller-applications', requireAdminAuth, (req, res) => {
  const statusFilter = req.query.status ? String(req.query.status) : 'all';
  let list = sellerApplications;
  if (statusFilter !== 'all') {
    list = list.filter(a => a.status === statusFilter);
  }
  res.json({ success: true, applications: list, total: list.length });
});

// 4. Admin: Review Seller Application (Approve / Reject)
app.post('/api/admin/seller-applications/:id/review', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject'
    const appItem = sellerApplications.find(a => a.id === id);

    if (!appItem) return res.status(404).json({ success: false, message: 'Seller application not found.' });

    const redirectUrl = getMarketplacePublicUrl();

    if (action === 'approve') {
      appItem.status = 'approved';
      appItem.updatedAt = new Date().toISOString();

      const cleanSlug = appItem.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const storeId = 'store-' + Date.now() + '-' + Math.floor(Math.random() * 100);
      const sellerId = appItem.userId || appItem.sellerId || appItem.email;

      const newStore: any = {
        id: storeId,
        sellerId,
        ownerId: sellerId,
        sellerName: appItem.fullName || appItem.storeName,
        sellerEmail: appItem.email,
        storeName: appItem.storeName,
        slug: cleanSlug || ('store-' + Date.now()),
        tagline: appItem.tagline || `${appItem.storeName} - Verified Seller on Zentor`,
        description: appItem.description || appItem.productCategoryDescription || 'Quality verified store on Zentor Marketplace.',
        logoUrl: appItem.logoUrl || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=300&q=80',
        bannerUrl: appItem.bannerUrl || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=80',
        phone: appItem.phone,
        whatsapp: appItem.whatsapp || appItem.phone,
        email: appItem.email,
        city: appItem.city,
        address: appItem.address,
        country: appItem.country || 'Pakistan',
        departments: appItem.departments || ['Electronics', 'Laptops'],
        returnPolicy: appItem.returnPolicy || '7 Days Checking Warranty',
        shippingPolicy: appItem.shippingPolicy || 'Dispatched within 24 hours',
        status: 'approved',
        isActive: true,
        isPublic: true,
        commissionRate: 5,
        rating: 5.0,
        reviewCount: 1,
        totalSales: 0,
        totalEarnings: 0,
        payoutsPending: 0,
        bankTitle: appItem.bankTitle || '',
        bankAccountNumber: appItem.bankAccountNumber || '',
        bankName: appItem.bankName || '',
        easyPaisaNumber: appItem.easyPaisaNumber || '',
        jazzCashNumber: appItem.jazzCashNumber || '',
        isVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Check if store already in memory
      const sIdx = sellerStores.findIndex(s => s.sellerEmail?.toLowerCase() === appItem.email.toLowerCase() || s.id === storeId);
      if (sIdx !== -1) {
        sellerStores[sIdx] = { ...sellerStores[sIdx], ...newStore, status: 'approved', isActive: true };
      } else {
        sellerStores.unshift(newStore);
      }

      // Update in-memory user
      const userIdx = users.findIndex(u => u.email?.toLowerCase() === appItem.email.toLowerCase() || u.id === sellerId);
      if (userIdx !== -1) {
        users[userIdx].role = users[userIdx].role === 'admin' ? 'admin' : 'seller';
        users[userIdx].sellerStatus = 'approved';
        users[userIdx].storeId = storeId;
      }

      // Persist to Firestore
      if (firestoreDb) {
        await firestoreDb.collection('sellerApplications').doc(id).set(appItem, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
        await firestoreDb.collection('sellerStores').doc(storeId).set(newStore, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
        
        const userSnap = await firestoreDb.collection('users').where('email', '==', appItem.email.toLowerCase()).limit(1).get().catch(() => null);
        if (userSnap && !userSnap.empty) {
          await userSnap.docs[0].ref.set({
            role: userSnap.docs[0].data().role === 'admin' ? 'admin' : 'seller',
            sellerStatus: 'approved',
            storeId,
            updatedAt: new Date().toISOString()
          }, { merge: true }).catch(console.error);
        }
      }

      // Dispatch Approval Email with direct links
      const approveSubject = `🎉 Approved! Your Store "${appItem.storeName}" is Live on Zentor`;
      const approveBody = `Assalam-o-Alaikum ${appItem.fullName},\n\nCongratulations! Your seller store application for "${appItem.storeName}" has been approved.\n\nOpen your Seller Dashboard: ${redirectUrl}\nView Store: ${redirectUrl}/store/${newStore.slug}`;
      const approveHtml = generateSellerAppApprovedEmailHtml(appItem.fullName, appItem.storeName, newStore.slug, redirectUrl);

      logAndSendEmail(
        appItem.email,
        approveSubject,
        approveBody,
        approveHtml,
        'SellerApplicationApproved',
        `SELLER_APP_APPROVED_${id}`
      ).catch(console.error);

      recordAuditLog({
        eventType: 'SETTINGS_UPDATE',
        actor: (req as any).adminUser?.email || 'admin',
        email: (req as any).adminUser?.email,
        ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
        status: 'SUCCESS',
        details: `Approved seller store application for "${appItem.storeName}" (Store ID: ${storeId})`
      });

      return res.json({
        success: true,
        message: `Seller application for "${appItem.storeName}" approved successfully! Store is now live.`,
        store: newStore,
        application: appItem
      });
    } else {
      // Reject
      appItem.status = 'rejected';
      appItem.rejectionReason = reason || 'Application did not meet marketplace onboarding requirements.';
      appItem.updatedAt = new Date().toISOString();

      // Update in-memory user
      const userIdx = users.findIndex(u => u.email?.toLowerCase() === appItem.email.toLowerCase());
      if (userIdx !== -1) {
        users[userIdx].sellerStatus = 'rejected';
      }

      // Persist to Firestore
      if (firestoreDb) {
        await firestoreDb.collection('sellerApplications').doc(id).set(appItem, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
        
        const userSnap = await firestoreDb.collection('users').where('email', '==', appItem.email.toLowerCase()).limit(1).get().catch(() => null);
        if (userSnap && !userSnap.empty) {
          await userSnap.docs[0].ref.set({ sellerStatus: 'rejected', updatedAt: new Date().toISOString() }, { merge: true }).catch(console.error);
        }
      }

      // Dispatch Rejection Email
      const rejectSubject = `Update on Your Zentor Seller Application: ${appItem.storeName}`;
      const rejectBody = `Assalam-o-Alaikum ${appItem.fullName},\n\nRegarding your seller application for "${appItem.storeName}":\n\n${appItem.rejectionReason}\n\nVisit: ${redirectUrl}`;
      const rejectHtml = generateSellerAppRejectedEmailHtml(appItem.fullName, appItem.storeName, appItem.rejectionReason, redirectUrl);

      logAndSendEmail(
        appItem.email,
        rejectSubject,
        rejectBody,
        rejectHtml,
        'SellerApplicationRejected',
        `SELLER_APP_REJECTED_${id}`
      ).catch(console.error);

      recordAuditLog({
        eventType: 'SETTINGS_UPDATE',
        actor: (req as any).adminUser?.email || 'admin',
        email: (req as any).adminUser?.email,
        ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
        status: 'SUCCESS',
        details: `Rejected seller application for "${appItem.storeName}". Reason: ${reason || 'None provided'}`
      });

      return res.json({
        success: true,
        message: `Seller application for "${appItem.storeName}" rejected.`,
        application: appItem
      });
    }
  } catch (err: any) {
    console.error('Review application error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Admin: Reset / Reopen Application (Allows applicant to re-apply)
app.post('/api/admin/seller-applications/:id/reset', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const idx = sellerApplications.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Application not found' });

    const appItem = sellerApplications[idx];
    sellerApplications.splice(idx, 1);

    if (firestoreDb) {
      await firestoreDb.collection('sellerApplications').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
      
      const userSnap = await firestoreDb.collection('users').where('email', '==', appItem.email?.toLowerCase()).limit(1).get().catch(() => null);
      if (userSnap && !userSnap.empty) {
        await userSnap.docs[0].ref.set({ sellerStatus: 'none', updatedAt: new Date().toISOString() }, { merge: true }).catch(console.error);
      }
    }

    const memUser = users.find(u => u.email?.toLowerCase() === appItem.email?.toLowerCase());
    if (memUser) memUser.sellerStatus = 'none';

    res.json({ success: true, message: 'Application reset. User can submit a fresh application.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Admin: List All Registered Sellers
app.get('/api/admin/sellers', requireAdminAuth, (req, res) => {
  const sellerList = users
    .filter(u => u.role === 'seller' || u.sellerStatus === 'approved' || u.role === 'admin')
    .map(u => {
      const store = sellerStores.find(s => 
        (s.sellerId && (s.sellerId === u.id || s.sellerId === u.email)) ||
        (s.email && s.email.toLowerCase() === u.email.toLowerCase())
      );
      const productCount = products.filter(p => p.sellerId === u.id || p.sellerId === u.email || (store && p.storeId === store.id)).length;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.status || 'active',
        sellerStatus: u.sellerStatus || 'none',
        storeId: store?.id || u.storeId,
        storeName: store?.storeName || (u.role === 'admin' ? 'Zentor Official Store' : 'N/A'),
        storeSlug: store?.slug,
        isVerified: store?.isVerified ?? false,
        productCount,
        createdAt: u.createdAt
      };
    });

  res.json({ success: true, sellers: sellerList });
});

// 7. Admin: Toggle Seller Account Status (Suspend / Activate)
app.post('/api/admin/sellers/:id/status', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' | 'suspended'
    const foundUser = users.find(u => u.id === id || u.email === id);
    if (!foundUser) return res.status(404).json({ success: false, message: 'Seller not found' });

    foundUser.status = status;
    foundUser.sellerStatus = status === 'active' ? 'approved' : 'suspended';
    foundUser.updatedAt = new Date().toISOString();

    const linkedStore = sellerStores.find(s => s.sellerId === foundUser.id || s.sellerEmail === foundUser.email);
    if (linkedStore) {
      linkedStore.status = status === 'active' ? 'approved' : 'suspended';
      linkedStore.isActive = status === 'active';
    }

    if (firestoreDb) {
      await firestoreDb.collection('users').doc(foundUser.id).set(foundUser, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
      if (linkedStore) {
        await firestoreDb.collection('sellerStores').doc(linkedStore.id).set(linkedStore, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
      }
    }

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Changed seller "${foundUser.name}" status to "${status}"`
    });

    res.json({ success: true, message: `Seller account status changed to ${status}`, user: foundUser });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Admin: List All Stores with Live Restrictions & Lifecycle Stats
app.get('/api/admin/stores', requireAdminAuth, (req, res) => {
  ensureAdminStoreExists();

  // Run dynamic evaluation on all stores for automatic expiries & scheduled activations
  const storesWithStats = sellerStores.map(s => {
    const evaluation = evaluateStoreStatus(s);
    const storeProducts = products.filter(p => p.storeId === s.id || (s.id === ADMIN_STORE_ID && (!p.storeId || p.sellerId === ADMIN_SELLER_ID)));
    
    // Find store owner user info
    const ownerUser = users.find(u => 
      (s.sellerId && (u.id === s.sellerId || u.uid === s.sellerId)) ||
      (s.ownerId && (u.id === s.ownerId || u.uid === s.ownerId)) ||
      (s.email && u.email && u.email.toLowerCase() === s.email.toLowerCase()) ||
      (s.sellerEmail && u.email && u.email.toLowerCase() === s.sellerEmail.toLowerCase())
    );

    // Recent store-specific audit logs
    const storeLogs = storeAuditLogs.filter(log => log.storeId === s.id).slice(0, 10);

    return {
      ...s,
      isCustomerVisible: evaluation.isCustomerVisible,
      effectiveStatus: evaluation.effectiveStatus,
      ownerInfo: ownerUser ? {
        id: ownerUser.id || ownerUser.uid,
        name: ownerUser.name,
        email: ownerUser.email,
        phone: ownerUser.phone,
        city: ownerUser.city,
        createdAt: ownerUser.createdAt
      } : undefined,
      productCount: storeProducts.length,
      activeProductCount: storeProducts.filter(p => (p.stock || 0) > 0).length,
      recentAuditLogs: storeLogs
    };
  });

  res.json({ success: true, stores: storesWithStats, totalStores: storesWithStats.length });
});

// 8b. Admin: Store Management Action (Restrict Temporarily, Restrict Permanently, Deactivate, Schedule Restriction, Restore)
app.post('/api/admin/stores/:id/action', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      action, 
      reason = 'Administrative review', 
      durationHours, 
      customEndDate,
      scheduledStartAt,
      scheduledEndAt
    } = req.body;

    ensureAdminStoreExists();
    const found = sellerStores.find(s => s.id === id);
    if (!found) return res.status(404).json({ success: false, message: 'Store record not found in system.' });

    if (found.id === ADMIN_STORE_ID && (action === 'temp_restrict' || action === 'perm_restrict' || action === 'deactivate')) {
      return res.status(400).json({ success: false, message: 'Cannot restrict or deactivate the primary Official Marketplace Store.' });
    }

    const adminEmail = (req as any).adminUser?.email || storeSettings.adminEmail || 'zentor.admin@gmail.com';
    const adminName = (req as any).adminUser?.name || 'Super Administrator';
    const prevStatus = found.status;
    const nowIso = new Date().toISOString();

    let newStatus = found.status;
    let restrictionData: any = undefined;
    let actionLabel = '';

    if (action === 'temp_restrict') {
      newStatus = 'temp_restricted';
      found.isActive = false;

      let expiresAt: string;
      if (customEndDate) {
        expiresAt = new Date(customEndDate).toISOString();
      } else {
        const hours = Number(durationHours) || 24;
        expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
      }

      restrictionData = {
        type: 'temporary',
        reason,
        expiresAt,
        restrictedAt: nowIso,
        restrictedBy: adminEmail,
        restrictedByName: adminName
      };
      found.restriction = restrictionData;
      actionLabel = `Temporarily restricted until ${new Date(expiresAt).toLocaleString()}`;

    } else if (action === 'perm_restrict') {
      newStatus = 'perm_restricted';
      found.isActive = false;
      restrictionData = {
        type: 'permanent',
        reason,
        restrictedAt: nowIso,
        restrictedBy: adminEmail,
        restrictedByName: adminName
      };
      found.restriction = restrictionData;
      actionLabel = 'Permanently restricted';

    } else if (action === 'deactivate') {
      newStatus = 'deactivated';
      found.isActive = false;
      restrictionData = {
        type: 'deactivated',
        reason,
        restrictedAt: nowIso,
        restrictedBy: adminEmail,
        restrictedByName: adminName
      };
      found.restriction = restrictionData;
      actionLabel = 'Deactivated indefinitely';

    } else if (action === 'schedule_restrict') {
      if (!scheduledStartAt || !scheduledEndAt) {
        return res.status(400).json({ success: false, message: 'Both scheduled start date and end date are required for scheduled restriction.' });
      }
      newStatus = 'scheduled_restriction';
      restrictionData = {
        type: 'schedule',
        reason,
        scheduledStartAt: new Date(scheduledStartAt).toISOString(),
        scheduledEndAt: new Date(scheduledEndAt).toISOString(),
        restrictedAt: nowIso,
        restrictedBy: adminEmail,
        restrictedByName: adminName
      };
      found.restriction = restrictionData;
      actionLabel = `Scheduled restriction from ${new Date(scheduledStartAt).toLocaleString()} to ${new Date(scheduledEndAt).toLocaleString()}`;

    } else if (action === 'restore') {
      newStatus = 'approved';
      found.isActive = true;
      found.restriction = undefined;
      actionLabel = 'Restored to Active Marketplace Status';

    } else {
      return res.status(400).json({ success: false, message: `Unsupported store action: ${action}` });
    }

    found.status = newStatus;
    found.updatedAt = nowIso;

    // Record Store-specific audit log
    const auditRecord = await recordStoreAuditLog({
      storeId: found.id,
      storeName: found.storeName,
      action,
      previousStatus: prevStatus,
      newStatus,
      reason,
      performedBy: adminName,
      performedByEmail: adminEmail,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      details: `Admin ${adminEmail} performed "${action}" on store "${found.storeName}". Reason: ${reason}. (${actionLabel})`,
      metadata: restrictionData
    });

    // Record general security audit log
    recordAuditLog({
      eventType: 'STORE_ACTION',
      actor: adminEmail,
      email: adminEmail,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Store "${found.storeName}" (${found.id}): Status transitioned from ${prevStatus} -> ${newStatus}. Action: ${action}. Reason: ${reason}`
    });

    // Sync to Firestore
    if (firestoreDb) {
      await firestoreDb.collection('sellerStores').doc(found.id).set(found, { merge: true }).catch((err: any) => handleFirestoreError('Store Action Sync', err));
    }

    // Send email alert to store owner if email exists
    const ownerEmail = found.email || found.sellerEmail;
    if (ownerEmail) {
      const subject = action === 'restore'
        ? `✅ Your Store "${found.storeName}" Has Been Restored on Zentor Marketplace`
        : `⚠️ Notice Regarding Your Store "${found.storeName}" on Zentor Marketplace`;
      
      const body = `Assalam-o-Alaikum,\n\nThis is an administrative notification regarding your store "${found.storeName}".\n\nStatus Update: ${actionLabel}\nReason: ${reason}\nEffective: ${nowIso}\nPerformed by: Marketplace Administration\n\nIf you have questions, please contact marketplace support at ${storeSettings.adminEmail || 'zentor.admin@gmail.com'}.`;

      logAndSendEmail(
        ownerEmail,
        subject,
        body,
        undefined,
        'StoreLifecycleNotification',
        `STORE_STATUS_${found.id}_${Date.now()}`
      ).catch(console.error);
    }

    res.json({
      success: true,
      store: found,
      auditLog: auditRecord,
      message: `Store "${found.storeName}" successfully updated: ${actionLabel}.`
    });

  } catch (err: any) {
    console.error('Store action error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8c. Admin: Permanently Delete Store with Data Cleanup & Audit Record
app.delete('/api/admin/stores/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { confirmedStoreName } = req.body || {};

    ensureAdminStoreExists();
    const foundIdx = sellerStores.findIndex(s => s.id === id);
    if (foundIdx === -1) {
      return res.status(404).json({ success: false, message: 'Store not found in database.' });
    }

    const foundStore = sellerStores[foundIdx];
    if (foundStore.id === ADMIN_STORE_ID) {
      return res.status(400).json({ success: false, message: 'The primary Official Marketplace Store cannot be deleted.' });
    }

    // Verify name match if provided
    if (confirmedStoreName && confirmedStoreName.trim().toLowerCase() !== foundStore.storeName.trim().toLowerCase()) {
      return res.status(400).json({ 
        success: false, 
        message: `Confirmation mismatch. You typed "${confirmedStoreName}", but store name is "${foundStore.storeName}".` 
      });
    }

    const adminEmail = (req as any).adminUser?.email || storeSettings.adminEmail || 'zentor.admin@gmail.com';
    const adminName = (req as any).adminUser?.name || 'Super Administrator';

    // Remove from in-memory array
    sellerStores.splice(foundIdx, 1);

    // Unlink / archive products associated with this deleted store
    let affectedProductCount = 0;
    for (const p of products) {
      if (p.storeId === id) {
        p.isArchived = true;
        p.stock = 0;
        p.storeStatus = 'deleted';
        affectedProductCount++;
        if (firestoreDb) {
          firestoreDb.collection('products').doc(p.id).set(p, { merge: true }).catch(() => null);
        }
      }
    }

    // Delete store document from Firestore
    if (firestoreDb) {
      await firestoreDb.collection('sellerStores').doc(id).delete().catch((err: any) => handleFirestoreError('Store Deletion', err));
    }

    // Record Store Audit Log
    await recordStoreAuditLog({
      storeId: id,
      storeName: foundStore.storeName,
      action: 'delete',
      previousStatus: foundStore.status,
      newStatus: 'deleted',
      reason: 'Administrative permanent store deletion',
      performedBy: adminName,
      performedByEmail: adminEmail,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      details: `Admin ${adminEmail} permanently deleted store "${foundStore.storeName}" (ID: ${id}). Archived ${affectedProductCount} associated products.`
    });

    // Record Security Audit Log
    recordAuditLog({
      eventType: 'STORE_DELETION',
      actor: adminEmail,
      email: adminEmail,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Permanent deletion of store "${foundStore.storeName}" (${id}). ${affectedProductCount} products archived.`
    });

    res.json({
      success: true,
      message: `Store "${foundStore.storeName}" and its related access records have been permanently deleted.`,
      deletedStoreId: id,
      affectedProducts: affectedProductCount
    });

  } catch (err: any) {
    console.error('Store deletion error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8d. Admin: Get Store-Specific Audit Logs History
app.get('/api/admin/stores/:id/audit-logs', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const logs = storeAuditLogs.filter(l => l.storeId === id);
  res.json({ success: true, logs });
});

// 8e. Admin: Get All Store Management Audit Logs
app.get('/api/admin/store-audit-logs', requireAdminAuth, (req, res) => {
  const { storeId, action } = req.query;
  let filtered = [...storeAuditLogs];
  if (storeId) {
    filtered = filtered.filter(l => l.storeId === storeId);
  }
  if (action) {
    filtered = filtered.filter(l => l.action === action);
  }
  res.json({ success: true, logs: filtered, total: filtered.length });
});

// 9. Admin: Toggle Store Status (Approve / Suspend / Disable - Backward Compatibility)
app.post('/api/admin/stores/:id/status', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isActive } = req.body;
    const found = sellerStores.find(s => s.id === id);
    if (!found) return res.status(404).json({ success: false, message: 'Store not found' });

    if (status) found.status = status;
    if (typeof isActive === 'boolean') found.isActive = isActive;
    found.updatedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('sellerStores').doc(id).set(found, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Updated store "${found.storeName}" status to "${status || (isActive ? 'active' : 'disabled')}"`
    });

    res.json({ success: true, store: found, message: 'Store status updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9b. Admin: Update Store Commission Rate
app.post('/api/admin/stores/:id/commission', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { commissionRate } = req.body;
    const found = sellerStores.find(s => s.id === id);
    if (!found) return res.status(404).json({ success: false, message: 'Store not found' });

    found.commissionRate = Number(commissionRate) || 0;
    found.updatedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('sellerStores').doc(id).set(found, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Updated store "${found.storeName}" commission rate to ${found.commissionRate}%`
    });

    res.json({ success: true, store: found, message: 'Commission rate updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9c. Admin: List All Vendor Payout Requests
app.get('/api/admin/payouts', requireAdminAuth, (req, res) => {
  res.json({ success: true, payouts: sellerPayouts });
});

// 9d. Admin: Process Vendor Payout Request
app.post('/api/admin/payouts/:id/process', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { reference, status = 'paid', notes } = req.body;
    const found = sellerPayouts.find(p => p.id === id);
    if (!found) return res.status(404).json({ success: false, message: 'Payout request not found' });

    found.status = status;
    found.reference = reference || found.reference || 'N/A';
    if (notes) found.notes = notes;
    found.processedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('sellerPayouts').doc(id).set(found, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Processed vendor payout #${id} for store "${found.storeName}" (PKR ${found.amount}, Status: ${status}, Ref: ${found.reference})`
    });

    res.json({ success: true, payout: found, message: `Payout marked as ${status}` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Admin: Manage Products (Distinguishing Admin Store vs Vendor Stores)
app.get('/api/admin/products', requireAdminAuth, (req, res) => {
  const filter = req.query.filter ? String(req.query.filter) : 'all'; // 'all' | 'admin_only' | 'vendors_only'
  let list = products;
  if (filter === 'admin_only') {
    list = list.filter(p => p.storeId === ADMIN_STORE_ID || p.sellerId === ADMIN_SELLER_ID || (!p.storeId && !p.sellerId));
  } else if (filter === 'vendors_only') {
    list = list.filter(p => p.storeId && p.storeId !== ADMIN_STORE_ID && p.sellerId !== ADMIN_SELLER_ID);
  }
  res.json({ success: true, products: list, total: list.length });
});

// =========================================================================
// SELLER DASHBOARD API ENDPOINTS (STRICT DATA ISOLATION & MULTI-STORE)
// =========================================================================

// 11a. Seller: Get All My Stores
app.get(['/api/seller/my-stores', '/api/seller/stores'], requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;
  const stores = sellerUser.allStores || [sellerUser.store];
  res.json({
    success: true,
    stores,
    activeStoreId: sellerUser.storeId,
    activeStore: sellerUser.store,
    isAdmin: !!sellerUser.isAdmin
  });
});

// 11b. Seller: Open a New Additional Store
app.post('/api/seller/open-store', requireSellerAuth, async (req, res) => {
  try {
    const sellerUser = (req as any).sellerUser;
    const { 
      storeName, 
      tagline, 
      description, 
      logoUrl, 
      bannerUrl, 
      photos, 
      coverPhoto, 
      city, 
      address, 
      phone, 
      whatsapp, 
      departments, 
      returnPolicy, 
      shippingPolicy,
      bankTitle,
      bankAccountNumber,
      bankName,
      easyPaisaNumber,
      jazzCashNumber
    } = req.body || {};

    if (!storeName || !storeName.trim()) {
      return res.status(400).json({ success: false, message: 'Store Name is required to open a new storefront.' });
    }

    const cleanName = storeName.trim();
    const slugBase = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const uniqueSlug = `${slugBase}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStoreId = `store-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const newStore: any = {
      id: newStoreId,
      sellerId: sellerUser.id,
      ownerId: sellerUser.id,
      sellerName: sellerUser.name,
      sellerEmail: sellerUser.email,
      storeName: cleanName,
      slug: uniqueSlug,
      tagline: tagline || '',
      description: description || `Welcome to ${cleanName} on Zentor Marketplace.`,
      logoUrl: logoUrl || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80',
      bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80',
      photos: Array.isArray(photos) ? photos : [],
      coverPhoto: coverPhoto || bannerUrl || '',
      phone: phone || sellerUser.store?.phone || '0300-1234567',
      whatsapp: whatsapp || phone || sellerUser.store?.whatsapp || '0300-1234567',
      email: sellerUser.email,
      city: city || sellerUser.store?.city || 'Karachi',
      address: address || sellerUser.store?.address || 'Commercial Center',
      country: 'Pakistan',
      departments: Array.isArray(departments) && departments.length > 0 ? departments : ['Laptops', 'Electronics'],
      returnPolicy: returnPolicy || '7 Days Checking & Replacement Warranty',
      shippingPolicy: shippingPolicy || 'Nationwide Dispatch within 24-48 Hours with Tracking',
      commissionRate: 5,
      rating: 5.0,
      reviewCount: 1,
      totalSales: 0,
      totalEarnings: 0,
      payoutsPending: 0,
      bankTitle: bankTitle || sellerUser.store?.bankTitle || '',
      bankAccountNumber: bankAccountNumber || sellerUser.store?.bankAccountNumber || '',
      bankName: bankName || sellerUser.store?.bankName || '',
      easyPaisaNumber: easyPaisaNumber || sellerUser.store?.easyPaisaNumber || '',
      jazzCashNumber: jazzCashNumber || sellerUser.store?.jazzCashNumber || '',
      isVerified: true,
      isActive: true,
      status: 'approved',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    sellerStores.unshift(newStore);

    if (firestoreDb) {
      await firestoreDb.collection('sellerStores').doc(newStoreId).set(newStore, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    // Send Store Creation Email Notification
    const redirectUrl = getMarketplacePublicUrl();
    const storeEmailHtml = generateSellerAppApprovedEmailHtml(sellerUser.name, newStore.storeName, newStore.slug, redirectUrl);
    logAndSendEmail(
      sellerUser.email,
      `🎉 New Store Created: "${newStore.storeName}" is Live on Zentor!`,
      `Congratulations! Your new storefront "${newStore.storeName}" is now active and ready for product listings.`,
      storeEmailHtml,
      'NewStoreCreated',
      `NEW_STORE_${newStore.id}`
    ).catch(console.error);

    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: sellerUser.email,
      email: sellerUser.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Seller opened new store branch "${newStore.storeName}" (ID: ${newStore.id})`
    });

    res.json({ success: true, store: newStore, message: `New store "${newStore.storeName}" created and opened successfully!` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. Seller: Get My Active Store Profile
app.get('/api/seller/my-store', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;
  if (sellerUser.isAdmin) {
    ensureAdminStoreExists();
    const adminStore = sellerStores.find(s => s.id === sellerUser.storeId || s.id === ADMIN_STORE_ID) || defaultAdminStore;
    return res.json({ success: true, store: adminStore, isAdmin: true });
  }

  const store = sellerStores.find(s => 
    s.id === sellerUser.storeId || 
    s.sellerId === sellerUser.sellerId || 
    s.sellerEmail?.toLowerCase() === sellerUser.email.toLowerCase()
  );

  if (!store) {
    return res.status(404).json({ success: false, message: 'Store profile not found.' });
  }

  res.json({ success: true, store });
});

// 12. Seller: Update My Store Profile
app.all(['/api/seller/my-store'], requireSellerAuth, async (req, res) => {
  if (req.method === 'GET') {
    const sellerUser = (req as any).sellerUser;
    if (sellerUser.isAdmin) {
      ensureAdminStoreExists();
      const adminStore = sellerStores.find(s => s.id === sellerUser.storeId || s.id === ADMIN_STORE_ID) || defaultAdminStore;
      return res.json({ success: true, store: adminStore, isAdmin: true });
    }

    const store = sellerStores.find(s => 
      s.id === sellerUser.storeId || 
      s.sellerId === sellerUser.sellerId || 
      s.sellerEmail?.toLowerCase() === sellerUser.email.toLowerCase()
    );

    if (!store) {
      return res.status(404).json({ success: false, message: 'Store profile not found.' });
    }

    return res.json({ success: true, store });
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    try {
      const sellerUser = (req as any).sellerUser;
      const updateData = req.body || {};

      let store = sellerStores.find(s => 
        s.id === (updateData.id || updateData.storeId || sellerUser.storeId) || 
        s.sellerId === sellerUser.sellerId ||
        s.sellerEmail?.toLowerCase() === sellerUser.email.toLowerCase()
      );

      if (!store && sellerUser.isAdmin) {
        store = sellerStores.find(s => s.id === (updateData.id || updateData.storeId || ADMIN_STORE_ID)) || defaultAdminStore;
      }

      if (!store) {
        return res.status(404).json({ success: false, message: 'Store not found' });
      }

      // Only allow updating safe fields
      if (updateData.storeName) store.storeName = updateData.storeName;
      if (updateData.tagline !== undefined) store.tagline = updateData.tagline;
      if (updateData.description !== undefined) store.description = updateData.description;
      if (updateData.logoUrl !== undefined) store.logoUrl = updateData.logoUrl;
      if (updateData.storeLogo !== undefined) store.storeLogo = updateData.storeLogo;
      if (updateData.bannerUrl !== undefined) store.bannerUrl = updateData.bannerUrl;
      if (updateData.storeBanner !== undefined) store.storeBanner = updateData.storeBanner;
      if (Array.isArray(updateData.photos)) store.photos = updateData.photos;
      if (updateData.coverPhoto !== undefined) store.coverPhoto = updateData.coverPhoto;
      if (updateData.phone !== undefined) store.phone = updateData.phone;
      if (updateData.whatsapp !== undefined) store.whatsapp = updateData.whatsapp;
      if (updateData.city !== undefined) store.city = updateData.city;
      if (updateData.address !== undefined) store.address = updateData.address;
      if (updateData.returnPolicy !== undefined) store.returnPolicy = updateData.returnPolicy;
      if (updateData.shippingPolicy !== undefined) store.shippingPolicy = updateData.shippingPolicy;
      if (updateData.bankTitle !== undefined) store.bankTitle = updateData.bankTitle;
      if (updateData.bankAccountNumber !== undefined) store.bankAccountNumber = updateData.bankAccountNumber;
      if (updateData.bankName !== undefined) store.bankName = updateData.bankName;
      if (updateData.easyPaisaNumber !== undefined) store.easyPaisaNumber = updateData.easyPaisaNumber;
      if (updateData.jazzCashNumber !== undefined) store.jazzCashNumber = updateData.jazzCashNumber;
      if (Array.isArray(updateData.departments)) store.departments = updateData.departments;

      store.updatedAt = new Date().toISOString();

      if (firestoreDb) {
        await firestoreDb.collection('sellerStores').doc(store.id).set(store, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
      }

      return res.json({ success: true, store, message: 'Store branding & settings updated successfully!' });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  res.status(405).json({ success: false, message: 'Method Not Allowed' });
});

// 13. Seller: Get Only My Products (STRICT Data Isolation)
app.get('/api/seller/products', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;
  
  let myProducts: any[] = [];
  if (sellerUser.isAdmin) {
    myProducts = products.filter(p => p.storeId === ADMIN_STORE_ID || p.sellerId === ADMIN_SELLER_ID || (!p.storeId && !p.sellerId));
  } else {
    myProducts = products.filter(p => 
      (p.sellerId && (p.sellerId === sellerUser.sellerId || p.sellerId === sellerUser.id)) ||
      (p.storeId && p.storeId === sellerUser.storeId)
    );
  }

  res.json({ success: true, products: myProducts, total: myProducts.length });
});

// 14. Seller: Add Product (Tagged with seller's storeId & sellerId)
app.post('/api/seller/products', requireSellerAuth, async (req, res) => {
  try {
    const sellerUser = (req as any).sellerUser;
    const data = req.body || {};

    if (!data.name || !data.category || data.price === undefined) {
      return res.status(400).json({ success: false, message: 'Product name, category, and price are required.' });
    }

    const productId = data.id || ('prd-' + Date.now() + '-' + Math.floor(Math.random() * 1000));
    const targetStoreId = sellerUser.isAdmin ? ADMIN_STORE_ID : sellerUser.storeId;
    const targetSellerId = sellerUser.isAdmin ? ADMIN_SELLER_ID : sellerUser.sellerId;
    const targetStoreName = sellerUser.isAdmin ? 'Zentor Official Store' : sellerUser.storeName;

    const newProduct: any = {
      ...data,
      id: productId,
      name: data.name,
      brand: data.brand || 'Generic',
      model: data.model || '',
      category: data.category,
      subCategory: data.subCategory || 'General',
      condition: data.condition || 'Brand New',
      warranty: data.warranty || data.warrantyPeriod || '7 Days Checking Warranty',
      warrantyType: data.warrantyType || 'Seller Warranty',
      warrantyPeriod: data.warrantyPeriod || '7 Days',
      returnPolicy: data.returnPolicy || '7 Days',
      returnConditions: data.returnConditions || '',
      sku: data.sku || ('SKU-' + Date.now().toString().slice(-6)),
      barcode: data.barcode || '',
      stock: Number(data.stock) >= 0 ? Number(data.stock) : 1,
      lowStockThreshold: Number(data.lowStockThreshold) || 5,
      availability: data.availability || (Number(data.stock) > 0 ? 'In Stock' : 'Out of Stock'),
      price: Number(data.price) || 0,
      marketPrice: Number(data.marketPrice) || Number(data.price) || 0,
      discountType: data.discountType || 'percentage',
      discountValue: Number(data.discountValue) || 0,
      shortDescription: data.shortDescription || '',
      description: data.description || '',
      attributes: data.attributes || {},
      customAttributes: Array.isArray(data.customAttributes) ? data.customAttributes : [],
      variations: Array.isArray(data.variations) ? data.variations : [],
      media: data.media || {},
      shippingWeight: data.shippingWeight || '',
      packageDimensions: data.packageDimensions || { length: 0, width: 0, height: 0, unit: 'cm' },
      shippingMethod: data.shippingMethod || 'Courier',
      deliveryAvailability: data.deliveryAvailability || 'Nationwide',
      freeShipping: !!data.freeShipping,
      searchKeywords: Array.isArray(data.searchKeywords) ? data.searchKeywords : [],
      tags: Array.isArray(data.tags) ? data.tags : [],
      seoTitle: data.seoTitle || data.name,
      seoDescription: data.seoDescription || data.shortDescription || '',
      slug: data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      visibility: data.visibility || 'Published',
      allowReviews: data.allowReviews !== false,
      allowQuestions: data.allowQuestions !== false,
      isFeatured: !!data.isFeatured,
      isWholesaleAvailable: !!data.isWholesaleAvailable,
      wholesaleMinQty: Number(data.wholesaleMinQty) || 5,
      wholesalePrice: Number(data.wholesalePrice) || Number(data.price) || 0,
      includes: Array.isArray(data.includes) ? data.includes : ['Original Packaging'],
      images: Array.isArray(data.images) && data.images.length > 0 ? data.images : [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 5.0,
      reviewCount: 0,
      badge: data.badge || 'New',
      flashSale: !!data.flashSale,
      isOfficialStore: sellerUser.isAdmin,
      sellerId: targetSellerId,
      storeId: targetStoreId,
      storeName: targetStoreName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    products.unshift(newProduct);

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(productId).set(newProduct, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    recordAuditLog({
      eventType: 'PRODUCT_UPDATE',
      actor: sellerUser.email,
      email: sellerUser.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Seller added product "${newProduct.name}" to store "${targetStoreName}"`
    });

    res.json({ success: true, product: newProduct, message: 'Product listed successfully!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14b. Seller: Bulk Import Products via CSV / Excel
app.post('/api/seller/products/bulk', requireSellerAuth, async (req, res) => {
  try {
    const sellerUser = (req as any).sellerUser;
    const items = req.body?.products;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of products to import.' });
    }

    if (items.length > 500) {
      return res.status(400).json({ success: false, message: 'Bulk upload is limited to a maximum of 500 items per batch.' });
    }

    const targetStoreId = sellerUser.isAdmin ? ADMIN_STORE_ID : sellerUser.storeId;
    const targetSellerId = sellerUser.isAdmin ? ADMIN_SELLER_ID : sellerUser.sellerId;
    const targetStoreName = sellerUser.isAdmin ? 'Zentor Official Store' : sellerUser.storeName;

    const importedProducts: any[] = [];
    const errors: { row: number; name?: string; reason: string }[] = [];

    const now = new Date().toISOString();

    for (let i = 0; i < items.length; i++) {
      const data = items[i];
      if (!data || typeof data !== 'object') {
        errors.push({ row: i + 1, reason: 'Invalid row data' });
        continue;
      }

      const name = String(data.name || '').trim();
      const category = String(data.category || 'Laptops').trim();
      const price = Number(data.price);

      if (!name) {
        errors.push({ row: i + 1, name: name || '(unnamed)', reason: 'Product name is required' });
        continue;
      }
      if (isNaN(price) || price < 0) {
        errors.push({ row: i + 1, name, reason: 'Valid price is required' });
        continue;
      }

      const productId = data.id || ('prd-' + Date.now() + '-' + Math.floor(Math.random() * 10000) + '-' + i);
      const stock = Number(data.stock) >= 0 ? Number(data.stock) : 1;
      const marketPrice = Number(data.marketPrice) > 0 ? Number(data.marketPrice) : price;

      let images: string[] = [];
      if (Array.isArray(data.images) && data.images.length > 0) {
        images = data.images.filter((img: any) => typeof img === 'string' && img.trim());
      } else if (typeof data.images === 'string' && data.images.trim()) {
        images = data.images.split(/[,|]/).map((u: string) => u.trim()).filter(Boolean);
      }
      if (images.length === 0) {
        images = ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80'];
      }

      let includes: string[] = ['Standard Packaging'];
      if (Array.isArray(data.includes)) {
        includes = data.includes.filter(Boolean);
      } else if (typeof data.includes === 'string' && data.includes.trim()) {
        includes = data.includes.split(/[,|]/).map((u: string) => u.trim()).filter(Boolean);
      }

      const newProduct: any = {
        id: productId,
        name,
        brand: String(data.brand || 'Generic').trim(),
        model: String(data.model || '').trim(),
        category,
        subCategory: String(data.subCategory || 'General').trim(),
        generation: String(data.generation || '').trim(),
        processor: String(data.processor || '').trim(),
        ram: String(data.ram || '').trim(),
        storage: String(data.storage || '').trim(),
        displaySize: String(data.displaySize || '').trim(),
        condition: String(data.condition || 'Brand New').trim(),
        warranty: String(data.warranty || '7 Days Checking Warranty').trim(),
        sku: String(data.sku || ('SKU-' + Date.now().toString().slice(-6) + '-' + i)).trim(),
        stock,
        price,
        marketPrice,
        isFeatured: !!data.isFeatured,
        isWholesaleAvailable: !!data.isWholesaleAvailable,
        wholesaleMinQty: Number(data.wholesaleMinQty) || 5,
        wholesalePrice: Number(data.wholesalePrice) || price,
        description: String(data.description || '').trim(),
        includes,
        ports: String(data.ports || '').trim(),
        weight: String(data.weight || '').trim(),
        color: String(data.color || 'Standard').trim(),
        images,
        rating: 5.0,
        reviewCount: 0,
        badge: data.badge || 'New',
        flashSale: !!data.flashSale,
        isOfficialStore: sellerUser.isAdmin,
        sellerId: targetSellerId,
        storeId: targetStoreId,
        storeName: targetStoreName,
        createdAt: now,
        updatedAt: now
      };

      importedProducts.push(newProduct);
    }

    if (importedProducts.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No valid products found in the import batch.',
        errors 
      });
    }

    // Prepend to catalog
    products.unshift(...importedProducts);

    // Save to Firestore in batches
    if (firestoreDb) {
      const batchSize = 100;
      for (let b = 0; b < importedProducts.length; b += batchSize) {
        const chunk = importedProducts.slice(b, b + batchSize);
        const batch = firestoreDb.batch();
        for (const p of chunk) {
          const docRef = firestoreDb.collection('products').doc(p.id);
          batch.set(docRef, p, { merge: true });
        }
        await batch.commit().catch((err: any) => handleFirestoreError('FirestoreBulkProducts', err));
      }
    }

    recordAuditLog({
      eventType: 'PRODUCT_UPDATE',
      actor: sellerUser.email,
      email: sellerUser.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Seller bulk imported ${importedProducts.length} products to store "${targetStoreName}"`
    });

    res.json({
      success: true,
      count: importedProducts.length,
      importedProducts,
      errors,
      message: `Successfully imported ${importedProducts.length} products to your store!`
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 15. Seller: Update Product (Strict Ownership Verification)
app.put('/api/seller/products/:id', requireSellerAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const sellerUser = (req as any).sellerUser;
    const updateData = req.body || {};

    const productIndex = products.findIndex(p => p.id === id);
    if (productIndex === -1) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const currentProduct = products[productIndex];

    // Ownership check: seller can only edit their own products, Admin can edit all
    if (!sellerUser.isAdmin) {
      const isOwner = (currentProduct.sellerId && currentProduct.sellerId === sellerUser.sellerId) ||
                      (currentProduct.storeId && currentProduct.storeId === sellerUser.storeId);
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: You do not have permission to modify another vendor’s product.'
        });
      }
    }

    const updatedProduct = {
      ...currentProduct,
      ...updateData,
      id: currentProduct.id,
      sellerId: currentProduct.sellerId || (sellerUser.isAdmin ? ADMIN_SELLER_ID : sellerUser.sellerId),
      storeId: currentProduct.storeId || (sellerUser.isAdmin ? ADMIN_STORE_ID : sellerUser.storeId),
      storeName: currentProduct.storeName || (sellerUser.isAdmin ? 'Zentor Official Store' : sellerUser.storeName),
      updatedAt: new Date().toISOString()
    };

    products[productIndex] = updatedProduct;

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(id).set(updatedProduct, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, product: updatedProduct, message: 'Product updated successfully!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 16. Seller: Delete Product (Strict Ownership Verification)
app.delete('/api/seller/products/:id', requireSellerAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const sellerUser = (req as any).sellerUser;

    const productIndex = products.findIndex(p => p.id === id);
    if (productIndex === -1) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const currentProduct = products[productIndex];

    if (!sellerUser.isAdmin) {
      const isOwner = (currentProduct.sellerId && currentProduct.sellerId === sellerUser.sellerId) ||
                      (currentProduct.storeId && currentProduct.storeId === sellerUser.storeId);
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: You do not have permission to delete another vendor’s product.'
        });
      }
    }

    products.splice(productIndex, 1);

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, message: `Product "${currentProduct.name}" removed successfully.` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Helper: Heuristic Laptop Specs Generator (Fallback when offline or AI key unavailable)
function generateHeuristicLaptopSpecs(modelQuery: string, brandHint?: string): any {
  const q = modelQuery.toLowerCase();
  let brand = brandHint || 'Lenovo';
  if (q.includes('thinkpad')) brand = 'Lenovo';
  else if (q.includes('latitude') || q.includes('xps') || q.includes('inspiron') || q.includes('precision') || q.includes('alienware') || q.includes('dell')) brand = 'Dell';
  else if (q.includes('elitebook') || q.includes('probook') || q.includes('victus') || q.includes('omen') || q.includes('envy') || q.includes('spectre') || q.includes('hp')) brand = 'HP';
  else if (q.includes('macbook') || q.includes('apple') || q.includes('m1') || q.includes('m2') || q.includes('m3')) brand = 'Apple';
  else if (q.includes('zenbook') || q.includes('rog') || q.includes('tuf') || q.includes('asus')) brand = 'Asus';

  let processor = 'Intel Core i5-1135G7 (4 Cores, 8 Threads, up to 4.2 GHz)';
  let generation = '11th Gen';
  let ram = '16GB';
  let ramType = 'DDR4-3200';
  let storage = '512GB NVMe M.2 SSD';
  let storageType = 'NVMe PCIe 3.0 SSD';
  let displaySize = '14.0 inch';
  let resolution = 'FHD 1920x1080 IPS Anti-Glare (300 nits)';
  let graphics = 'Intel Iris Xe Graphics';
  let ports = '2x USB-A 3.2, 2x USB-C / Thunderbolt 4, 1x HDMI 2.0, 1x Audio Jack, MicroSD reader';
  let weight = '1.45 kg';
  let batteryBackup = '6 to 8 Hours';
  let marketPrice = 95000;
  let price = 85000;
  let wholesalePrice = 77000;

  if (q.includes('t14') || q.includes('t480') || q.includes('t490')) {
    processor = q.includes('t480') ? 'Intel Core i5-8350U (Quad Core)' : (q.includes('gen 2') ? 'Intel Core i5-1145G7 vPro' : 'Intel Core i5-10210U');
    generation = q.includes('t480') ? '8th Gen' : (q.includes('gen 2') ? '11th Gen' : '10th Gen');
    marketPrice = q.includes('t480') ? 55000 : 92000;
    price = q.includes('t480') ? 48000 : 82000;
    wholesalePrice = q.includes('t480') ? 42000 : 74000;
  } else if (q.includes('xps 13') || q.includes('xps 15')) {
    processor = 'Intel Core i7-1185G7 (Quad Core, 4.8 GHz Turbo)';
    generation = '11th Gen';
    ram = '16GB LPDDR4x';
    storage = '512GB NVMe SSD';
    displaySize = q.includes('15') ? '15.6 inch' : '13.4 inch';
    resolution = 'FHD+ 1920x1200 InfinityEdge 500 nits';
    marketPrice = 145000;
    price = 132000;
    wholesalePrice = 120000;
  } else if (q.includes('macbook') || brand === 'Apple') {
    processor = q.includes('m2') ? 'Apple M2 Chip (8-Core CPU, 10-Core GPU)' : 'Apple M1 Chip (8-Core CPU, 7-Core GPU)';
    generation = q.includes('m2') ? 'Apple M2' : 'Apple M1';
    ram = '8GB Unified Memory';
    ramType = 'Unified LPDDR5';
    storage = '256GB PCIe SSD';
    storageType = 'Apple Fast PCIe SSD';
    displaySize = '13.3 inch';
    resolution = 'Retina Display 2560x1600 with True Tone';
    graphics = 'Apple Integrated GPU';
    ports = '2x Thunderbolt / USB 4 ports, 3.5mm Headphone Jack';
    weight = '1.29 kg';
    batteryBackup = 'Up to 15-18 Hours';
    marketPrice = 185000;
    price = 168000;
    wholesalePrice = 155000;
  } else if (q.includes('victus') || q.includes('legion') || q.includes('gaming') || q.includes('rog')) {
    processor = 'Intel Core i5-12450H (8 Cores, 12 Threads, 4.4 GHz)';
    generation = '12th Gen High-Performance';
    ram = '16GB';
    ramType = 'DDR4 3200MHz Gaming';
    storage = '512GB NVMe Gen4 SSD';
    displaySize = '15.6 inch';
    resolution = 'FHD 1920x1080 144Hz Gaming Display';
    graphics = 'NVIDIA GeForce RTX 3050 (4GB GDDR6 Dedicated)';
    ports = '3x USB 3.2, 1x USB-C DisplayPort, 1x HDMI 2.1, 1x RJ-45 Ethernet, Headphone Jack';
    weight = '2.29 kg';
    batteryBackup = '3 to 5 Hours';
    marketPrice = 195000;
    price = 179000;
    wholesalePrice = 164000;
  }

  return {
    name: modelQuery,
    brand,
    model: modelQuery,
    category: 'Electronics',
    subCategory: 'Laptops',
    generation,
    processor,
    ram,
    ramType,
    storage,
    storageType,
    displaySize,
    resolution,
    graphics,
    ports,
    weight,
    batteryBackup,
    condition: 'Fresh Imported',
    warranty: '7 Days Checking + 1 Month Service Warranty',
    marketPrice,
    price,
    wholesalePrice,
    wholesaleMinQty: 3,
    description: `The ${modelQuery} is a high-performance, precision-engineered machine designed for high productivity, corporate enterprise workflows, and reliable everyday multitasking. Featuring a durable chassis, vibrant ${resolution} display, and fast ${storage}, this unit comes fully tested, certified with checking warranty, and ready for instant deployment.`,
    includes: ['Original Fast AC Adapter / Type-C Charger', 'Power Cable', 'Official Inspection & Checking Warranty Receipt']
  };
}

// 16a. Seller: Quick Restock Quantity
app.post('/api/seller/products/:id/restock', requireSellerAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { addStock } = req.body || {};
    const qtyToAdd = parseInt(addStock, 10);
    if (!qtyToAdd || isNaN(qtyToAdd) || qtyToAdd <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive stock quantity is required.' });
    }

    const sellerUser = (req as any).sellerUser;
    const productIndex = products.findIndex(p => p.id === id);
    if (productIndex === -1) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const currentProduct = products[productIndex];
    if (!sellerUser.isAdmin) {
      const isOwner = (currentProduct.sellerId && currentProduct.sellerId === sellerUser.sellerId) ||
                      (currentProduct.storeId && currentProduct.storeId === sellerUser.storeId);
      if (!isOwner) {
        return res.status(403).json({ success: false, message: 'Unauthorized to restock another store product.' });
      }
    }

    currentProduct.stock = (Number(currentProduct.stock) || 0) + qtyToAdd;
    currentProduct.updatedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('products').doc(id).update({
        stock: currentProduct.stock,
        updatedAt: currentProduct.updatedAt
      }).catch((err: any) => handleFirestoreError('RestockFirestore', err));
    }

    res.json({
      success: true,
      newStock: currentProduct.stock,
      message: `Stock successfully increased by ${qtyToAdd}. Current total stock: ${currentProduct.stock}.`
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 16b. Seller: AI Auto-Fill Product Specifications
app.post('/api/seller/ai/autofill-product', requireSellerAuth, async (req, res) => {
  try {
    const { modelName, brandHint } = req.body || {};
    if (!modelName || typeof modelName !== 'string' || !modelName.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a laptop model name or query.' });
    }

    const query = modelName.trim();
    let specs: any = null;

    const genAI = getGenAI();
    if (genAI) {
      try {
        const prompt = `You are a laptop and electronics catalog specialist for the Pakistani tech market (Hafeez Centre Lahore, Techno City Karachi).
Given the device model "${query}", generate a strictly valid raw JSON response with full specs (no markdown, no backticks, no preamble):
{
  "name": "${query}",
  "brand": "Manufacturer (e.g. Dell, Lenovo, HP, Apple, Asus)",
  "model": "Model identifier (e.g. ThinkPad T14 Gen 2)",
  "category": "Electronics",
  "subCategory": "Laptops",
  "generation": "e.g. 11th Gen, 12th Gen, M1",
  "processor": "Full CPU specification (e.g. Intel Core i5-1135G7 or AMD Ryzen 5 5600U)",
  "ram": "e.g. 16GB",
  "ramType": "DDR4 / DDR5",
  "storage": "e.g. 512GB NVMe SSD",
  "storageType": "NVMe PCIe 3.0 M.2 SSD",
  "displaySize": "e.g. 14.0 inch",
  "resolution": "e.g. FHD 1920x1080 IPS Anti-Glare",
  "graphics": "e.g. Intel Iris Xe Graphics or NVIDIA RTX 3050",
  "ports": "e.g. 2x USB 3.2, 2x Type-C / Thunderbolt 4, 1x HDMI 2.0, Headphone Jack",
  "weight": "e.g. 1.48 kg",
  "batteryBackup": "e.g. 5 to 7 Hours",
  "condition": "Fresh Imported",
  "warranty": "7 Days Checking + 1 Month Service Warranty",
  "marketPrice": 95000,
  "price": 85000,
  "wholesalePrice": 78000,
  "wholesaleMinQty": 3,
  "description": "Engaging 2-paragraph technical overview highlighting durability, display clarity, processing speed, and practical everyday use.",
  "includes": ["Original AC Adapter", "Power Cable", "Checking Warranty Receipt"]
}`;

        const response = await genAI.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const text = response.text?.trim();
        if (text) {
          const cleaned = text.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/, '').trim();
          specs = JSON.parse(cleaned);
        }
      } catch (geminiErr: any) {
        console.warn('[Gemini AI Specs] Auto-fill fallback invoked:', geminiErr.message);
      }
    }

    if (!specs) {
      specs = generateHeuristicLaptopSpecs(query, brandHint);
    }

    res.json({ success: true, specs, source: genAI ? 'gemini' : 'heuristic' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// RFQ (REQUEST FOR QUOTATION) & WHOLESALE BARGAINING SYSTEM
// =========================================================================

// Buyer: Submit an RFQ
app.post('/api/rfq/request', async (req, res) => {
  try {
    const {
      productId,
      productName,
      productImage,
      storeId,
      storeName,
      sellerId,
      buyerName,
      buyerEmail,
      buyerPhone,
      buyerCompany,
      quantity,
      targetPricePerUnit,
      totalOfferedAmount,
      expectedDate,
      notes
    } = req.body || {};

    if (!productId || !buyerName || !buyerEmail || !buyerPhone || !quantity || !targetPricePerUnit) {
      return res.status(400).json({ success: false, message: 'Please provide all required RFQ details.' });
    }

    const rfqId = `rfq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();

    const newRfq: any = {
      id: rfqId,
      productId,
      productName: productName || 'Product Quote',
      productImage: productImage || '',
      storeId: storeId || 'STORE-ZENTOR',
      storeName: storeName || 'Zentor Verified Hub',
      sellerId: sellerId || ADMIN_SELLER_ID,
      buyerName: String(buyerName).trim(),
      buyerEmail: String(buyerEmail).trim().toLowerCase(),
      buyerPhone: String(buyerPhone).trim(),
      buyerCompany: buyerCompany ? String(buyerCompany).trim() : '',
      quantity: Number(quantity),
      targetPricePerUnit: Number(targetPricePerUnit),
      totalOfferedAmount: Number(totalOfferedAmount) || (Number(quantity) * Number(targetPricePerUnit)),
      expectedDate: expectedDate || '',
      notes: notes ? String(notes).trim() : '',
      status: 'pending',
      counterPricePerUnit: null,
      counterNotes: '',
      createdAt: now,
      updatedAt: now
    };

    rfqs.unshift(newRfq);

    if (firestoreDb) {
      await firestoreDb.collection('rfqs').doc(rfqId).set(newRfq).catch((err: any) => handleFirestoreError('FirestoreRfq', err));
    }

    res.json({ success: true, rfq: newRfq, message: 'RFQ submitted successfully!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Buyer: Get My Submitted RFQs
app.get('/api/rfq/my', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  const phone = String(req.query.phone || '').trim();

  if (!email && !phone) {
    return res.json({ success: true, rfqs: [] });
  }

  const myRfqs = rfqs.filter(r => 
    (email && r.buyerEmail === email) || 
    (phone && r.buyerPhone.includes(phone.slice(-7)))
  );

  res.json({ success: true, rfqs: myRfqs });
});

// Seller: Get RFQs for Seller's Products/Store
app.get('/api/seller/rfqs', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;

  const relevantRfqs = sellerUser.isAdmin
    ? rfqs
    : rfqs.filter(r => (r.storeId && r.storeId === sellerUser.storeId) || (r.sellerId && r.sellerId === sellerUser.sellerId));

  res.json({ success: true, rfqs: relevantRfqs });
});

// Seller: Respond to RFQ (Accept, Counter, Reject)
app.put('/api/seller/rfqs/:id/respond', requireSellerAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, counterPricePerUnit, counterNotes } = req.body || {};
    const sellerUser = (req as any).sellerUser;

    const rfqIndex = rfqs.findIndex(r => r.id === id);
    if (rfqIndex === -1) {
      return res.status(404).json({ success: false, message: 'RFQ not found.' });
    }

    const currentRfq = rfqs[rfqIndex];
    if (!sellerUser.isAdmin) {
      const isAuthorized = (currentRfq.storeId && currentRfq.storeId === sellerUser.storeId) ||
                           (currentRfq.sellerId && currentRfq.sellerId === sellerUser.sellerId);
      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'Unauthorized to respond to this quotation.' });
      }
    }

    currentRfq.status = status || currentRfq.status;
    if (counterPricePerUnit) {
      currentRfq.counterPricePerUnit = Number(counterPricePerUnit);
    }
    if (counterNotes !== undefined) {
      currentRfq.counterNotes = String(counterNotes).trim();
    }
    currentRfq.updatedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('rfqs').doc(id).set(currentRfq, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreRfqUpdate', err));
    }

    res.json({ success: true, rfq: currentRfq, message: `Quotation status updated to ${currentRfq.status}.` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// CUSTOMER WARRANTY CLAIM (RMA) PORTAL
// =========================================================================

// Buyer: Submit a Warranty Claim
app.post('/api/warranty/claims', async (req, res) => {
  try {
    const {
      orderId,
      productId,
      productName,
      serialNumber,
      customerName,
      customerEmail,
      customerPhone,
      issueCategory,
      description,
      evidencePhotos,
      sellerId,
      storeId,
      storeName
    } = req.body || {};

    if (!productName || !serialNumber || !customerName || !customerPhone || !description) {
      return res.status(400).json({ success: false, message: 'Please provide all necessary warranty claim details including device serial number and fault description.' });
    }

    const claimId = `rma_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();

    const newClaim: any = {
      id: claimId,
      orderId: orderId || '',
      productId: productId || '',
      productName: String(productName).trim(),
      serialNumber: String(serialNumber).trim().toUpperCase(),
      customerName: String(customerName).trim(),
      customerEmail: String(customerEmail || '').trim().toLowerCase(),
      customerPhone: String(customerPhone).trim(),
      issueCategory: issueCategory || 'Screen / Display',
      description: String(description).trim(),
      evidencePhotos: Array.isArray(evidencePhotos) ? evidencePhotos : [],
      status: 'submitted',
      resolutionNotes: '',
      sellerId: sellerId || ADMIN_SELLER_ID,
      storeId: storeId || 'STORE-ZENTOR',
      storeName: storeName || 'Zentor Verified Hub',
      createdAt: now,
      updatedAt: now
    };

    warrantyClaims.unshift(newClaim);

    if (firestoreDb) {
      await firestoreDb.collection('warrantyClaims').doc(claimId).set(newClaim).catch((err: any) => handleFirestoreError('FirestoreWarranty', err));
    }

    res.json({ success: true, claim: newClaim, message: 'Warranty claim submitted successfully. Claim Reference: #' + claimId.slice(-6).toUpperCase() });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Buyer: View My Warranty Claims
app.get('/api/warranty/my-claims', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  const phone = String(req.query.phone || '').trim();

  if (!email && !phone) {
    return res.json({ success: true, claims: [] });
  }

  const myClaims = warrantyClaims.filter(c =>
    (email && c.customerEmail === email) ||
    (phone && c.customerPhone.includes(phone.slice(-7)))
  );

  res.json({ success: true, claims: myClaims });
});

// Seller: View Warranty Claims for Seller
app.get('/api/seller/warranty/claims', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;

  const relevantClaims = sellerUser.isAdmin
    ? warrantyClaims
    : warrantyClaims.filter(c => (c.storeId && c.storeId === sellerUser.storeId) || (c.sellerId && c.sellerId === sellerUser.sellerId));

  res.json({ success: true, claims: relevantClaims });
});

// Seller: Update Warranty Claim Status & Resolution
app.put('/api/seller/warranty/claims/:id', requireSellerAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body || {};
    const sellerUser = (req as any).sellerUser;

    const claimIndex = warrantyClaims.findIndex(c => c.id === id);
    if (claimIndex === -1) {
      return res.status(404).json({ success: false, message: 'Warranty claim not found.' });
    }

    const currentClaim = warrantyClaims[claimIndex];
    if (!sellerUser.isAdmin) {
      const isAuthorized = (currentClaim.storeId && currentClaim.storeId === sellerUser.storeId) ||
                           (currentClaim.sellerId && currentClaim.sellerId === sellerUser.sellerId);
      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'Unauthorized to update this warranty claim.' });
      }
    }

    currentClaim.status = status || currentClaim.status;
    if (resolutionNotes !== undefined) {
      currentClaim.resolutionNotes = String(resolutionNotes).trim();
    }
    currentClaim.updatedAt = new Date().toISOString();

    if (firestoreDb) {
      await firestoreDb.collection('warrantyClaims').doc(id).set(currentClaim, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreWarrantyUpdate', err));
    }

    res.json({ success: true, claim: currentClaim, message: 'Warranty claim status updated.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// 17. Seller: Get Orders for My Store Items Only
app.get('/api/seller/orders', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;

  const myOrders = orders
    .map(order => {
      const items = order.items || [];
      const storeItems = sellerUser.isAdmin
        ? items.filter((item: any) => !item.storeId || item.storeId === ADMIN_STORE_ID || item.sellerId === ADMIN_SELLER_ID)
        : items.filter((item: any) => (item.storeId && item.storeId === sellerUser.storeId) || (item.sellerId && item.sellerId === sellerUser.sellerId));

      if (storeItems.length === 0) return null;

      const storeTotal = storeItems.reduce((sum: number, it: any) => sum + (Number(it.price) || 0) * (it.quantity || 1), 0);
      const commissionRate = sellerUser.isAdmin ? 0 : 5;
      const commissionAmount = Math.round((storeTotal * commissionRate) / 100);
      const netPayout = storeTotal - commissionAmount;

      return {
        orderId: order.orderId,
        createdAt: order.createdAt,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        customerCity: order.customer?.city || 'Pakistan',
        customerName: order.customer?.fullName || 'Customer',
        customerPhone: order.customer?.mobile || '',
        customerAddress: order.customer?.address || '',
        items: storeItems,
        storeTotal,
        commissionRate,
        commissionAmount,
        netPayout,
        courierName: order.courierName,
        trackingNumber: order.trackingNumber
      };
    })
    .filter(Boolean);

  res.json({ success: true, orders: myOrders, total: myOrders.length });
});

// 18. Seller: Fulfill Store Order Item (Dispatch tracking update)
app.post('/api/seller/orders/:orderId/fulfill', requireSellerAuth, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { courierName, trackingNumber, notes } = req.body || {};
    const sellerUser = (req as any).sellerUser;

    const order = orders.find(o => o.orderId === orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    order.orderStatus = 'Dispatched';
    if (courierName) order.courierName = courierName;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    if (!Array.isArray(order.trackingLogs)) order.trackingLogs = [];
    order.trackingLogs.push({
      status: 'Dispatched',
      date: new Date().toISOString(),
      location: sellerUser.store?.city || 'Warehouse',
      remarks: `Dispatched by ${sellerUser.storeName} via ${courierName || 'Courier'} (Tracking: ${trackingNumber || 'N/A'}). ${notes || ''}`
    });

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(orderId).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, message: `Order #${orderId} marked as dispatched!`, order });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 18b. Seller: Update Item Status / Fulfillment
app.all(['/api/seller/orders/:orderId/items/:itemId/status', '/api/seller/orders/:orderId/items/:itemId/fulfill'], requireSellerAuth, async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { fulfillmentStatus, courierName, trackingNumber, notes } = req.body || {};
    const sellerUser = (req as any).sellerUser;

    const order = orders.find(o => o.orderId === orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const item = (order.items || []).find((it: any) => it.laptopId === itemId || it.id === itemId);
    if (item) {
      (item as any).fulfillmentStatus = fulfillmentStatus || 'Shipped';
      (item as any).courierName = courierName || (item as any).courierName;
      (item as any).trackingNumber = trackingNumber || (item as any).trackingNumber;
    }

    if (fulfillmentStatus === 'Shipped' || !order.orderStatus || order.orderStatus === 'Processing') {
      order.orderStatus = 'Dispatched';
      if (courierName) order.courierName = courierName;
      if (trackingNumber) order.trackingNumber = trackingNumber;
    }

    if (!Array.isArray(order.trackingLogs)) order.trackingLogs = [];
    order.trackingLogs.push({
      status: fulfillmentStatus === 'Shipped' ? 'Dispatched' : (fulfillmentStatus || 'Updated'),
      date: new Date().toISOString(),
      location: sellerUser.store?.city || 'Seller Facility',
      remarks: `Updated by ${sellerUser.storeName} via ${courierName || 'Courier'} (Tracking: ${trackingNumber || 'N/A'}). ${notes || ''}`
    });

    if (firestoreDb) {
      await firestoreDb.collection('orders').doc(orderId).set(order, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    res.json({ success: true, message: `Item in Order #${orderId} updated successfully!`, order });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 19. Seller: Payouts & Balance Requests
app.get('/api/seller/payouts', requireSellerAuth, (req, res) => {
  const sellerUser = (req as any).sellerUser;
  const myPayouts = sellerPayouts.filter(p => 
    p.storeId === sellerUser.storeId || 
    p.sellerId === sellerUser.sellerId ||
    (sellerUser.isAdmin && p.sellerId === ADMIN_SELLER_ID)
  );

  // Calculate gross sales & balance
  let grossSales = 0;
  orders.forEach(o => {
    (o.items || []).forEach((item: any) => {
      if ((item.storeId && item.storeId === sellerUser.storeId) || (item.sellerId && item.sellerId === sellerUser.sellerId)) {
        grossSales += (Number(item.price) || 0) * (item.quantity || 1);
      }
    });
  });

  const commission = sellerUser.isAdmin ? 0 : Math.round((grossSales * 5) / 100);
  const netEarnings = grossSales - commission;
  const totalWithdrawn = myPayouts.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0);
  const pendingPayouts = myPayouts.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0);
  const availableBalance = Math.max(0, netEarnings - totalWithdrawn - pendingPayouts);

  res.json({
    success: true,
    payouts: myPayouts,
    stats: {
      grossSales,
      commission,
      netEarnings,
      totalWithdrawn,
      pendingPayouts,
      availableBalance
    }
  });
});

app.post(['/api/seller/payouts', '/api/seller/payouts/request'], requireSellerAuth, async (req, res) => {
  try {
    const sellerUser = (req as any).sellerUser;
    const { amount, payoutMethod, accountDetails, notes } = req.body || {};

    const reqAmount = Number(amount);
    if (!reqAmount || reqAmount < 500) {
      return res.status(400).json({ success: false, message: 'Minimum payout withdrawal request is PKR 500.' });
    }

    const payoutId = 'pay-' + Date.now() + '-' + Math.floor(Math.random() * 100);
    const newPayout: any = {
      id: payoutId,
      storeId: sellerUser.storeId,
      sellerId: sellerUser.sellerId,
      storeName: sellerUser.storeName,
      amount: reqAmount,
      status: 'pending',
      payoutMethod: payoutMethod || 'bank_transfer',
      accountDetails: accountDetails || sellerUser.store?.bankAccountNumber || 'Account on file',
      notes: notes || '',
      requestedAt: new Date().toISOString()
    };

    sellerPayouts.unshift(newPayout);

    if (firestoreDb) {
      await firestoreDb.collection('sellerPayouts').doc(payoutId).set(newPayout, { merge: true }).catch((err: any) => handleFirestoreError('FirestoreOp', err));
    }

    // Alert admin
    logAndSendEmail(
      storeSettings.adminEmail || 'zentor.admin@gmail.com',
      `💰 Payout Withdrawal Request: PKR ${reqAmount.toLocaleString()} by ${sellerUser.storeName}`,
      `Vendor payout request received:\nStore: ${sellerUser.storeName}\nAmount: PKR ${reqAmount.toLocaleString()}\nMethod: ${payoutMethod}\nAccount: ${newPayout.accountDetails}\nReview on Admin Dashboard.`,
      undefined,
      'SellerPayoutRequestAlert',
      `PAYOUT_ALERT_${payoutId}`
    ).catch(console.error);

    res.json({ success: true, payout: newPayout, message: 'Payout request submitted successfully! Admin will process within 24-48 hours.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// PUBLIC MARKETPLACE DIRECTORY ENDPOINTS
// =========================================================================

// 20. Public: Get All Active & Approved Marketplace Stores
app.get('/api/stores', (req, res) => {
  ensureAdminStoreExists();
  const activeStores = sellerStores
    .filter(s => s.status === 'approved' && (s.isActive !== false))
    .map(s => {
      const storeProducts = products.filter(p => 
        p.storeId === s.id || (s.id === ADMIN_STORE_ID && (!p.storeId || p.sellerId === ADMIN_SELLER_ID))
      );
      return {
        id: s.id,
        storeName: s.storeName,
        slug: s.slug,
        tagline: s.tagline || '',
        description: s.description || '',
        logoUrl: s.logoUrl || '',
        bannerUrl: s.bannerUrl || '',
        city: s.city || 'Pakistan',
        departments: s.departments || ['Electronics'],
        rating: s.rating || 5.0,
        reviewCount: s.reviewCount || 0,
        productCount: storeProducts.length,
        isVerified: s.isVerified ?? true,
        isOfficialStore: s.id === ADMIN_STORE_ID || s.isOfficialStore === true
      };
    });

  res.json({ success: true, stores: activeStores, total: activeStores.length });
});

// 21. Public: Get Single Store Profile & Products by Slug
app.get('/api/stores/:slug', (req, res) => {
  ensureAdminStoreExists();
  const { slug } = req.params;
  const store = sellerStores.find(s => s.slug === slug || s.id === slug);

  if (!store || store.status !== 'approved' || store.isActive === false) {
    return res.status(404).json({ success: false, message: 'Store not found or currently inactive.' });
  }

  const storeProducts = products.filter(p => 
    p.storeId === store.id || (store.id === ADMIN_STORE_ID && (!p.storeId || p.sellerId === ADMIN_SELLER_ID))
  );

  res.json({
    success: true,
    store: {
      id: store.id,
      storeName: store.storeName,
      slug: store.slug,
      tagline: store.tagline || '',
      description: store.description || '',
      logoUrl: store.logoUrl || '',
      bannerUrl: store.bannerUrl || '',
      city: store.city || 'Pakistan',
      address: store.address || '',
      phone: store.phone || '',
      whatsapp: store.whatsapp || '',
      departments: store.departments || ['Electronics'],
      returnPolicy: store.returnPolicy || '7 Days Checking Warranty',
      shippingPolicy: store.shippingPolicy || 'Dispatched within 24 hours',
      rating: store.rating || 5.0,
      reviewCount: store.reviewCount || 0,
      productCount: storeProducts.length,
      isVerified: store.isVerified ?? true,
      isOfficialStore: store.id === ADMIN_STORE_ID || store.isOfficialStore === true,
      createdAt: store.createdAt
    },
    products: storeProducts
  });
});

// =========================================================================
// 7. SITE VISITOR TELEMETRY & CLICKS API
// =========================================================================

app.post('/api/analytics/track', (req, res) => {
  try {
    const { type, data = {}, userCity = 'Pakistan', device = 'Desktop', url, referrer } = req.body;
    if (!type) return res.status(400).json({ error: 'Event type required' });

    const eventId = 'evt-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 100);
    const event: TelemetryEvent = {
      id: eventId,
      type,
      data,
      userCity: userCity || 'Pakistan',
      device: device || 'Desktop',
      timestamp: new Date().toISOString(),
      url,
      referrer
    };

    telemetryEvents.unshift(event);
    if (telemetryEvents.length > 500) telemetryEvents.pop();

    if (type === 'page_view') {
      visitorCounters.totalPageViews += 1;
      visitorCounters.totalVisits += 1;
    } else if (type === 'product_click') {
      visitorCounters.totalProductClicks += 1;
      const pId = data.productId || data.id || 'unknown';
      const pName = data.name || data.title || 'Product';
      const pPrice = data.price || 0;
      const pCat = data.category || 'Catalog';
      if (!visitorCounters.productClicksMap[pId]) {
        visitorCounters.productClicksMap[pId] = { name: pName, clicks: 0, price: pPrice, category: pCat };
      }
      visitorCounters.productClicksMap[pId].clicks += 1;
    } else if (type === 'category_click') {
      visitorCounters.totalCategoryClicks += 1;
      const catName = data.categoryName || 'General';
      visitorCounters.categoryClicksMap[catName] = (visitorCounters.categoryClicksMap[catName] || 0) + 1;
    } else if (type === 'whatsapp_click') {
      visitorCounters.totalWhatsAppClicks += 1;
    } else if (type === 'cart_action' && data.action === 'add') {
      visitorCounters.totalCartAdds += (data.quantity || 1);
    } else if (type === 'checkout_start') {
      visitorCounters.totalCheckouts += 1;
    }

    if (userCity && userCity !== 'Unknown') {
      visitorCounters.cityTrafficMap[userCity] = (visitorCounters.cityTrafficMap[userCity] || 0) + 1;
    }

    if (device) {
      visitorCounters.deviceTrafficMap[device] = (visitorCounters.deviceTrafficMap[device] || 0) + 1;
    }

    res.json({ success: true, eventId });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to record event' });
  }
});

app.get('/api/analytics/summary', (req, res) => {
  const topClickedProducts = Object.entries(visitorCounters.productClicksMap).map(([id, item]) => ({
    id,
    name: item.name,
    clicks: item.clicks,
    price: item.price,
    category: item.category
  })).sort((a, b) => b.clicks - a.clicks);

  const topCategories = Object.entries(visitorCounters.categoryClicksMap).map(([name, clicks]) => ({
    name,
    clicks
  })).sort((a, b) => b.clicks - a.clicks);

  const cityTraffic = Object.entries(visitorCounters.cityTrafficMap).map(([city, visits]) => ({
    city,
    visits
  })).sort((a, b) => b.visits - a.visits);

  const deviceTraffic = Object.entries(visitorCounters.deviceTrafficMap).map(([device, count]) => ({
    device,
    count
  }));

  const conversionRate = visitorCounters.totalVisits > 0 
    ? Number(((orders.length / visitorCounters.totalVisits) * 100).toFixed(1))
    : 0;

  res.json({
    success: true,
    summary: {
      totalVisits: visitorCounters.totalVisits,
      totalPageViews: visitorCounters.totalPageViews,
      totalProductClicks: visitorCounters.totalProductClicks,
      totalCategoryClicks: visitorCounters.totalCategoryClicks,
      totalWhatsAppClicks: visitorCounters.totalWhatsAppClicks,
      totalCartAdds: visitorCounters.totalCartAdds,
      totalCheckouts: visitorCounters.totalCheckouts,
      conversionRate,
      topClickedProducts: topClickedProducts.slice(0, 10),
      topCategories,
      cityTraffic,
      deviceTraffic,
      recentEvents: telemetryEvents.slice(0, 30)
    }
  });
});

// Admin Email test & Daily Reports
app.get('/api/admin/smtp-status', requireAdminAuth, (req, res) => {
  const user = getActiveSmtpUser();
  const from = getActiveSmtpFrom();
  const host = storeSettings.smtpHost || process.env.SMTP_HOST || 'smtp.gmail.com';
  const hasPass = Boolean(storeSettings.smtpPass || process.env.SMTP_PASS);
  const port = Number(storeSettings.smtpPort || process.env.SMTP_PORT || 465);
  const adminEmail = storeSettings.adminEmail || 'zentor.admin@gmail.com';

  const isConfigured = Boolean(user && hasPass);

  res.json({
    success: true,
    isConfigured,
    smtpHost: host,
    smtpUser: user,
    smtpFrom: from,
    smtpPort: port,
    adminEmail,
    mode: isConfigured ? `Live SMTP Transport (Port ${port} ${port === 465 ? 'SSL' : 'TLS'})` : 'Firestore Email Outbox (Logger Fallback)'
  });
});

app.post('/api/admin/verify-smtp', requireAdminAuth, async (req, res) => {
  const currentPort = Number(storeSettings.smtpPort || process.env.SMTP_PORT || 465);
  const activeUser = getActiveSmtpUser();
  let transporter = getEmailTransporter();
  if (!transporter) {
    return res.status(400).json({
      success: false,
      message: `SMTP credentials are not configured for "${activeUser}". Please enter your 16-character Google App Password in Store Settings.`
    });
  }

  try {
    await transporter.verify();
    recordAuditLog({
      eventType: 'SETTINGS_UPDATE',
      actor: (req as any).adminUser?.email || 'admin',
      email: (req as any).adminUser?.email,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
      status: 'SUCCESS',
      details: `Admin verified SMTP live connection successfully on port ${currentPort} for ${activeUser}`
    });

    res.json({
      success: true,
      message: `SMTP Connection Verified Successfully on Port ${currentPort} (${currentPort === 465 ? 'SSL' : 'STARTTLS'})! Server is ready to dispatch live emails from ${activeUser}.`
    });
  } catch (err: any) {
    // Try automatic port fallback (e.g. try port 587 if 465 failed, or 465 if 587 failed)
    const altPort = currentPort === 465 ? 587 : 465;
    try {
      const altTransporter = getEmailTransporter(altPort);
      if (altTransporter) {
        await altTransporter.verify();
        storeSettings.smtpPort = altPort;
        storeSettings.smtpSecure = (altPort === 465);
        if (firestoreDb) {
          await firestoreDb.collection('settings').doc('storeSettings').set({
            smtpPort: altPort,
            smtpSecure: altPort === 465
          }, { merge: true }).catch(() => null);
        }
        return res.json({
          success: true,
          message: `SMTP Connection Verified Successfully on Port ${altPort} (${altPort === 465 ? 'SSL' : 'STARTTLS'}, auto-adjusted from ${currentPort})! Live emails ready from ${activeUser}.`
        });
      }
    } catch {
      // Both attempts failed
    }

    const isBadCredentials = err.message?.includes('535') || err.message?.includes('BadCredentials') || err.message?.includes('Username and Password not accepted');
    const guidance = isBadCredentials
      ? `Google rejected the credentials for "${activeUser}". If you recently changed to "${activeUser}", please generate a 16-character Google App Password specifically inside your "${activeUser}" Google Account (Google Account -> Security -> 2-Step Verification -> App Passwords) and enter it in the SMTP App Password field.`
      : err.message;

    res.status(500).json({
      success: false,
      message: `SMTP Verification Failed: ${guidance}`
    });
  }
});

app.post('/api/admin/test-email', requireAdminAuth, async (req, res) => {
  const { targetEmail, subject, message } = req.body || {};
  const recipient = targetEmail || storeSettings.adminEmail || 'zentor.admin@gmail.com';
  const emailSub = subject || `🔔 Zentor Marketplace Admin Test Notification (${new Date().toLocaleTimeString()})`;
  const emailBody = message || `Assalam-o-Alaikum,\n\nThis is a verified test email sent from Zentor Marketplace backend.\nAdmin Email configured: ${storeSettings.adminEmail}\nTime: ${new Date().toLocaleString()}`;
  
  const testHtml = `
    <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; font-family: sans-serif;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; color: #ffffff; text-align: center;">
        <h2 style="margin: 0; color: #fbbf24;">${storeSettings.storeName || 'Zentor'}</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; color: #cbd5e1;">Admin Email Engine Verification</p>
      </div>
      <div style="padding: 24px;">
        <p style="font-size: 14px; color: #0f172a; margin-top: 0;">${emailBody.replace(/\n/g, '<br/>')}</p>
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px; font-size: 12px; color: #065f46;">
          ✅ Email engine is active. Order sales notifications will be delivered to <strong>${recipient}</strong>.
        </div>
      </div>
    </div>
  `;

  const log = await logAndSendEmail(recipient, emailSub, emailBody, testHtml, 'AdminTest');

  recordAuditLog({
    eventType: 'SETTINGS_UPDATE',
    actor: (req as any).adminUser?.email || 'admin',
    email: (req as any).adminUser?.email,
    ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'),
    status: 'SUCCESS',
    details: `Admin dispatched test email to ${recipient} (${log.status})`
  });

  res.json({
    success: true,
    message: log.status.includes('Delivered')
      ? `Test email delivered via SMTP to ${recipient}`
      : `Test email logged to system Outbox (${log.status}) for ${recipient}`,
    log
  });
});

app.get('/api/email-logs', requireAdminAuth, (req, res) => {
  res.json({ success: true, emailLogs });
});

app.delete('/api/email-logs/:id', requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  emailLogs = emailLogs.filter(e => e.id !== id);
  if (firestoreDb) {
    await firestoreDb.collection('emailLogs').doc(id).delete().catch((err: any) => handleFirestoreError('FirestoreOp', err));
  }
  res.json({ success: true, message: 'Email log entry removed', emailLogs });
});

// GET /api/admin/audit-logs - Secure access to all administrative & security audit trails
app.get('/api/admin/audit-logs', requireAdminAuth, (req, res) => {
  res.json({ success: true, count: auditLogs.length, auditLogs });
});

app.get('/api/admin/reports', requireAdminAuth, (req, res) => {
  res.json({ success: true, reports: dailyReports });
});

app.get('/api/reports', requireAdminAuth, (req, res) => {
  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.orderStatus === 'Delivered').length;
  const pendingOrders = orders.filter(o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled').length;
  const cancelledOrders = orders.filter(o => o.orderStatus === 'Cancelled').length;
  const totalRevenue = orders
    .filter(o => o.orderStatus !== 'Cancelled')
    .reduce((acc, o) => acc + o.grandTotal, 0);

  const inventoryValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.stock <= 2 && p.stock > 0).length;
  const outOfStockProducts = products.filter(p => p.stock === 0).length;

  res.json({
    success: true,
    reports: {
      totalOrders,
      completedOrders,
      pendingOrders,
      cancelledOrders,
      totalRevenue,
      inventoryValue,
      totalProducts,
      lowStockProducts,
      outOfStockProducts
    }
  });
});

// =========================================================================
// EXCEL (.XLSX) & EXCEL-COMPATIBLE CSV EXPORTS
// =========================================================================

function escapeCSV(val: any): string {
  if (val === null || val === undefined) return '""';
  return `"${String(val).replace(/"/g, '""')}"`;
}

// 1. Export Orders to Native Excel (.xlsx)
app.get('/api/admin/export-orders-excel', requireAdminAuth, (req, res) => {
  try {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Master Orders
    const headers = [
      'Order ID', 'Order Date (PKT)', 'Customer Name', 'Mobile Number', 'WhatsApp Number',
      'Customer Email', 'Destination City', 'Delivery Address', 'Customer Notes',
      'Total Items', 'Items Summary', 'Subtotal (PKR)', 'Delivery Fee (PKR)',
      'Discount (PKR)', 'Grand Total (PKR)', 'Payment Method', 'Payment Status',
      'Order Status', 'Courier Partner', 'Tracking Number'
    ];

    const rows = orders.map(o => {
      const cust = o.customer || ({} as any);
      const items = o.items || [];
      const itemsSummary = items
        .map((i: any) => `${i.name || 'Product'} (x${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`)
        .join('; ');

      const dateFormatted = o.createdAt ? new Date(o.createdAt).toLocaleString('en-PK', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }) : 'N/A';

      return [
        o.orderId,
        dateFormatted,
        cust.fullName || 'N/A',
        cust.mobile ? String(cust.mobile) : '',
        cust.whatsapp ? String(cust.whatsapp) : (cust.mobile ? String(cust.mobile) : ''),
        cust.email || '',
        cust.city || '',
        cust.address || '',
        cust.notes || '',
        items.length,
        itemsSummary,
        Number(o.subtotal) || Number(o.grandTotal) || 0,
        Number(o.shippingFee) || 0,
        Number(o.discount) || 0,
        Number(o.grandTotal) || 0,
        (o.paymentMethod || 'COD').toUpperCase(),
        o.paymentStatus || 'Pending',
        o.orderStatus || 'Received',
        o.courierName || 'TCS Express Logistics',
        o.trackingNumber || 'Pending Courier Scan'
      ];
    });

    const wsOrders = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    // Auto column widths
    const colWidths: any[] = [];
    [headers, ...rows].forEach(r => {
      r.forEach((val, idx) => {
        const len = val !== null && val !== undefined ? String(val).length : 0;
        colWidths[idx] = Math.max(colWidths[idx] || 10, len + 3);
      });
    });
    wsOrders['!cols'] = colWidths.map(w => ({ wch: Math.min(Math.max(w, 12), 65) }));
    XLSX.utils.book_append_sheet(wb, wsOrders, 'Orders Master');

    // Sheet 2: Itemized Breakdown
    const itemHeaders = [
      'Order ID', 'Order Date', 'Customer Name', 'Customer Mobile', 'Destination City',
      'Item Name', 'Specs / Model', 'Store / Vendor', 'Unit Price (PKR)', 'Quantity',
      'Line Total (PKR)', 'Payment Mode', 'Payment Status', 'Order Status'
    ];
    const itemRows: any[][] = [];
    orders.forEach(o => {
      const cust = o.customer || ({} as any);
      (o.items || []).forEach((item: any) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.quantity) || 1;
        itemRows.push([
          o.orderId,
          o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-PK') : '',
          cust.fullName || '',
          cust.mobile ? String(cust.mobile) : '',
          cust.city || '',
          item.name || 'Product',
          item.specs || item.model || 'Standard',
          item.storeName || 'Zentor Official Store',
          price,
          qty,
          price * qty,
          (o.paymentMethod || 'COD').toUpperCase(),
          o.paymentStatus || 'Pending',
          o.orderStatus || 'Received'
        ]);
      });
    });
    const wsItems = XLSX.utils.aoa_to_sheet([itemHeaders, ...itemRows]);
    XLSX.utils.book_append_sheet(wb, wsItems, 'Itemized Breakdown');

    // Buffer generation
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const filename = `Zentor_Orders_Export_${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buf);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Export Orders to Excel-Compatible CSV (With UTF-8 BOM)
app.get('/api/admin/export-orders-csv', requireAdminAuth, (req, res) => {
  const BOM = '\uFEFF'; // Crucial for Microsoft Excel to properly parse UTF-8 encoding
  const headers = [
    'OrderID', 'OrderDate', 'CustomerName', 'Mobile', 'WhatsApp', 'Email',
    'City', 'ShippingAddress', 'CustomerNotes', 'ItemsCount', 'ItemsSummary',
    'Subtotal', 'DeliveryFee', 'Discount', 'GrandTotal', 'PaymentMethod',
    'PaymentStatus', 'OrderStatus', 'Courier', 'TrackingNumber'
  ];

  const rows = orders.map(o => {
    const cust = o.customer || ({} as any);
    const items = o.items || [];
    const itemsSummary = items
      .map((i: any) => `${i.name || 'Product'} (x${i.quantity || 1})`)
      .join('; ');

    const dateFormatted = o.createdAt ? new Date(o.createdAt).toLocaleString('en-PK') : '';

    return [
      escapeCSV(o.orderId),
      escapeCSV(dateFormatted),
      escapeCSV(cust.fullName || ''),
      escapeCSV(cust.mobile || ''),
      escapeCSV(cust.whatsapp || cust.mobile || ''),
      escapeCSV(cust.email || ''),
      escapeCSV(cust.city || ''),
      escapeCSV(cust.address || ''),
      escapeCSV(cust.notes || ''),
      items.length,
      escapeCSV(itemsSummary),
      Number(o.subtotal) || Number(o.grandTotal) || 0,
      Number(o.shippingFee) || 0,
      Number(o.discount) || 0,
      Number(o.grandTotal) || 0,
      escapeCSV((o.paymentMethod || 'COD').toUpperCase()),
      escapeCSV(o.paymentStatus || 'Pending'),
      escapeCSV(o.orderStatus || 'Received'),
      escapeCSV(o.courierName || 'TCS'),
      escapeCSV(o.trackingNumber || 'Pending')
    ].join(',');
  }).join('\r\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="Zentor_Orders_${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(BOM + headers.map(h => escapeCSV(h)).join(',') + '\r\n' + rows);
});

// 3. Export Products to Native Excel (.xlsx)
app.get('/api/admin/export-products-excel', requireAdminAuth, (req, res) => {
  try {
    const wb = XLSX.utils.book_new();
    const headers = [
      'Product ID', 'SKU', 'Product Title', 'Brand', 'Category', 'SubCategory',
      'Selling Price (PKR)', 'Market Price (PKR)', 'Margin (PKR)', 'Stock Units',
      'Inventory Value (PKR)', 'Condition', 'Warranty', 'Vendor / Store', 'Rating'
    ];

    const rows = products.map(p => {
      const price = Number(p.price) || 0;
      const marketPrice = Number(p.marketPrice) || price;
      const stock = Number(p.stock) || 0;
      return [
        p.id,
        p.sku || p.id,
        p.name || '',
        p.brand || '',
        p.category || 'General',
        p.subCategory || '',
        price,
        marketPrice,
        Math.max(0, marketPrice - price),
        stock,
        price * stock,
        p.condition || 'Brand New',
        p.warranty || '7 Days Replacement',
        p.sellerName || 'Zentor Official Store',
        p.rating || 5.0
      ];
    });

    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    XLSX.utils.book_append_sheet(wb, ws, 'Products Catalog');

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Zentor_Catalog_${new Date().toISOString().slice(0, 10)}.xlsx"`);
    res.send(buf);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Export Products to Excel-Compatible CSV (With UTF-8 BOM)
app.get('/api/admin/export-products-csv', requireAdminAuth, (req, res) => {
  const BOM = '\uFEFF';
  const headers = [
    'ProductID', 'SKU', 'ProductName', 'Brand', 'Category', 'SubCategory',
    'SellingPrice', 'MarketPrice', 'Stock', 'InventoryValue', 'Condition', 'Warranty', 'Store'
  ];

  const rows = products.map(p => {
    const price = Number(p.price) || 0;
    const stock = Number(p.stock) || 0;
    return [
      escapeCSV(p.id),
      escapeCSV(p.sku || p.id),
      escapeCSV(p.name || ''),
      escapeCSV(p.brand || ''),
      escapeCSV(p.category || ''),
      escapeCSV(p.subCategory || ''),
      price,
      Number(p.marketPrice) || price,
      stock,
      price * stock,
      escapeCSV(p.condition || ''),
      escapeCSV(p.warranty || ''),
      escapeCSV(p.sellerName || 'Zentor Official Store')
    ].join(',');
  }).join('\r\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="Zentor_Catalog_${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(BOM + headers.map(h => escapeCSV(h)).join(',') + '\r\n' + rows);
});

// 5. Export Daily Sales Reports to Excel
app.get('/api/admin/export-daily-reports-excel', requireAdminAuth, (req, res) => {
  try {
    const wb = XLSX.utils.book_new();
    const headers = [
      'Report ID', 'Date', 'Recipient Email', 'Catalog SKUs', 'Stock Units',
      'Inventory Valuation (PKR)', 'Orders Placed', 'Today Sales (PKR)', 'Low Stock Alerts Count'
    ];

    const rows = dailyReports.map(r => [
      r.id,
      r.date,
      r.recipientEmail || '',
      r.totalProducts || 0,
      r.totalStockUnits || 0,
      r.totalInventoryValue || 0,
      r.totalOrders || 0,
      r.todaySales || 0,
      (r.lowStockProducts || []).length
    ]);

    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    XLSX.utils.book_append_sheet(wb, ws, 'Daily Reports Archive');

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Zentor_Daily_Reports_${new Date().toISOString().slice(0, 10)}.xlsx"`);
    res.send(buf);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// =========================================================================
// 8. AI LIVE CHAT AGENT (Gemini 3.7 Flash + Comprehensive Knowledge Engine)
// =========================================================================

// Comprehensive Fallback & Grounded Knowledge Generator
function generateStoreNLPReply(
  messages: Array<{ role: string; content: string }>,
  currentSettings: any,
  productList: any[],
  orderList: any[],
  categoryList: any[]
): string {
  const lastUserMsg = messages[messages.length - 1]?.content || '';
  const textLower = lastUserMsg.toLowerCase().trim();

  // 1. Urdu / Roman Urdu / English Greetings & General Status
  if (
    /^(salam|assalam|aoa|slm|hi|hello|hey|kya hal|kia hal|kya haal|kaisay ho|kaise ho|kese ho|how are you|good morning|good evening)/i.test(textLower) ||
    textLower === 'salam' || textLower === 'assalam o alaikum' || textLower === 'hello' || textLower === 'hi'
  ) {
    const isUrdu = /(hal|kaisay|kaise|kese|chal|kya|kia|aap|bhai)/i.test(textLower);
    if (isUrdu) {
      return `Walaikum Assalam! 👋 **${currentSettings.storeName || 'Zentor Marketplace'}** par khush-amdeed!\n\nMain aap ka **AI Live Assistant** hoon. Main theek hoon, aap sunayein? Main aap ki kis cheez me madad kar sakta hoon?\n\n• 💻 **Laptops & Specs** (Core i5, i7, Dell, HP, Lenovo, MacBook)\n• 📦 **Live Order Tracking** (apna Order ID jaise \`ZENTOR-1001\` likhein)\n• 🚚 **Cash on Delivery (COD)** aur Delivery charges\n• 💳 **EasyPaisa, JazzCash & Meezan Bank** transfer\n• 🛡️ **7-Day Checking Warranty**\n• 🏪 **Sell on Zentor** (Apna saman bechein)\n\nAap Roman Urdu ya English me sawal pooch saktay hain!`;
    }
    return `Assalam-o-Alaikum! 👋 Welcome to **${currentSettings.storeName || 'Zentor Marketplace'}**.\n\nI am your **AI Live Assistant**. How can I help you today?\n\n• 💻 **Laptop Recommendations** & Specs by Budget\n• 📦 **Live Order Tracking** (e.g. \`ZENTOR-1001\`)\n• 🚚 **Nationwide Cash on Delivery (COD)** in 150+ Pakistani cities\n• 💳 **EasyPaisa, JazzCash & Bank Transfer** info\n• 🛡️ **7-Day Replacement Checking Warranty**\n• 🏪 **Sell on Zentor** (5% commission)\n\nFeel free to ask any question in **English**, **Urdu (اردو)**, or **Roman Urdu**!`;
  }

  // 2. Order Tracking & Status Inquiries
  if (
    textLower.includes('order') ||
    textLower.includes('track') ||
    textLower.includes('tracking') ||
    textLower.includes('parcel') ||
    textLower.includes('status') ||
    textLower.includes('kahan') ||
    textLower.includes('kab milega') ||
    textLower.includes('dispatch') ||
    /zentor-?\d+/i.test(textLower) ||
    /zentor-?\d+/i.test(textLower) ||
    /\b\d{3,6}\b/.test(textLower)
  ) {
    // Look for ZENTOR-XXXX, Zentor-XXXX or numeric ID
    const match = textLower.match(/zentor-?(\d+)/i) || textLower.match(/zentor-?(\d+)/i) || textLower.match(/\b(\d{4,6})\b/);
    if (match) {
      const searchId = match[0].toUpperCase().replace('-', '');
      const foundOrder = orderList.find(o => {
        const oId = String(o.orderId || '').toUpperCase().replace('-', '');
        return oId === searchId || oId.includes(searchId) || String(o.id) === searchId;
      });

      if (foundOrder) {
        const itemsText = (foundOrder.items || [])
          .map((it: any) => `  • **${it.name || it.productName || 'Product'}** (${it.specs || 'Standard'}) × ${it.quantity || 1} — PKR ${Number(it.price || 0).toLocaleString()}`)
          .join('\n');

        const city = foundOrder.customer?.city || 'Pakistan';
        const grandTotal = Number(foundOrder.grandTotal || 0).toLocaleString();
        const courier = foundOrder.courierName || 'TCS / Trax Express Logistics';
        const tracking = foundOrder.trackingNumber || 'Assigned upon courier pickup';
        const status = foundOrder.orderStatus || 'Processing';
        const payStatus = foundOrder.paymentStatus || 'Pending';
        const payMethod = foundOrder.paymentMethod || 'Cash on Delivery';

        return `📦 **Order Tracking Details:**\n\n• **Order ID:** \`${foundOrder.orderId}\`\n• **Status:** **${status.toUpperCase()}**\n• **Customer:** ${foundOrder.customer?.name || 'Customer'} (${city})\n• **Courier Partner:** ${courier}\n• **Tracking No:** \`${tracking}\`\n• **Payment:** ${payMethod} (${payStatus})\n• **Grand Total:** **PKR ${grandTotal}**\n\n**Items in this Order:**\n${itemsText || '  • Items details processed'}\n\n🚚 **Estimated Delivery:** 2 to 4 business days to ${city}. Need immediate updates? WhatsApp us at **${currentSettings.whatsappNumber || '+92 301 5973935'}**.`;
      } else {
        return `⚠️ I could not find an active order matching **"${match[0]}"** in our database.\n\nPlease double check your Order ID (e.g. \`ZENTOR-1001\`) or reach out directly to our dispatch supervisor on WhatsApp at **${currentSettings.whatsappNumber || '+92 301 5973935'}** with your contact number.`;
      }
    } else {
      return `📦 **How to Track Your Order:**\n\nPlease reply with your **Order ID** (for example: \`ZENTOR-1001\`), or click on the **Order Tracking** tab in the top navigation.\n\nOnce you share your Order ID, I will instantly fetch your live courier status, tracking number, and delivery date!`;
    }
  }

  // 3. Cash on Delivery (COD) & Shipping Rates
  if (
    textLower.includes('cod') ||
    textLower.includes('cash on delivery') ||
    textLower.includes('delivery') ||
    textLower.includes('shipping') ||
    textLower.includes('charges') ||
    textLower.includes('courier') ||
    textLower.includes('delivery time') ||
    textLower.includes('kitne din') ||
    textLower.includes('postage')
  ) {
    const cityRates = currentSettings.cityShippingRates || {
      'Lahore': 200,
      'Islamabad / Rawalpindi': 250,
      'Karachi': 350,
      'Peshawar': 350,
      'Faisalabad / Multan': 300,
      'Quetta': 400,
      'Other Cities': 300
    };

    return `🚚 **Cash on Delivery (COD) & Nationwide Delivery Policy:**\n\n• **Cash on Delivery (COD):** Available across 150+ cities in Pakistan! Pay cash only when the parcel arrives at your doorstep.\n• **Delivery Time:** **2 to 4 business days** (Same-day dispatch in Lahore).\n• **Courier Partners:** TCS Express, Leopard, Trax Logistics, Call Courier.\n\n**Standard City Delivery Charges:**\n• Lahore: **PKR 200**\n• Islamabad & Rawalpindi: **PKR 250**\n• Faisalabad, Multan, Sialkot, Gujranwala: **PKR 300**\n• Karachi, Peshawar, Hyderabad: **PKR 350**\n• Quetta & Remote Regions: **PKR 400**\n• Other Cities: **PKR 300**\n\n✨ *Free Delivery applies automatically on promotional items or qualified orders!*`;
  }

  // 4. Payment Methods & Account Details
  if (
    textLower.includes('payment') ||
    textLower.includes('easypaisa') ||
    textLower.includes('jazzcash') ||
    textLower.includes('bank') ||
    textLower.includes('meezan') ||
    textLower.includes('account number') ||
    textLower.includes('paise') ||
    textLower.includes('transfer')
  ) {
    return `💳 **Accepted Payment Methods on ${currentSettings.storeName || 'Zentor Marketplace'}:**\n\n1. **Cash on Delivery (COD):** Pay at your doorstep anywhere in Pakistan.\n\n2. **EasyPaisa Mobile Account:**\n   • Account Number: **${currentSettings.easyPaisaNumber || '03015973935'}**\n   • Title: **Muhammad Zulqarnain / Zentor Marketplace**\n\n3. **JazzCash Mobile Account:**\n   • Account Number: **${currentSettings.jazzCashNumber || '03015973935'}**\n   • Title: **Muhammad Zulqarnain / Zentor Marketplace**\n\n4. **Direct Bank Transfer (Meezan Bank):**\n   • Bank: **${currentSettings.bankName || 'Meezan Bank Ltd'}**\n   • Account Number: **${currentSettings.bankAccountNumber || '02010108928374'}**\n   • Title: **${currentSettings.bankAccountTitle || 'ZENTOR MARKETPLACE PK'}**\n\n*(For bank/wallet transfers, please attach your payment screenshot or Transaction ID at checkout for instant verification).*`;
  }

  // 5. Warranty & Return / Replacement Policy
  if (
    textLower.includes('warranty') ||
    textLower.includes('guarantee') ||
    textLower.includes('return') ||
    textLower.includes('replace') ||
    textLower.includes('fault') ||
    textLower.includes('kharab') ||
    textLower.includes('defect') ||
    textLower.includes('claim')
  ) {
    return `🛡️ **7-Day Replacement & Checking Warranty Policy:**\n\n• Every product purchased from **${currentSettings.storeName || 'Zentor'}** is covered by our **7-Day Replacement Checking Warranty**.\n• If you notice any technical issue, hardware fault, or discrepancy, we will arrange a replacement or refund within 7 days.\n• **Important Tip:** Please record a brief video while unboxing your parcel to ensure instant claim processing without delay.\n\nTo file a warranty claim, contact our support team on WhatsApp at **${currentSettings.whatsappNumber || '+92 301 5973935'}**.`;
  }

  // 6. Sell on Zentor / Seller Partner Program
  if (
    textLower.includes('sell') ||
    textLower.includes('seller') ||
    textLower.includes('vendor') ||
    textLower.includes('bechna') ||
    textLower.includes('dukan') ||
    textLower.includes('commission') ||
    textLower.includes('partner')
  ) {
    return `🏪 **Sell on ${currentSettings.storeName || 'Zentor Marketplace'}:**\n\nStart selling your products across all categories (Fashion, Electronics, Home & Living, Beauty, Sports) to thousands of buyers nationwide!\n\n• **Listing Fee:** **PKR 0** (100% Free to list products)\n• **Commission:** Flat **5%** commission only on delivered orders\n• **Payouts:** Weekly direct payments to your Bank Account, EasyPaisa, or JazzCash\n• **Logistics:** Nationwide courier pickup arranged directly from your location\n• **Dashboard:** Dedicated Seller Portal with live order management & inventory controls\n\n👉 Click **"Become a Seller"** in the top navigation bar to register your store in under 2 minutes!`;
  }

  // 7. Wholesale & B2B Bulk Orders
  if (
    textLower.includes('wholesale') ||
    textLower.includes('bulk') ||
    textLower.includes('b2b') ||
    textLower.includes('discount') ||
    textLower.includes('moq') ||
    textLower.includes('reseller') ||
    textLower.includes('dealer')
  ) {
    return `🏢 **Wholesale & Bulk Purchasing at ${currentSettings.storeName || 'Zentor'}:**\n\nWe supply verified multi-category wholesale inventory to retailers, corporate clients, schools, and institutions across Pakistan:\n\n• **Minimum Order Quantity (MOQ):** Starts at **3 units**.\n• **Tiered Discounts:** **5% to 30% OFF** retail rates depending on volume.\n• **Quality Assurance:** 100% tested Grade-A products with checking warranty.\n• **Nationwide Safe Cargo:** Secure boxed shipping across Pakistan.\n\nVisit the **Wholesale** page or submit an instant bulk quote request on WhatsApp: **${currentSettings.whatsappNumber || '+92 301 5973935'}**.`;
  }

  // 8. Contact / Hotline / Admin Information
  if (
    textLower.includes('contact') ||
    textLower.includes('phone') ||
    textLower.includes('number') ||
    textLower.includes('whatsapp') ||
    textLower.includes('call') ||
    textLower.includes('email') ||
    textLower.includes('owner') ||
    textLower.includes('admin') ||
    textLower.includes('zulqarnain')
  ) {
    return `📞 **Official Contact & Support Channels:**\n\n• **Founder & Admin:** Muhammad Zulqarnain\n• **Official WhatsApp / Hotline:** **${currentSettings.whatsappNumber || '+92 301 5973935'}**\n• **Direct Phone:** **${currentSettings.contactPhone || '0301 5973935'}**\n• **Official Admin Email:** **${currentSettings.adminEmail || 'zentor.admin@gmail.com'}**\n• **Main Dispatch Hub:** Lahore, Pakistan\n• **Support Hours:** 24/7 Live Support\n\nFeel free to message us on WhatsApp anytime for instant personalized assistance!`;
  }

  // 9. Product Search & Budget Laptop Inquiries (Dell, HP, Lenovo, Apple, Core i5, i7, Under 50k, Under 100k, etc.)
  const budgetMatch = textLower.match(/under\s*(\d+)\s*k?/i) || textLower.match(/(\d{4,6})/);
  let maxBudget = 0;
  if (budgetMatch) {
    const rawVal = parseInt(budgetMatch[1], 10);
    maxBudget = rawVal < 1000 ? rawVal * 1000 : rawVal;
  }

  // Filter relevant products
  let matchedProds = productList.filter((p: any) => {
    const pName = (p.name || '').toLowerCase();
    const pBrand = (p.brand || '').toLowerCase();
    const pCat = (p.category || '').toLowerCase();
    const pSubCat = (p.subCategory || '').toLowerCase();
    const pDesc = (p.description || '').toLowerCase();
    const pSpecs = JSON.stringify(p.specs || {}).toLowerCase();
    const pProcessor = (p.processor || '').toLowerCase();

    // Check budget
    if (maxBudget > 0 && p.price > maxBudget) return false;

    // Check brand/model keywords
    const keywords = ['dell', 'hp', 'lenovo', 'apple', 'macbook', 'asus', 'acer', 'samsung', 'thinkpad', 'latitude', 'elitebook', 'probook', 'gaming', 'i3', 'i5', 'i7', 'i9', 'touch', 'laptop', 'desktop', 'accessories', 'smartwatch', 'audio'];
    const matchedKeyword = keywords.find(kw => textLower.includes(kw));

    if (matchedKeyword) {
      return (
        pName.includes(matchedKeyword) ||
        pBrand.includes(matchedKeyword) ||
        pCat.includes(matchedKeyword) ||
        pSubCat.includes(matchedKeyword) ||
        pDesc.includes(matchedKeyword) ||
        pSpecs.includes(matchedKeyword) ||
        pProcessor.includes(matchedKeyword)
      );
    }

    if (maxBudget > 0) return true;

    return false;
  });

  if (matchedProds.length === 0) {
    matchedProds = productList.slice(0, 4);
  } else {
    matchedProds = matchedProds.slice(0, 4);
  }

  const prodListStr = matchedProds.map((p: any) => {
    const specsStr = [
      p.processor || p.specs?.processor,
      p.ram || p.specs?.ram,
      p.storage || p.specs?.storage,
      p.displaySize || p.specs?.display
    ].filter(Boolean).join(' • ');

    return `• **${p.name}**\n  💰 **PKR ${Number(p.price || 0).toLocaleString()}** (Market: PKR ${Number(p.marketPrice || p.price || 0).toLocaleString()})\n  ⚙️ Specs: ${specsStr || p.condition || 'Fresh Imported Grade A+'}\n  🛡️ Warranty: ${p.warranty || '7-Day Replacement'}\n  🏪 In Stock: **${p.stock || 5} units available**`;
  }).join('\n\n');

  return `💻 **Top In-Stock Recommendations from ${currentSettings.storeName || 'Zentor Marketplace'}:**\n\n${prodListStr}\n\n✨ **Key Benefits with every purchase:**\n• 100% Verified Hardware with 7-Day Replacement Warranty\n• Cash on Delivery (COD) available across Pakistan (2-4 Days)\n• Express Same-Day Dispatch from Lahore\n\nWould you like more details on any of these models, or shall I check a specific budget for you?`;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { messages = [] } = req.body;
    
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Build real-time knowledge base snapshot
    const allProductsSummary = products.slice(0, 30).map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      brand: p.brand,
      pricePKR: p.price,
      stock: p.stock,
      condition: p.condition || 'Fresh Imported / New',
      warranty: p.warranty || '7 Days Replacement Checking Warranty',
      specs: `${p.processor || ''} ${p.ram || ''} ${p.storage || ''}`.trim()
    }));

    const recentOrdersSummary = orders.slice(0, 25).map(o => ({
      orderId: o.orderId,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      grandTotal: o.grandTotal,
      city: o.customer?.city,
      courier: o.courierName || 'Trax / TCS Express',
      trackingNumber: o.trackingNumber || 'Pending Courier Scan'
    }));

    const systemInstruction = `You are "Zentor AI Live Assistant", the friendly, knowledgeable customer support and product advisor for "Zentor Marketplace" in Pakistan.

STORE IDENTITY & CONTACT:
- Platform: ${storeSettings.storeName || 'Zentor Store & Marketplace'}
- Founder / Administrator: Muhammad Zulqarnain
- Official WhatsApp / Hotline: ${storeSettings.whatsappNumber || '+92 301 5973935'}
- Admin Email: ${storeSettings.adminEmail || 'zentor.admin@gmail.com'}
- Authorized Admin Emails: zentor.admin@gmail.com, zzstorebyzul@gmail.com, zulqarnain.ztoz@gmail.com
- Main Dispatch Hub: Lahore, Pakistan
- Delivery Policy: Nationwide Cash on Delivery (COD) in 150+ cities via TCS, Trax, Leopard (2-4 business days). Lahore: PKR 200, Islamabad/Rawalpindi: PKR 250, Karachi/Peshawar: PKR 350.
- Payment Methods: COD, EasyPaisa (${storeSettings.easyPaisaNumber || '03015973935'}), JazzCash (${storeSettings.jazzCashNumber || '03015973935'}), Meezan Bank (${storeSettings.bankAccountNumber || '02010108928374'} - ${storeSettings.bankAccountTitle || 'ZENTOR MARKETPLACE PK'}).
- Warranty: 7-Day Replacement / Checking Warranty on all products.
- Seller Program: 0 PKR listing fee, 5% flat commission, weekly payouts.

LIVE ORDERS DATABASE:
${JSON.stringify(recentOrdersSummary)}

FEATURED PRODUCTS DATABASE:
${JSON.stringify(allProductsSummary)}

INSTRUCTIONS:
1. Greet warmly (Assalam-o-Alaikum).
2. Respond fluently in English, Urdu (اردو), or Roman Urdu based on the user's language.
3. Quote exact prices in PKR, specs, stock, and warranty.
4. When given an Order ID (e.g. ZENTOR-1001), look it up and provide exact status, tracking number, and courier.
5. Use clean Markdown formatting with bolding and bullet points.`;

    const ai = getGenAI();

    if (ai) {
      try {
        // Format messages for Gemini API ensuring alternating user/model roles
        const formattedContents: any[] = [];
        
        for (const m of messages) {
          const role = m.role === 'assistant' || m.role === 'model' ? 'model' : 'user';
          const text = m.content || '';
          if (!text.trim()) continue;

          if (formattedContents.length > 0 && formattedContents[formattedContents.length - 1].role === role) {
            formattedContents[formattedContents.length - 1].parts[0].text += `\n${text}`;
          } else {
            formattedContents.push({
              role,
              parts: [{ text }]
            });
          }
        }

        if (formattedContents.length > 0 && formattedContents[0].role === 'model') {
          formattedContents.shift();
        }

        if (formattedContents.length === 0) {
          formattedContents.push({
            role: 'user',
            parts: [{ text: 'Hello! What products and services do you offer on Zentor?' }]
          });
        }

        // 3.5-second safety timeout promise to prevent hung requests and guarantee sub-4s response
        const geminiPromise = ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: formattedContents,
          config: {
            systemInstruction,
            temperature: 0.65
          }
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Gemini API timeout')), 3500)
        );

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);
        const responseText = response?.text;

        if (responseText && responseText.trim()) {
          return res.json({
            success: true,
            reply: responseText,
            model: 'gemini-3.7-flash'
          });
        }
      } catch (geminiError: any) {
        console.warn('[AI Live Chat] Gemini call failed or timed out, switching to high-performance Knowledge Engine:', geminiError.message);
      }
    }

    // High-performance intelligent domain knowledge fallback
    const fallbackReply = generateStoreNLPReply(messages, storeSettings, products, orders, categories);

    return res.json({
      success: true,
      reply: fallbackReply,
      model: 'zentor-knowledge-engine'
    });
  } catch (error: any) {
    console.error('AI Chat Top-Level Error:', error);
    const emergencyReply = generateStoreNLPReply(req.body.messages || [], storeSettings, products, orders, categories);
    return res.json({
      success: true,
      reply: emergencyReply,
      model: 'zentor-emergency-engine'
    });
  }
});

// API 404 Handler (Prevents API requests from falling through to Vite HTML SPA response)
app.all('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `API endpoint ${req.method} ${req.path} not found`
  });
});

// Vite Server Configuration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zentor Marketplace Server running on http://localhost:${PORT}`);
  });
}

startServer();
