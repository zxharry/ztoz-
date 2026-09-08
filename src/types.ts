export interface ProductSpec {
  key: string;
  value: string;
}

export type UserRole = 'customer' | 'seller' | 'admin';

export interface User {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  registrationNumber?: string;
  status?: 'pending' | 'active' | 'unverified' | 'suspended';
  isEmailVerified: boolean;
  mustChangePassword?: boolean;
  hasTemporaryPassword?: boolean;
  storeId?: string;
  stores?: string[]; // Array of store IDs owned by user
  sellerStatus?: 'none' | 'pending' | 'approved' | 'rejected' | 'suspended';
  createdAt: string;
  updatedAt?: string;
}

export type StoreStatus = 
  | 'pending' 
  | 'approved' 
  | 'active' 
  | 'rejected' 
  | 'suspended' 
  | 'temp_restricted' 
  | 'perm_restricted' 
  | 'deactivated' 
  | 'scheduled_restriction' 
  | 'deleted';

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

export interface SellerStore {
  id: string;
  sellerId: string; // User ID of the owner
  ownerId?: string;
  sellerName?: string;
  sellerEmail?: string;
  storeName: string;
  slug: string;
  storeSlug?: string;
  tagline?: string;
  description: string;
  logoUrl?: string;
  storeLogo?: string;
  bannerUrl?: string;
  storeBanner?: string;
  photos?: string[]; // Store Showroom & Facility Photos Gallery
  coverPhoto?: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  country?: string;
  departments: string[]; // e.g. ["Laptops", "Smartphones", "Accessories", "Gaming"]
  returnPolicy?: string;
  shippingPolicy?: string;
  businessRegistration?: string;
  taxId?: string;
  status: StoreStatus;
  restriction?: StoreRestrictionInfo;
  commissionRate: number; // e.g. 5% or 10%
  rating: number;
  reviewCount: number;
  totalSales: number;
  totalEarnings: number;
  payoutsPending: number;
  walletBalance?: number;
  bankTitle?: string;
  bankAccountNumber?: string;
  bankName?: string;
  easyPaisaNumber?: string;
  jazzCashNumber?: string;
  isVerified: boolean;
  isOfficialStore?: boolean;
  isActive?: boolean;
  productCount?: number;
  activeProductCount?: number;
  createdAt: string;
  updatedAt?: string;
  auditLogs?: StoreAuditLog[];
}

export interface SellerApplication {
  id?: string;
  userId?: string;
  sellerId?: string;
  fullName?: string;
  storeName: string;
  tagline?: string;
  description: string;
  logoUrl?: string;
  bannerUrl?: string;
  photos?: string[];
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  country?: string;
  departments: string[];
  productCategoryDescription?: string;
  returnPolicy?: string;
  shippingPolicy?: string;
  businessRegistration?: string;
  taxId?: string;
  bankTitle?: string;
  bankAccountNumber?: string;
  bankName?: string;
  easyPaisaNumber?: string;
  jazzCashNumber?: string;
  acceptedTerms?: boolean;
  status?: 'pending' | 'approved' | 'rejected' | 'suspended';
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SellerPayout {
  id: string;
  storeId: string;
  sellerId: string;
  storeName: string;
  amount: number;
  status: 'pending' | 'paid' | 'rejected';
  payoutMethod: 'bank_transfer' | 'easypaisa' | 'jazzcash';
  accountDetails: string;
  reference?: string;
  requestedAt: string;
  processedAt?: string;
  notes?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: string; // e.g. Laptops, Smartphones, Smartwatches, Audio, Gaming, PC Components, Gadgets
  subCategory?: string;
  generation?: string;
  processor?: string;
  processorGen?: string;
  ram?: string;
  ramType?: string;
  storage?: string;
  storageType?: string;
  displaySize?: string;
  resolution?: string;
  graphics?: string;
  os?: string;
  keyboard?: string;
  batteryHealth?: string;
  batteryBackup?: string;
  condition: 'Brand New' | 'Fresh Imported' | 'Box Packed' | 'Open Box' | 'Refurbished' | string;
  warranty: string;
  sku: string;
  stock: number;
  price: number; // in PKR
  marketPrice: number; // in PKR
  isFeatured: boolean;
  isWholesaleAvailable: boolean;
  wholesaleMinQty?: number;
  wholesalePrice?: number;
  description: string;
  includes: string[];
  ports?: string;
  weight?: string;
  color: string;
  images: string[];
  customSpecs?: ProductSpec[];
  rating?: number;
  reviewCount?: number;
  badge?: 'Hot' | 'Sale' | 'New' | 'Best Seller' | 'Top Rated' | string;
  flashSale?: boolean;
  isDealOfTheDay?: boolean;
  
  // Tech Grading & Hardware Health
  hardwareGrading?: HardwareGrading;

  // Tiered Volume Pricing Matrix
  volumeTiers?: VolumePricingTier[];

  // Customizable Upgrades (RAM, Storage, Warranty)
  upgradeOptions?: UpgradeOptions;

  // Multi-Vendor Fields
  sellerId?: string;
  storeId?: string;
  storeName?: string;
  storeSlug?: string;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  createdAt?: string;
  updatedAt?: string;

  // General & Category Variant Fields
  sizes?: string[];
  colors?: string[];
  selectedSize?: string;
  selectedColor?: string;
  selectedVariant?: string;
  material?: string;
  origin?: string;
  expiryDate?: string;
  shelfLife?: string;
  dimensions?: string;
  fitType?: string;
  ptaStatus?: string;
  volumeOrPack?: string;

  // Universal Product Listing Fields
  shortDescription?: string;
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  lowStockThreshold?: number;
  availability?: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Pre-Order' | 'Coming Soon';
  warrantyType?: 'No Warranty' | 'Seller Warranty' | 'Brand Warranty' | 'International Warranty';
  warrantyPeriod?: string;
  returnPolicy?: 'No Returns' | '7 Days' | '14 Days' | '30 Days' | 'Custom';
  returnConditions?: string;
  shippingWeight?: string;
  packageDimensions?: ProductPackageDimensions;
  shippingMethod?: 'Seller Delivery' | 'Marketplace Delivery' | 'Courier' | 'Pickup';
  deliveryAvailability?: string;
  freeShipping?: boolean;
  searchKeywords?: string[];
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  slug?: string;
  visibility?: 'Published' | 'Draft' | 'Hidden';
  allowReviews?: boolean;
  allowQuestions?: boolean;
  attributes?: Record<string, any>;
  customAttributes?: CustomAttribute[];
  variations?: ProductVariation[];
  media?: ProductMedia;
}

export interface ProductVariation {
  id: string;
  name: string;
  type?: string;
  options?: Record<string, string>;
  price?: number;
  stock?: number;
  sku?: string;
  image?: string;
}

export interface CustomAttribute {
  id: string;
  name: string;
  value: string;
}

export interface ProductPackageDimensions {
  length: number;
  width: number;
  height: number;
  unit?: 'cm' | 'inch';
}

export interface ProductMedia {
  videoUrl?: string;
  image360Url?: string;
  additionalMedia?: string[];
}

export interface HardwareGrading {
  grade: 'Grade A+ (Mint 9.9/10)' | 'Grade A (Excellent 9.5/10)' | 'Grade B (Good 8.5/10)' | 'Open Box' | 'Brand New';
  batteryHealthPercent?: number;
  cycleCount?: number;
  qcPassed?: boolean;
  screenCondition?: string;
  bodyCondition?: string;
  thermalPerformance?: string;
}

export interface VolumePricingTier {
  minQty: number;
  discountPercent: number;
  unitPrice: number;
}

export interface UpgradeOptionItem {
  id: string;
  label: string;
  additionalPrice: number; // in PKR
}

export interface UpgradeOptions {
  ramUpgrades?: UpgradeOptionItem[];
  storageUpgrades?: UpgradeOptionItem[];
  warrantyUpgrades?: UpgradeOptionItem[];
}

export interface SelectedUpgrades {
  ram?: UpgradeOptionItem;
  storage?: UpgradeOptionItem;
  warranty?: UpgradeOptionItem;
  variant?: { id: string; label: string; additionalPrice: number };
  size?: string;
  color?: string;
  pack?: { id: string; label: string; additionalPrice: number };
  fit?: string;
  pta?: { id: string; label: string; additionalPrice: number };
}

// Backward compatibility alias for existing laptop references
export type Laptop = Product;

export interface CartItem {
  laptop: Product;
  product?: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  selectedVariant?: string;
  selectedUpgrades?: SelectedUpgrades;
  appliedUnitPrice?: number;
}

export interface CustomerInfo {
  fullName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
}

export type PaymentMethod = 'cod' | 'easypaisa' | 'jazzcash' | 'bank_transfer';

export interface TrackingLog {
  status: string;
  time: string;
  note: string;
}

export interface OrderItem {
  laptopId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  specs?: string;
  category?: string;
  sellerId?: string;
  storeId?: string;
  storeName?: string;
  fulfillmentStatus?: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  trackingNumber?: string;
  courierName?: string;
}

export type EmailEventType = 
  | 'ORDER_CREATED' 
  | 'ORDER_CONFIRMED' 
  | 'ORDER_DISPATCHED' 
  | 'ORDER_STATUS_UPDATE' 
  | 'STORE_OWNER_ALERT' 
  | 'LOW_STOCK_ALERT' 
  | 'GENERAL';

export interface EmailEventRecord {
  id: string;
  idempotencyKey: string;
  eventType: EmailEventType;
  recipient: string;
  subject: string;
  sentAt: string;
  status: 'Sent' | 'Delivered' | 'Delivered (SMTP)' | 'Logged' | 'Failed';
  error?: string;
  retryCount?: number;
  metadata?: Record<string, any>;
}

export interface OrderConfirmationDetails {
  token: string;
  tokenExpiresAt: string;
  isConfirmed: boolean;
  confirmedAt?: string;
  confirmedByIp?: string;
  customerNotes?: string;
  confirmationMethod?: 'email_button' | 'admin_manual' | 'sms_whatsapp';
}

export interface Order {
  orderId: string;
  customerId?: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending' | 'Awaiting Proof' | 'Verified' | 'Paid';
  paymentProof?: string;
  orderStatus: 'Received' | 'Confirmed' | 'Processing' | 'Dispatched' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  dispatchedAt?: string;
  createdAt: string;
  trackingLogs: TrackingLog[];
  storeIds?: string[]; // IDs of stores involved in this order
  confirmation?: OrderConfirmationDetails;
  emailEvents?: EmailEventRecord[];
}


export interface FilterState {
  searchQuery: string;
  brand: string;
  category: string;
  subCategory?: string;
  processorGen: string;
  ram: string;
  storage: string;
  displaySize: string;
  condition: string;
  minBatteryHealth: number;
  minPrice: number;
  maxPrice: number;
  sortBy: 'featured' | 'price-low' | 'price-high' | 'latest' | 'popular' | 'rating';
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
  itemCount: number;
  filterKey?: keyof FilterState;
  filterValue?: string;
  image?: string;
  imageUrl?: string;
  description?: string;
  featured?: boolean;
  bannerColor?: string;
  subcategories?: string[];
  order?: number;
}

export interface MarketplaceBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  ctaText?: string;
  buttonText?: string;
  linkCategory?: string;
  linkUrl?: string;
  imageUrl: string;
  bgColor?: string;
  textColor?: string;
  isActive?: boolean;
  active?: boolean;
  tags?: string[];
  accentColor?: string;
  categoryKey?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  userCity: string;
  rating: number; // 1-5
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface DailySalesReport {
  id: string;
  date: string;
  totalRevenue?: number;
  todaySales?: number;
  totalOrders?: number;
  ordersCount?: number;
  totalProducts?: number;
  totalStockUnits?: number;
  totalInventoryValue?: number;
  itemsSoldCount?: number;
  pendingOrdersCount?: number;
  completedOrdersCount?: number;
  lowStockItemsCount?: number;
  lowStockProducts?: any[];
  topSellingProducts?: { name: string; quantity: number; revenue: number }[];
  recipientEmail: string;
  status?: 'Sent' | 'Scheduled' | 'Failed';
  sentAt?: string;
  summaryHtml?: string;
}

export interface StoreSettings {
  storeName: string;
  tagline?: string;
  logoUrl?: string;
  contactPhone: string;
  whatsappNumber: string;
  adminEmail: string;
  defaultShippingFee: number;
  announcementText: string;
  easyPaisaNumber: string;
  jazzCashNumber: string;
  bankAccountNumber?: string;
  bankAccountTitle?: string;
  bankName?: string;
  cityShippingRates: Record<string, number>;
  flashSaleActive?: boolean;
  flashSaleTitle?: string;
  flashSaleEndTime?: string; // ISO date string
  enableDailyEmailReports?: boolean;
  dailyReportTime?: string; // e.g. "23:00"
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  smtpSecure?: boolean;
  smtpFrom?: string;
}

export interface EmailLog {
  id: string;
  to?: string;
  recipient?: string;
  subject: string;
  body: string;
  type: string;
  sentAt?: string;
  timestamp?: string;
  status?: string;
}

export interface TelemetryEvent {
  id: string;
  type: 'page_view' | 'product_click' | 'category_click' | 'cart_action' | 'checkout_start' | 'whatsapp_click' | 'search_query';
  data?: any;
  userCity?: string;
  device?: string;
  timestamp: string;
}

export interface SiteAnalyticsSummary {
  totalVisits: number;
  totalPageViews: number;
  totalProductClicks: number;
  totalCategoryClicks: number;
  totalWhatsAppClicks: number;
  totalCartAdds: number;
  totalCheckouts: number;
  conversionRate: number;
  topClickedProducts: { id: string; name: string; clicks: number; price: number; category: string }[];
  topCategories: { name: string; clicks: number }[];
  cityTraffic: { city: string; visits: number }[];
  deviceTraffic: { device: string; count: number }[];
  recentEvents: TelemetryEvent[];
  lastDigestSentAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedProducts?: string[];
  latency?: string;
}

export interface RFQRequest {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  storeId?: string;
  storeName?: string;
  sellerId?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerCompany?: string;
  quantity: number;
  targetPricePerUnit: number; // PKR
  totalOfferedAmount: number;
  expectedDate?: string;
  notes?: string;
  status: 'pending' | 'accepted' | 'countered' | 'rejected' | 'ordered';
  counterPricePerUnit?: number;
  counterNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WarrantyClaim {
  id: string;
  orderId?: string;
  productId?: string;
  productName: string;
  serialNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  issueCategory: 'Screen / Display' | 'Battery / Charging' | 'Motherboard / Boot' | 'Keyboard / Trackpad' | 'Heating / Fan' | 'Other Fault';
  description: string;
  evidencePhotos?: string[];
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'replacement_shipped' | 'completed';
  resolutionNotes?: string;
  sellerId?: string;
  storeId?: string;
  storeName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TradeInEstimate {
  brand: string;
  processor: string;
  ram: string;
  storage: string;
  condition: 'Like New (Mint)' | 'Minor Scratches' | 'Moderate Wear' | 'Faulty Battery' | 'Screen Flaw';
  estimatedValueMin: number;
  estimatedValueMax: number;
}

