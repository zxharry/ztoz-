import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Product, Order, SellerStore, SellerApplication, SellerPayout, CategoryItem } from '../types';
import {
  Store,
  Package,
  ShoppingCart,
  TrendingUp,
  Sliders,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Upload,
  Eye,
  Loader2,
  X,
  Search,
  Filter,
  DollarSign,
  ChevronRight,
  ShieldCheck,
  Building,
  Phone,
  Mail,
  MapPin,
  FileSpreadsheet,
  RefreshCw,
  Image as ImageIcon,
  Camera,
  Check,
  ChevronDown,
  Layers,
  Sparkles,
  Star,
  Copy,
  Barcode,
  FileText,
  Wrench,
  Bot,
  Zap,
  MessageSquare
} from 'lucide-react';
import { exportOrdersToExcel } from '../utils/excelExport';
import { BulkProductUploadModal } from '../components/BulkProductUploadModal';
import { BarcodeLabelModal } from '../components/BarcodeLabelModal';
import { exportProductsToExcel } from '../utils/productBulkImport';
import { UniversalProductListingForm } from '../components/UniversalProductListingForm';

interface SellerDashboardPageProps {
  categories: CategoryItem[];
  setActiveTab: (tab: string) => void;
  setSelectedStoreSlug: (slug: string) => void;
  onSelectProduct: (product: Product) => void;
}

// Preset Store Logos for Instant One-Click Branding
const PRESET_LOGOS = [
  { name: 'Apex Tech', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=300&q=80' },
  { name: 'Silicon Valley', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=300&q=80' },
  { name: 'Alpha Laptops', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80' },
  { name: 'Elite Hardware', url: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=300&q=80' },
  { name: 'Cyber Pro', url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=300&q=80' },
  { name: 'Prime Gadgets', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80' },
  { name: 'Neo Digital', url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80' },
  { name: 'Speed Dynamics', url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=300&q=80' },
];

// Preset Store Banners for Beautiful Storefronts
const PRESET_BANNERS = [
  { name: 'Dark Cyber Neon', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Clean Minimalist Studio', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80' },
  { name: 'High-Tech Showroom', url: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Modern Tech Desk', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Dark Titanium Texture', url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Amber Electronics Wave', url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1600&q=80' }
];

// Preset Showroom Gallery Photos
const PRESET_SHOWROOM_PHOTOS = [
  { caption: 'Main Showroom Counter & Display', url: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80' },
  { caption: 'Tested & Certified Inventory Stock', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80' },
  { caption: 'Technical Diagnostics & QC Bench', url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80' },
  { caption: 'Safe Packaging & Nationwide Dispatch Desk', url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80' }
];

export const SellerDashboardPage: React.FC<SellerDashboardPageProps> = ({
  categories,
  setActiveTab,
  setSelectedStoreSlug,
  onSelectProduct
}) => {
  const { 
    user, 
    token, 
    sellerStore, 
    sellerStores, 
    activeStoreId, 
    setActiveStoreId, 
    updateSellerStore, 
    openNewStore, 
    fetchSellerStores, 
    refreshAuth 
  } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'products' | 'orders' | 'profile' | 'payouts' | 'rfqs' | 'warranty'>('overview');
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [storeOrders, setStoreOrders] = useState<Order[]>([]);
  const [payouts, setPayouts] = useState<SellerPayout[]>([]);
  const [sellerApp, setSellerApp] = useState<SellerApplication | null>(null);
  const [hasApplication, setHasApplication] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // B2B & Operations Features
  const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);
  const [aiGeneratingSpecs, setAiGeneratingSpecs] = useState(false);
  const [sellerRfqs, setSellerRfqs] = useState<any[]>([]);
  const [loadingSellerRfqs, setLoadingSellerRfqs] = useState(false);
  const [counterModalRfq, setCounterModalRfq] = useState<any | null>(null);
  const [counterPriceInput, setCounterPriceInput] = useState<number>(0);
  const [counterNotesInput, setCounterNotesInput] = useState('');
  const [sellerClaims, setSellerClaims] = useState<any[]>([]);
  const [loadingSellerClaims, setLoadingSellerClaims] = useState(false);
  const [claimResolutionModal, setClaimResolutionModal] = useState<any | null>(null);
  const [claimResolutionStatus, setClaimResolutionStatus] = useState('approved');
  const [claimResolutionNotes, setClaimResolutionNotes] = useState('');

  // Store Switching & Multi-Store Modal
  const [storeDropdownOpen, setStoreDropdownOpen] = useState(false);
  const [openStoreModalOpen, setOpenStoreModalOpen] = useState(false);
  const [newStoreForm, setNewStoreForm] = useState({
    storeName: '',
    tagline: '',
    description: '',
    city: 'Karachi',
    address: '',
    phone: '',
    whatsapp: '',
    departments: ['Laptops', 'Electronics'],
    logoUrl: PRESET_LOGOS[0].url,
    bannerUrl: PRESET_BANNERS[0].url,
    returnPolicy: '7 Days Replacement & Checking Warranty',
    shippingPolicy: 'Nationwide Delivery within 24-48 Hours with Tracking'
  });

  // Search & Filter
  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Product Modal States
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [bulkUploadModalOpen, setBulkUploadModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productFormData, setProductFormData] = useState<Partial<Product>>({
    name: '',
    brand: '',
    model: '',
    category: 'Laptops',
    condition: 'Brand New',
    price: 50000,
    marketPrice: 60000,
    stock: 5,
    sku: '',
    warranty: '7 Days Replacement',
    description: '',
    includes: ['Original Charger', 'Warranty Card'],
    images: [],
    color: 'Space Gray'
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Payout Modal
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(5000);
  const [payoutMethod, setPayoutMethod] = useState<'bank_transfer' | 'easypaisa' | 'jazzcash'>('bank_transfer');
  const [payoutAccountDetails, setPayoutAccountDetails] = useState('');

  // Fulfillment Modal
  const [fulfillmentModalOrder, setFulfillmentModalOrder] = useState<{ order: Order; itemIndex: number } | null>(null);
  const [courierName, setCourierName] = useState('Trax Courier');
  const [trackingNumber, setTrackingNumber] = useState('');

  // Delete Confirm Modal
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState<Product | null>(null);

  // Store Profile Form
  const [profileForm, setProfileForm] = useState<Partial<SellerStore>>({});
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  const showToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorToast(msg);
      setTimeout(() => setErrorToast(null), 4000);
    } else {
      setSuccessToast(msg);
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  // Helper for safe JSON fetching
  const safeFetchJson = async (url: string, options?: RequestInit) => {
    try {
      const res = await fetch(url, options);
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        return { success: false, message: 'Invalid response format from server.' };
      }
    } catch (netErr: any) {
      return { success: false, message: netErr.message || 'Network error' };
    }
  };

  // Determine current active store
  const effectiveStoreId = activeStoreId || sellerStore?.id;
  const currentStore: Partial<SellerStore> = (sellerStores.length > 0
    ? sellerStores.find(s => s.id === effectiveStoreId) || sellerStores[0]
    : sellerStore) || {
    storeName: 'My Store',
    slug: 'my-store',
    rating: 5.0,
    reviewCount: 0,
    totalSales: 0,
    totalEarnings: 0,
    payoutsPending: 0,
    status: 'approved',
    logoUrl: PRESET_LOGOS[0].url,
    bannerUrl: PRESET_BANNERS[0].url,
    photos: []
  };

  // Fetch Seller's Data for the currently selected store
  const loadSellerData = async (targetStoreId?: string) => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const storeIdToUse = targetStoreId || effectiveStoreId;
    const reqHeaders: Record<string, string> = {
      'Authorization': `Bearer ${token}`
    };
    if (storeIdToUse) {
      reqHeaders['x-store-id'] = storeIdToUse;
    }

    try {
      // 1. Fetch all owned stores for multi-store switcher
      await fetchSellerStores();

      // 2. Fetch Application Info
      const appData = await safeFetchJson('/api/sellers/my-application', {
        headers: reqHeaders
      });
      if (appData.success) {
        setHasApplication(appData.hasApplication);
        setSellerApp(appData.application);
        if (appData.store) {
          setProfileForm(appData.store);
        }
      }

      // 3. Fetch Store Profile
      const storeData = await safeFetchJson('/api/seller/my-store', {
        headers: reqHeaders
      });
      if (storeData.success && storeData.store) {
        setProfileForm(storeData.store);
      }

      // 4. Fetch Seller Products
      const prodData = await safeFetchJson('/api/seller/products', {
        headers: reqHeaders
      });
      if (prodData.success && Array.isArray(prodData.products)) {
        setStoreProducts(prodData.products);
      }

      // 5. Fetch Store Orders
      const orderData = await safeFetchJson('/api/seller/orders', {
        headers: reqHeaders
      });
      if (orderData.success && Array.isArray(orderData.orders)) {
        setStoreOrders(orderData.orders);
      }

      // 6. Fetch Payouts
      const payoutData = await safeFetchJson('/api/seller/payouts', {
        headers: reqHeaders
      });
      if (payoutData.success && Array.isArray(payoutData.payouts)) {
        setPayouts(payoutData.payouts);
      }

      // 7. Fetch Seller RFQs
      const rfqData = await safeFetchJson('/api/rfq/seller/requests', {
        headers: reqHeaders
      });
      if (rfqData.success && Array.isArray(rfqData.rfqs)) {
        setSellerRfqs(rfqData.rfqs);
      }

      // 8. Fetch Seller Warranty Claims
      const claimData = await safeFetchJson('/api/warranty/seller/claims', {
        headers: reqHeaders
      });
      if (claimData.success && Array.isArray(claimData.claims)) {
        setSellerClaims(claimData.claims);
      }
    } catch (err) {
      console.error('Error fetching seller portal data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellerData();
  }, [token, activeStoreId]);

  // Operations: AI Specs Auto-Fill
  const handleAIAutoFill = async () => {
    if (!productFormData.name?.trim()) {
      showToast('Please type a model name or title first (e.g. ThinkPad T14 Gen 2)', true);
      return;
    }
    setAiGeneratingSpecs(true);
    try {
      const res = await fetch('/api/seller/ai/autofill-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: productFormData.name, category: productFormData.category })
      });
      const data = await res.json();
      if (data.success && data.specs) {
        setProductFormData(prev => ({
          ...prev,
          name: data.specs.name || prev.name,
          brand: data.specs.brand || prev.brand,
          category: data.specs.category || prev.category,
          description: data.specs.description || prev.description,
          price: data.specs.estimatedPricePKR || prev.price,
          marketPrice: data.specs.estimatedMarketPricePKR || prev.marketPrice,
          warranty: data.specs.warranty || prev.warranty || '7 Days Replacement Warranty',
          condition: data.specs.condition || prev.condition || 'Pre-Owned Grade A'
        }));
        showToast('Specs auto-filled via Hardware Database & AI!');
      } else {
        showToast(data.message || 'Could not auto-fill specs', true);
      }
    } catch {
      showToast('Network error running AI spec generator', true);
    } finally {
      setAiGeneratingSpecs(false);
    }
  };

  // Operations: Quick Restock
  const handleQuickRestock = async (productId: string, additionalStock: number) => {
    try {
      const res = await fetch(`/api/seller/products/${productId}/restock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ additionalStock })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Stock updated! New inventory: ${data.newStock} units`);
        setStoreProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: data.newStock } : p));
      } else {
        showToast(data.message || 'Failed to update stock', true);
      }
    } catch {
      showToast('Network error updating stock', true);
    }
  };

  // Operations: Respond to RFQ
  const handleRespondRfq = async (rfqId: string, status: 'accepted' | 'rejected' | 'countered', counterPrice?: number, counterNotes?: string) => {
    try {
      const res = await fetch(`/api/rfq/${rfqId}/respond`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, counterPricePerUnit: counterPrice, counterNotes })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'RFQ updated successfully');
        setSellerRfqs(prev => prev.map(r => r.id === rfqId ? { ...r, status, counterPricePerUnit: counterPrice, counterNotes } : r));
        setCounterModalRfq(null);
      } else {
        showToast(data.message || 'Failed to update RFQ', true);
      }
    } catch {
      showToast('Network error updating RFQ', true);
    }
  };

  // Operations: Update Warranty Claim Status
  const handleUpdateClaimStatus = async (claimId: string, status: string, resolutionNotes?: string) => {
    try {
      const res = await fetch(`/api/warranty/${claimId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, resolutionNotes })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Warranty claim status updated');
        setSellerClaims(prev => prev.map(c => c.id === claimId ? { ...c, status, resolutionNotes } : c));
        setClaimResolutionModal(null);
      } else {
        showToast(data.message || 'Failed to update claim', true);
      }
    } catch {
      showToast('Network error updating claim', true);
    }
  };

  // Handle Switch Store
  const handleSelectStore = (storeId: string) => {
    setActiveStoreId(storeId);
    setStoreDropdownOpen(false);
    loadSellerData(storeId);
    showToast(`Switched to store`);
  };

  // Handle Open New Additional Store
  const handleCreateNewStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreForm.storeName.trim()) {
      showToast('Please enter a Store Name', true);
      return;
    }
    setActionLoading(true);
    try {
      const res = await openNewStore(newStoreForm);
      if (res.success && res.store) {
        showToast(`🎉 New Store "${res.store.storeName}" opened successfully!`);
        setOpenStoreModalOpen(false);
        setNewStoreForm({
          storeName: '',
          tagline: '',
          description: '',
          city: 'Karachi',
          address: '',
          phone: '',
          whatsapp: '',
          departments: ['Laptops', 'Electronics'],
          logoUrl: PRESET_LOGOS[0].url,
          bannerUrl: PRESET_BANNERS[0].url,
          returnPolicy: '7 Days Replacement & Checking Warranty',
          shippingPolicy: 'Nationwide Delivery within 24-48 Hours with Tracking'
        });
        loadSellerData(res.store.id);
      } else {
        showToast(res.message || 'Failed to open new store', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Error creating store', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Product Save (Create / Update)
  const handleSaveProduct = async (formDataOrEvent?: any) => {
    if (formDataOrEvent && typeof formDataOrEvent.preventDefault === 'function') {
      formDataOrEvent.preventDefault();
    }
    if (!token) return;
    setActionLoading(true);

    try {
      const isEvent = formDataOrEvent && typeof formDataOrEvent.preventDefault === 'function';
      const actualData = isEvent || !formDataOrEvent ? productFormData : formDataOrEvent;

      const url = editingProduct 
        ? `/api/seller/products/${editingProduct.id}`
        : '/api/seller/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const payload = {
        ...actualData,
        storeId: effectiveStoreId || currentStore.id
      };

      const result = await safeFetchJson(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-store-id': effectiveStoreId || currentStore.id || ''
        },
        body: JSON.stringify(payload)
      });

      if (result.success) {
        showToast(editingProduct ? 'Product updated in your store' : 'New product published to marketplace');
        setProductModalOpen(false);
        setEditingProduct(null);
        loadSellerData();
      } else {
        showToast(result.message || 'Failed to save product', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Save error', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Product Delete
  const handleDeleteProduct = async () => {
    if (!deleteConfirmProduct || !token) return;
    setActionLoading(true);

    try {
      const result = await safeFetchJson(`/api/seller/products/${deleteConfirmProduct.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-store-id': effectiveStoreId || currentStore.id || ''
        }
      });

      if (result.success) {
        showToast('Product removed from catalog');
        setDeleteConfirmProduct(null);
        loadSellerData();
      } else {
        showToast(result.message || 'Failed to delete product', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Delete error', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Fulfillment Update
  const handleUpdateFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fulfillmentModalOrder || !token) return;
    setActionLoading(true);

    const { order, itemIndex } = fulfillmentModalOrder;
    const item = order.items[itemIndex];

    try {
      const result = await safeFetchJson(`/api/seller/orders/${order.orderId}/items/${item.laptopId || (item as any).id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-store-id': effectiveStoreId || currentStore.id || ''
        },
        body: JSON.stringify({
          fulfillmentStatus: 'Shipped',
          courierName,
          trackingNumber
        })
      });

      if (result.success) {
        showToast(`Order item marked as Shipped via ${courierName}`);
        setFulfillmentModalOrder(null);
        loadSellerData();
      } else {
        showToast(result.message || 'Failed to update fulfillment', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Fulfillment error', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Request Payout
  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionLoading(true);

    try {
      const result = await safeFetchJson('/api/seller/payouts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-store-id': effectiveStoreId || currentStore.id || ''
        },
        body: JSON.stringify({
          amount: payoutAmount,
          payoutMethod,
          accountDetails: payoutAccountDetails || `${profileForm.bankName} - ${profileForm.bankTitle} (${profileForm.bankAccountNumber})`
        })
      });

      if (result.success) {
        showToast('Payout request submitted to marketplace finance');
        setPayoutModalOpen(false);
        loadSellerData();
      } else {
        showToast(result.message || 'Payout request failed', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Payout request error', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Store Profile & Branding Update
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const targetId = effectiveStoreId || currentStore.id;
      const res = await updateSellerStore(profileForm, targetId);
      if (res.success) {
        showToast('🎉 Store branding, logo, banner & policies updated!');
        refreshAuth();
        fetchSellerStores();
      } else {
        showToast(res.message || 'Update failed', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Profile save error', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Custom File Upload for Logo / Banner / Photos
  const handleFileUpload = (file: File, type: 'logo' | 'banner' | 'photo' | 'product') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (type === 'logo') {
        setProfileForm(prev => ({ ...prev, logoUrl: dataUrl }));
        showToast('Logo updated. Click "Save Branding" to apply.');
      } else if (type === 'banner') {
        setProfileForm(prev => ({ ...prev, bannerUrl: dataUrl }));
        showToast('Banner updated. Click "Save Branding" to apply.');
      } else if (type === 'photo') {
        const currentPhotos = Array.isArray(profileForm.photos) ? [...profileForm.photos] : [];
        setProfileForm(prev => ({
          ...prev,
          photos: [...currentPhotos, { url: dataUrl, caption: newPhotoCaption || 'Store Showroom Photo' }]
        }));
        setNewPhotoCaption('');
        showToast('Photo added to gallery. Click "Save Branding" to apply.');
      } else if (type === 'product') {
        setProductFormData(prev => ({
          ...prev,
          images: [...(prev.images || []), dataUrl]
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Filtered store products
  const filteredProducts = storeProducts.filter(p => {
    return p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
           (p.brand && p.brand.toLowerCase().includes(productSearch.toLowerCase())) ||
           (p.sku && p.sku.toLowerCase().includes(productSearch.toLowerCase()));
  });

  // Filtered orders
  const filteredOrders = storeOrders.filter(o => {
    if (orderStatusFilter === 'all') return true;
    return o.status?.toLowerCase() === orderStatusFilter.toLowerCase();
  });

  // Compute Overview Metrics
  const totalRevenue = currentStore.totalSales || 0;
  const pendingOrdersCount = storeOrders.filter(o => o.status === 'Processing' || o.status === 'Paid').length;
  const lowStockCount = storeProducts.filter(p => (p.stock || 0) < 3).length;

  const isAdmin = user?.role === 'admin';
  const isApproved = isAdmin || currentStore.status === 'approved' || user?.sellerStatus === 'approved';
  const isPending = !isAdmin && (sellerApp?.status === 'pending' || user?.sellerStatus === 'pending');
  const isRejected = !isAdmin && sellerApp?.status === 'rejected';

  if (loading && !currentStore.storeName) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <span className="text-xs text-slate-500 font-bold">Loading your merchant dashboard...</span>
      </div>
    );
  }

  // Pending State
  if (isPending) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-500/30 p-8 shadow-sm space-y-6 text-center">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
            <ShieldCheck className="w-8 h-8 text-amber-500" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20 inline-block">
              Application Under Review
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Seller Application Status
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Your registration application for <strong className="text-slate-900 dark:text-white">{sellerApp?.storeName || 'your store'}</strong> has been submitted and is currently being reviewed by the Zentor Marketplace team.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => loadSellerData()}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Review Status</span>
            </button>
            <button
              onClick={() => setActiveTab('laptops')}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Browse Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Rejected State
  if (isRejected) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-red-500/30 p-8 shadow-sm space-y-6 text-center">
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-3xl flex items-center justify-center mx-auto border border-red-500/20 shadow-inner">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-red-500/10 text-red-500 rounded-full border border-red-500/20 inline-block">
              Application Requires Revision
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Seller Application Status Update
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              We reviewed your application for <strong className="text-slate-900 dark:text-white">{sellerApp?.storeName || 'your store'}</strong>. Our administration team requires updated information before approving your merchant storefront.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('become-seller')}
              className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Update Details & Re-apply</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Not a seller yet
  if (!isApproved) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
          <Store className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20 inline-block">
            Merchant Opportunity
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Start Selling on Zentor Marketplace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            You do not currently have an active seller store registered under this account. Apply today to list laptops, tech accessories, and electronics to buyers across Pakistan with 0 upfront cost.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setActiveTab('become-seller')}
            className="w-full sm:w-auto px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for Seller Account</span>
          </button>
          <button
            onClick={() => setActiveTab('laptops')}
            className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-2xl transition-colors cursor-pointer"
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-fade-in text-slate-900 dark:text-white">
      {/* Toast Notifications */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 p-4 bg-emerald-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-bold">{successToast}</span>
        </div>
      )}
      {errorToast && (
        <div className="fixed top-20 right-6 z-50 p-4 bg-red-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-bold">{errorToast}</span>
        </div>
      )}

      {/* MULTI-STORE BAR & ACTIVE STORE HEADER */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Top Multi-Store Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setStoreDropdownOpen(!storeDropdownOpen)}
                className="flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-black transition-all cursor-pointer shadow-xs"
              >
                <div className="w-6 h-6 rounded-lg overflow-hidden border border-amber-500/50 bg-amber-500/10 flex items-center justify-center shrink-0">
                  {currentStore.logoUrl ? (
                    <img src={currentStore.logoUrl} alt="Store logo" className="w-full h-full object-cover" />
                  ) : (
                    <Store className="w-3.5 h-3.5 text-amber-500" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-[10px] text-slate-400 font-bold leading-none">Active Storefront:</div>
                  <div className="text-slate-900 dark:text-white font-black truncate max-w-[180px]">
                    {currentStore.storeName || 'My Store'}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
              </button>

              {/* Multi-Store Dropdown Menu */}
              {storeDropdownOpen && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    Your Registered Stores ({sellerStores.length || 1})
                  </div>
                  {sellerStores.map(store => (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => handleSelectStore(store.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                        store.id === currentStore.id
                          ? 'bg-amber-500/10 text-amber-500 font-black'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <img
                          src={store.logoUrl || PRESET_LOGOS[0].url}
                          alt={store.storeName}
                          className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="truncate">
                          <div className="text-xs font-bold truncate">{store.storeName}</div>
                          <div className="text-[10px] text-slate-400">/{store.slug}</div>
                        </div>
                      </div>
                      {store.id === currentStore.id && (
                        <Check className="w-4 h-4 text-amber-500 shrink-0" />
                      )}
                    </button>
                  ))}
                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setStoreDropdownOpen(false);
                        setOpenStoreModalOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 p-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Open Another Store</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Fast Open Store Button */}
            <button
              type="button"
              onClick={() => setOpenStoreModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-500" />
              <span>Open New Store</span>
            </button>
          </div>

          {/* Public Storefront & Add Product Action Buttons */}
          <div className="flex items-center gap-2.5">
            {currentStore.slug && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStoreSlug(currentStore.slug || '');
                  setActiveTab('store');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
                <span>View Live Storefront</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setProductFormData({
                  name: '',
                  brand: '',
                  model: '',
                  category: 'Laptops',
                  condition: 'Brand New',
                  price: 45000,
                  marketPrice: 55000,
                  stock: 5,
                  sku: `SKU-${Date.now().toString().slice(-5)}`,
                  warranty: '7 Days Replacement',
                  description: '',
                  includes: ['Standard Packaging', 'Warranty Card'],
                  images: [],
                  color: 'Black'
                });
                setProductModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Store Banner & Brand Card */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
          {/* Banner Graphic */}
          <div className="h-36 sm:h-44 w-full relative bg-slate-950">
            <img
              src={profileForm.bannerUrl || currentStore.bannerUrl || PRESET_BANNERS[0].url}
              alt="Store Banner"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
            <button
              type="button"
              onClick={() => setActiveSubTab('profile')}
              className="absolute top-3 right-3 px-3 py-1.5 bg-black/60 hover:bg-black/90 text-white rounded-xl text-[11px] font-bold backdrop-blur-md flex items-center gap-1.5 border border-white/10"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span>Edit Banner & Photos</span>
            </button>
          </div>

          {/* Store Info Footer in Banner */}
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <div className="relative group">
                <img
                  src={profileForm.logoUrl || currentStore.logoUrl || PRESET_LOGOS[0].url}
                  alt={currentStore.storeName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-white dark:border-slate-900 shadow-xl bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setActiveSubTab('profile')}
                  className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center text-[10px] font-bold"
                >
                  <Edit2 className="w-4 h-4 text-amber-400" />
                </button>
              </div>
              <div className="space-y-1 pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {profileForm.storeName || currentStore.storeName}
                  </h1>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified Partner
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                  {profileForm.tagline || currentStore.tagline || 'Official Merchant Store on Zentor Marketplace'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>{profileForm.city || currentStore.city || 'Pakistan'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-bold text-slate-900 dark:text-white">5.0</span>
                <span>({currentStore.reviewCount || 1} reviews)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto text-xs font-black">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'overview'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveSubTab('products')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'products'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products ({storeProducts.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'orders'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Orders ({storeOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('payouts')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'payouts'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Finances & Payouts</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rfqs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'rfqs'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>B2B RFQ Quotes ({sellerRfqs.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('warranty')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'warranty'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Warranty RMAs ({sellerClaims.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'profile'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Store Settings & Branding</span>
        </button>
      </div>

      {/* SUB-TAB 1: OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* 4 Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Gross Sales</span>
                <DollarSign className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                PKR {totalRevenue.toLocaleString()}
              </div>
              <span className="text-[11px] text-emerald-500 font-bold">5% marketplace commission applied</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Active Inventory</span>
                <Package className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {storeProducts.length} Items
              </div>
              <span className="text-[11px] text-slate-500 font-bold">{lowStockCount} items running low on stock</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Customer Orders</span>
                <ShoppingCart className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {storeOrders.length} Total
              </div>
              <span className="text-[11px] text-amber-500 font-bold">{pendingOrdersCount} pending dispatch</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Available Balance</span>
                <TrendingUp className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                PKR {(currentStore.totalEarnings || 0).toLocaleString()}
              </div>
              <span className="text-[11px] text-purple-500 font-bold">Ready for withdrawal payout</span>
            </div>
          </div>

          {/* Quick Actions & Recent Orders Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm text-slate-900 dark:text-white">Recent Customer Orders</h3>
                <button onClick={() => setActiveSubTab('orders')} className="text-amber-500 hover:underline text-xs font-bold">
                  View All ({storeOrders.length})
                </button>
              </div>
              {storeOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No orders placed for this store yet. Customers browsing your storefront will appear here!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {storeOrders.slice(0, 4).map(o => (
                    <div key={o.orderId} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">#{o.orderId.slice(-8)}</span>
                        <div className="text-slate-400 text-[11px]">{o.customerName || 'Customer'} • {o.items?.length || 1} item(s)</div>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-slate-900 dark:text-white block">PKR {o.totalAmount?.toLocaleString()}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500">
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Storefront Actions</h3>
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductModalOpen(true);
                  }}
                  className="w-full p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl shadow-xs flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    <span>Upload New Product</span>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('profile')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-amber-500" />
                    <span>Customize Logo & Banner</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenStoreModalOpen(true)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-amber-500" />
                    <span>Open Additional Store</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PRODUCTS */}
      {activeSubTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, brand or SKU..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {storeProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportProductsToExcel(storeProducts, currentStore.storeName || 'MyStore')}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
                  title="Export your current inventory to Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  <span className="hidden md:inline">Export Excel</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setBulkUploadModalOpen(true)}
                className="px-3 sm:px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                title="Import inventory in bulk using Excel (.xlsx) or CSV format"
              >
                <Upload className="w-4 h-4" />
                <span>Bulk Upload</span>
              </button>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductFormData({
                    name: '',
                    brand: '',
                    model: '',
                    category: 'Laptops',
                    condition: 'Brand New',
                    price: 45000,
                    marketPrice: 55000,
                    stock: 5,
                    sku: `SKU-${Date.now().toString().slice(-5)}`,
                    warranty: '7 Days Replacement',
                    description: '',
                    includes: ['Standard Packaging', 'Warranty Card'],
                    images: [],
                    color: 'Black'
                  });
                  setProductModalOpen(true);
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
              <Package className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <div className="space-y-1">
                <h3 className="font-black text-sm text-slate-900 dark:text-white">No products found</h3>
                <p className="text-xs text-slate-400">Add individual products or import your entire catalog at once via CSV / Excel.</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkUploadModalOpen(true)}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Bulk Import via CSV / Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductFormData({
                      name: '',
                      brand: '',
                      model: '',
                      category: 'Laptops',
                      condition: 'Brand New',
                      price: 45000,
                      marketPrice: 55000,
                      stock: 5,
                      sku: `SKU-${Date.now().toString().slice(-5)}`,
                      warranty: '7 Days Replacement',
                      description: '',
                      includes: ['Standard Packaging', 'Warranty Card'],
                      images: [],
                      color: 'Black'
                    });
                    setProductModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Single Product</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(p => (
                <div key={p.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="h-40 bg-slate-100 dark:bg-slate-800 relative">
                      <img
                        src={p.images?.[0] || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/70 text-white text-[10px] font-bold backdrop-blur-xs">
                        Stock: {p.stock}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-amber-500 tracking-wider">{p.category || 'Tech'}</div>
                      <h4 className="font-bold text-xs line-clamp-2">{p.name}</h4>
                      <div className="text-xs font-black text-slate-900 dark:text-white pt-1">
                        PKR {p.price?.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="p-3 pt-0 space-y-2">
                    {p.stock <= 3 && (
                      <button
                        type="button"
                        onClick={() => handleQuickRestock(p.id, 5)}
                        className="w-full py-1 px-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 font-black text-[10px] rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Low Stock: Quick Restock (+5)</span>
                      </button>
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setProductFormData(p);
                          setProductModalOpen(true);
                        }}
                        className="flex-1 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBarcodeProduct(p)}
                        title="Generate Barcode / QC Packaging Label"
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors cursor-pointer"
                      >
                        <Barcode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmProduct(p)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs text-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-sm text-slate-900 dark:text-white">Store Orders & Fulfillment</h3>
            <button
              onClick={() => exportOrdersToExcel(filteredOrders, `${currentStore.slug}-orders`)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export to Excel</span>
            </button>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              No orders found for this store.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Order ID</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Items</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOrders.map(o => (
                    <tr key={o.orderId}>
                      <td className="py-3 px-3 font-mono font-bold">#{o.orderId.slice(-8)}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold">{o.customerName || 'Customer'}</div>
                        <div className="text-[10px] text-slate-400">{o.customerPhone || ''}</div>
                      </td>
                      <td className="py-3 px-3 font-bold">{o.items?.length || 1} item(s)</td>
                      <td className="py-3 px-3 font-black">PKR {o.totalAmount?.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-black text-[10px]">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => setFulfillmentModalOrder({ order: o, itemIndex: 0 })}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[10px]"
                        >
                          Dispatch / Fulfill
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: FINANCES & PAYOUTS */}
      {activeSubTab === 'payouts' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Sales Generated</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white">PKR {(currentStore.totalSales || 0).toLocaleString()}</div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Available Payout Balance</span>
              <div className="text-2xl font-black text-emerald-500">PKR {(currentStore.totalEarnings || 0).toLocaleString()}</div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-center items-start gap-2">
              <button
                onClick={() => setPayoutModalOpen(true)}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>Request Earnings Withdrawal</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-black text-sm text-slate-900 dark:text-white">Payout Disbursements History</h3>
            {payouts.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No payout requests submitted yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {payouts.map(p => (
                      <tr key={p.id}>
                        <td className="py-2.5 px-3 text-slate-400">{new Date(p.requestedAt).toLocaleDateString()}</td>
                        <td className="py-2.5 px-3 font-black">PKR {p.amount.toLocaleString()}</td>
                        <td className="py-2.5 px-3 uppercase font-bold">{p.payoutMethod}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full font-black text-[10px] bg-amber-500/10 text-amber-500">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: STORE SETTINGS & BRANDING SUITE (LOGO, BANNER, PHOTOS & POLICIES) */}
      {activeSubTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6 text-xs">
          {/* Header Action Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>Store Branding & Media Studio</span>
              </h2>
              <p className="text-slate-500 text-xs">
                Customize your store logo, main banner graphic, showroom photo gallery, and warranty policies.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {currentStore.slug && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStoreSlug(currentStore.slug || '');
                    setActiveTab('store');
                  }}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-500" />
                  <span>Preview Store</span>
                </button>
              )}
              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                <span>Save All Branding & Settings</span>
              </button>
            </div>
          </div>

          {/* 1. STORE LOGO & AVATAR EDITOR */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">Store Logo & Icon</h3>
                  <p className="text-slate-400 text-[11px]">Square logo displayed on storefront cards, search listings, and verified badges</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Logo Live Preview */}
              <div className="md:col-span-4 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-3 text-center">
                <div className="relative">
                  <img
                    src={profileForm.logoUrl || PRESET_LOGOS[0].url}
                    alt="Logo Preview"
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-amber-500 shadow-lg bg-slate-900"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 p-1 rounded-full shadow-md">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="font-black text-xs text-slate-900 dark:text-white">Live Logo Preview</div>
                  <div className="text-[10px] text-slate-400">1:1 Square (Min 300x300px)</div>
                </div>
              </div>

              {/* Logo Inputs & Presets */}
              <div className="md:col-span-8 space-y-4">
                <div className="space-y-2">
                  <label className="font-bold block text-slate-700 dark:text-slate-300">Logo Image Direct URL</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={profileForm.logoUrl || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, logoUrl: e.target.value })}
                      placeholder="https://example.com/my-store-logo.jpg"
                      className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                    />
                    <label className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-amber-500" />
                      <span>Upload File</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                      />
                    </label>
                  </div>
                </div>

                {/* Instant Preset Logos */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Or Select Instant Curated Tech Logo:
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {PRESET_LOGOS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, logoUrl: preset.url })}
                        className={`group relative rounded-xl overflow-hidden border-2 p-0.5 transition-all cursor-pointer ${
                          profileForm.logoUrl === preset.url
                            ? 'border-amber-500 ring-2 ring-amber-500/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-10 object-cover rounded-lg" />
                        <div className="text-[9px] font-bold text-center truncate mt-1 text-slate-600 dark:text-slate-400">
                          {preset.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. STORE MAIN BANNER & COVER EDITOR */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">Store Main Banner</h3>
                  <p className="text-slate-400 text-[11px]">Widescreen cover image displayed across the top of your public storefront</p>
                </div>
              </div>
            </div>

            {/* Banner Live Graphic Preview */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 h-40 sm:h-48 relative bg-slate-950">
              <img
                src={profileForm.bannerUrl || PRESET_BANNERS[0].url}
                alt="Banner Preview"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end p-5">
                <div className="flex items-center gap-3">
                  <img
                    src={profileForm.logoUrl || PRESET_LOGOS[0].url}
                    alt="Logo"
                    className="w-12 h-12 rounded-xl object-cover border-2 border-amber-500 bg-slate-900"
                  />
                  <div>
                    <div className="font-black text-white text-base leading-tight">
                      {profileForm.storeName || 'Your Store Name'}
                    </div>
                    <div className="text-xs text-amber-400 font-bold">
                      {profileForm.tagline || 'Store Tagline Here'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Banner Inputs & Presets */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="font-bold block text-slate-700 dark:text-slate-300">Banner Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={profileForm.bannerUrl || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, bannerUrl: e.target.value })}
                    placeholder="https://example.com/my-store-banner.jpg"
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                  />
                  <label className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-amber-500" />
                    <span>Upload Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
                    />
                  </label>
                </div>
              </div>

              {/* Instant Preset Banners */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Or Pick a High-Resolution Preset Theme Banner:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {PRESET_BANNERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, bannerUrl: preset.url })}
                      className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        profileForm.bannerUrl === preset.url
                          ? 'border-amber-500 ring-2 ring-amber-500/30'
                          : 'border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-14 object-cover" />
                      <div className="p-1.5 bg-slate-900 text-[10px] font-bold text-white truncate text-center">
                        {preset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. SHOWROOM & PHOTOS GALLERY EDITOR */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">Store Photos & Showroom Gallery</h3>
                  <p className="text-slate-400 text-[11px]">Add photos of your shop, warehouse stock, testing benches, or dispatch packaging</p>
                </div>
              </div>
            </div>

            {/* Existing Gallery Photos */}
            {profileForm.photos && profileForm.photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {profileForm.photos.map((item, idx) => {
                  const url = typeof item === 'string' ? item : item.url;
                  const caption = typeof item === 'string' ? `Store Photo ${idx + 1}` : item.caption || `Photo ${idx + 1}`;
                  return (
                    <div key={idx} className="bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden relative group">
                      <img src={url} alt={caption} className="w-full h-28 object-cover" />
                      <div className="p-2">
                        <div className="text-[11px] font-bold truncate text-slate-700 dark:text-slate-300">{caption}</div>
                      </div>
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => {
                            const newPhotos = (profileForm.photos || []).filter((_, i) => i !== idx);
                            setProfileForm({ ...profileForm, photos: newPhotos });
                          }}
                          className="p-1.5 bg-red-600 text-white rounded-lg shadow-md cursor-pointer hover:bg-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-slate-400">
                No showroom photos added yet. Upload real photos of your physical store or workbench to build buyer trust!
              </div>
            )}

            {/* Add New Photo Form */}
            <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">Add New Photo to Store Gallery:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="url"
                  placeholder="Direct image URL (https://...)"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  className="sm:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                />
                <input
                  type="text"
                  placeholder="Caption (e.g. Testing Bench)"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!newPhotoUrl.trim()) {
                      showToast('Please enter a photo image URL', true);
                      return;
                    }
                    const currentPhotos = Array.isArray(profileForm.photos) ? [...profileForm.photos] : [];
                    setProfileForm({
                      ...profileForm,
                      photos: [...currentPhotos, { url: newPhotoUrl.trim(), caption: newPhotoCaption.trim() || 'Store Gallery' }]
                    });
                    setNewPhotoUrl('');
                    setNewPhotoCaption('');
                    showToast('Photo added! Click "Save All Branding" to commit.');
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add URL Photo</span>
                </button>

                <label className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-amber-500" />
                  <span>Upload from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'photo')}
                  />
                </label>

                {/* Instant Showroom Preset Photos */}
                <div className="flex items-center gap-1 ml-auto">
                  <span className="text-[10px] text-slate-400 font-bold mr-1">Quick Presets:</span>
                  {PRESET_SHOWROOM_PHOTOS.map((sp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const currentPhotos = Array.isArray(profileForm.photos) ? [...profileForm.photos] : [];
                        setProfileForm({
                          ...profileForm,
                          photos: [...currentPhotos, { url: sp.url, caption: sp.caption }]
                        });
                        showToast(`Added ${sp.caption}`);
                      }}
                      className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold hover:border-amber-400 cursor-pointer"
                    >
                      + Preset {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. BASIC STORE INFO & POLICIES */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
            <h3 className="font-black text-sm text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Storefront Information & Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">Store Name *</label>
                <input
                  type="text"
                  required
                  value={profileForm.storeName || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, storeName: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Store Tagline</label>
                <input
                  type="text"
                  value={profileForm.tagline || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                  placeholder="e.g. Authorized Gaming & Business Laptop Merchant"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">Store Description</label>
              <textarea
                rows={3}
                value={profileForm.description || ''}
                onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                placeholder="Describe your company history, physical branch locations, and specializations..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold block mb-1">Operating City</label>
                <input
                  type="text"
                  value={profileForm.city || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  placeholder="e.g. Karachi, Lahore, Islamabad"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Official Contact Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">WhatsApp Customer Support</label>
                <input
                  type="tel"
                  value={profileForm.whatsapp || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                  placeholder="0300-1234567"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">Return & Warranty Policy</label>
                <textarea
                  rows={3}
                  value={profileForm.returnPolicy || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, returnPolicy: e.target.value })}
                  placeholder="e.g. 7 Days Replacement Warranty with checking period"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Shipping & Dispatch Policy</label>
                <textarea
                  rows={3}
                  value={profileForm.shippingPolicy || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, shippingPolicy: e.target.value })}
                  placeholder="e.g. Nationwide Courier Dispatch within 24-48 Hours with Live Tracking"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Banking & Payout Channels */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="font-black text-xs uppercase tracking-wider text-slate-400">Payout Disbursement Accounts</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={profileForm.bankName || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, bankName: e.target.value })}
                    placeholder="Meezan Bank, HBL, etc."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Account Title</label>
                  <input
                    type="text"
                    value={profileForm.bankTitle || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, bankTitle: e.target.value })}
                    placeholder="Account Holder Name"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Account / IBAN Number</label>
                  <input
                    type="text"
                    value={profileForm.bankAccountNumber || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, bankAccountNumber: e.target.value })}
                    placeholder="PK00 MEZN 0000 0000 0000"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">EasyPaisa Mobile Number</label>
                  <input
                    type="text"
                    value={profileForm.easyPaisaNumber || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, easyPaisaNumber: e.target.value })}
                    placeholder="0300-1234567"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">JazzCash Mobile Number</label>
                  <input
                    type="text"
                    value={profileForm.jazzCashNumber || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, jazzCashNumber: e.target.value })}
                    placeholder="0300-1234567"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Save Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={actionLoading}
              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              <span>Save All Store Branding & Policies</span>
            </button>
          </div>
        </form>
      )}

      {/* SUB-TAB 6: B2B RFQs */}
      {activeSubTab === 'rfqs' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs text-xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  B2B Bulk Quotations & RFQ Enquiries
                </h3>
                <p className="text-slate-400 text-[11px]">
                  Direct wholesale enquiries from corporate buyers and educational institutions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadSellerData()}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Requests</span>
              </button>
            </div>

            {sellerRfqs.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="font-bold">No bulk quotation requests received yet.</p>
                <p className="text-[11px]">When corporate buyers request custom pricing on your products, they will appear here for negotiation.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerRfqs.map((rfq) => (
                  <div key={rfq.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-500">#{rfq.id.slice(-6)}</span>
                          <span className="font-black text-sm text-slate-900 dark:text-white">{rfq.productName}</span>
                        </div>
                        <div className="text-slate-400 text-[11px] pt-0.5">
                          From: <strong className="text-slate-700 dark:text-slate-200">{rfq.buyerName}</strong> ({rfq.companyName || 'Individual'}) • {rfq.city || 'Pakistan'} • {rfq.phone || rfq.email}
                        </div>
                      </div>
                      <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        rfq.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        rfq.status === 'countered' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                        rfq.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                        'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                      }`}>
                        {rfq.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Requested Qty</div>
                        <div className="font-black text-slate-900 dark:text-white text-xs">{rfq.quantity} units</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Target Offer / Unit</div>
                        <div className="font-black text-emerald-500 text-xs">PKR {Number(rfq.targetPricePerUnit || 0).toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Total Proposed Budget</div>
                        <div className="font-black text-slate-900 dark:text-white text-xs">
                          PKR {(Number(rfq.targetPricePerUnit || 0) * Number(rfq.quantity || 1)).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Needed By</div>
                        <div className="font-bold text-slate-900 dark:text-white text-xs">{rfq.requiredDate || 'Urgent'}</div>
                      </div>
                    </div>

                    {rfq.notes && (
                      <div className="text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px]">
                        <strong className="text-slate-700 dark:text-slate-200">Buyer Notes:</strong> {rfq.notes}
                      </div>
                    )}

                    {rfq.counterPricePerUnit && (
                      <div className="text-blue-500 dark:text-blue-400 bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20 text-[11px]">
                        <strong>Your Counter Offer:</strong> PKR {Number(rfq.counterPricePerUnit).toLocaleString()} / unit
                        {rfq.counterNotes && <span> — {rfq.counterNotes}</span>}
                      </div>
                    )}

                    {rfq.status !== 'accepted' && rfq.status !== 'rejected' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleRespondRfq(rfq.id, 'accepted')}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept Target Price</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCounterModalRfq(rfq);
                            setCounterPriceInput(rfq.counterPricePerUnit || rfq.targetPricePerUnit || 0);
                            setCounterNotesInput(rfq.counterNotes || '');
                          }}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Send Counter Offer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespondRfq(rfq.id, 'rejected')}
                          className="px-3.5 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-red-500 hover:text-white text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          <span>Decline</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 7: WARRANTY RMAs */}
      {activeSubTab === 'warranty' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs text-xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Warranty & RMA Claim Management
                </h3>
                <p className="text-slate-400 text-[11px]">
                  Manage 7-day checking warranties, replacement dispatches, and diagnostic claims.
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadSellerData()}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Claims</span>
              </button>
            </div>

            {sellerClaims.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <Wrench className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="font-bold">No warranty or RMA claims on file.</p>
                <p className="text-[11px]">Customer claims for hardware diagnostics or replacements will be tracked here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerClaims.map((claim) => (
                  <div key={claim.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-500">RMA #{claim.id.slice(-6)}</span>
                          <span className="font-black text-sm text-slate-900 dark:text-white">{claim.productName || 'Hardware Unit'}</span>
                        </div>
                        <div className="text-slate-400 text-[11px] pt-0.5">
                          Customer: <strong className="text-slate-700 dark:text-slate-200">{claim.customerName || 'Customer'}</strong> • Order Ref: <span className="font-mono font-bold">#{claim.orderId?.slice(-8)}</span> • Serial/SKU: <span className="font-mono">{claim.serialNumber || 'N/A'}</span>
                        </div>
                      </div>
                      <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        claim.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        claim.status === 'approved' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                        claim.status === 'under_review' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {claim.status?.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Issue Category: <span className="text-slate-900 dark:text-white font-black">{claim.issueCategory}</span></div>
                      <p className="text-slate-700 dark:text-slate-300 text-xs">{claim.issueDescription}</p>
                    </div>

                    {claim.resolutionNotes && (
                      <div className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 text-[11px]">
                        <strong>Resolution / Dispatch Notes:</strong> {claim.resolutionNotes}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setClaimResolutionModal(claim);
                          setClaimResolutionStatus(claim.status || 'under_review');
                          setClaimResolutionNotes(claim.resolutionNotes || '');
                        }}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Update RMA Status & Notes</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: OPEN ADDITIONAL STORE */}
      {openStoreModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">
                    Open a New Storefront Branch
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Create an additional verified store under your account to sell dedicated categories or brands.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenStoreModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewStore} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Store Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Gaming Hardware"
                    value={newStoreForm.storeName}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, storeName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Tagline</label>
                  <input
                    type="text"
                    placeholder="e.g. Premier Custom Laptops & Rigs"
                    value={newStoreForm.tagline}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, tagline: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Store Description</label>
                <textarea
                  rows={2}
                  placeholder="Tell buyers what this store branch specializes in..."
                  value={newStoreForm.description}
                  onChange={(e) => setNewStoreForm({ ...newStoreForm, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={newStoreForm.city}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, city: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="0300-1234567"
                    value={newStoreForm.phone}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, phone: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="0300-1234567"
                    value={newStoreForm.whatsapp}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, whatsapp: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Logo & Banner Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold block">Select Preset Logo</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PRESET_LOGOS.slice(0, 4).map((l, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setNewStoreForm({ ...newStoreForm, logoUrl: l.url })}
                        className={`rounded-xl overflow-hidden border-2 p-0.5 cursor-pointer ${
                          newStoreForm.logoUrl === l.url ? 'border-amber-500' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <img src={l.url} alt={l.name} className="w-full h-8 object-cover rounded-lg" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold block">Select Preset Banner</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PRESET_BANNERS.slice(0, 3).map((b, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setNewStoreForm({ ...newStoreForm, bannerUrl: b.url })}
                        className={`rounded-xl overflow-hidden border-2 cursor-pointer ${
                          newStoreForm.bannerUrl === b.url ? 'border-amber-500' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <img src={b.url} alt={b.name} className="w-full h-8 object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOpenStoreModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Building className="w-4 h-4" />}
                  <span>Open Storefront</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UNIVERSAL MULTI-CATEGORY PRODUCT LISTING */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 flex items-start justify-center">
          <div className="w-full max-w-6xl my-2 sm:my-6">
            <UniversalProductListingForm
              initialData={editingProduct}
              onSave={handleSaveProduct}
              onCancel={() => {
                setProductModalOpen(false);
                setEditingProduct(null);
              }}
              storeName={currentStore?.storeName}
              isSaving={actionLoading}
            />
          </div>
        </div>
      )}

      {/* MODAL: ORDER FULFILLMENT / DISPATCH */}
      {fulfillmentModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Dispatch Order Item
              </h3>
              <button onClick={() => setFulfillmentModalOrder(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateFulfillment} className="space-y-3">
              <div>
                <label className="font-bold block mb-1">Courier Partner *</label>
                <select
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                >
                  <option value="Trax Courier">Trax Logistics (Integrated)</option>
                  <option value="Leopard Courier">Leopards Courier</option>
                  <option value="TCS Express">TCS Express</option>
                  <option value="PostEx">PostEx Courier</option>
                  <option value="M&P Logistics">M&P Logistics</option>
                  <option value="Rider Delivery">Rider Delivery</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Tracking Number *</label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. TRX-9823719"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFulfillmentModalOrder(null)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl shadow-md cursor-pointer"
                >
                  Confirm Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REQUEST PAYOUT */}
      {payoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Request Earnings Payout
              </h3>
              <button onClick={() => setPayoutModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestPayout} className="space-y-3">
              <div>
                <label className="font-bold block mb-1">Withdrawal Amount (PKR) *</label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Disbursement Channel *</label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                >
                  <option value="bank_transfer">Direct Bank Transfer (IBAN)</option>
                  <option value="easypaisa">EasyPaisa Mobile Account</option>
                  <option value="jazzcash">JazzCash Mobile Account</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Account & Title Details</label>
                <input
                  type="text"
                  value={payoutAccountDetails}
                  onChange={(e) => setPayoutAccountDetails(e.target.value)}
                  placeholder="e.g. Meezan Bank 02010108928374 (Title: Zulqarnain)"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayoutModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl shadow-md cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteConfirmProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <h3 className="font-black text-sm text-slate-900 dark:text-white">
              Delete Product Confirmation
            </h3>
            <p className="text-slate-500">
              Are you sure you want to permanently delete <strong className="text-slate-900 dark:text-white">{deleteConfirmProduct.name}</strong> from your marketplace store?
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmProduct(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={actionLoading}
                className="flex-1 py-2.5 bg-red-600 text-white font-black rounded-xl shadow-md cursor-pointer"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK PRODUCT UPLOAD MODAL (CSV / EXCEL) */}
      <BulkProductUploadModal
        isOpen={bulkUploadModalOpen}
        onClose={() => setBulkUploadModalOpen(false)}
        token={token}
        storeId={currentStore.id}
        storeName={currentStore.storeName || 'My Store'}
        currentProducts={storeProducts}
        onProductsImported={(importedProducts) => {
          setStoreProducts(prev => [...importedProducts, ...prev]);
          showToast(`Successfully imported ${importedProducts.length} products to your catalog!`);
          loadSellerData();
        }}
      />

      {/* BARCODE & QC PACKAGING LABEL MODAL */}
      {barcodeProduct && (
        <BarcodeLabelModal
          isOpen={!!barcodeProduct}
          onClose={() => setBarcodeProduct(null)}
          product={barcodeProduct}
        />
      )}

      {/* COUNTER OFFER MODAL */}
      {counterModalRfq && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Send Counter Offer — #{counterModalRfq.id.slice(-6)}
              </h3>
              <button onClick={() => setCounterModalRfq(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <p className="text-slate-500 mb-2">
                Buyer requested <strong>{counterModalRfq.quantity} units</strong> at PKR {Number(counterModalRfq.targetPricePerUnit).toLocaleString()}/unit.
              </p>
              <label className="font-bold block mb-1">Your Counter Price (PKR / Unit) *</label>
              <input
                type="number"
                value={counterPriceInput}
                onChange={(e) => setCounterPriceInput(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-black text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Terms or Notes (Optional)</label>
              <textarea
                rows={3}
                value={counterNotesInput}
                onChange={(e) => setCounterNotesInput(e.target.value)}
                placeholder="e.g. Price includes 1-year replacement warranty and free delivery to Karachi warehouse."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCounterModalRfq(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRespondRfq(counterModalRfq.id, 'countered', counterPriceInput, counterNotesInput)}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl cursor-pointer transition-colors shadow-xs"
              >
                Submit Counter Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLAIM RESOLUTION MODAL */}
      {claimResolutionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Update RMA Status — #{claimResolutionModal.id.slice(-6)}
              </h3>
              <button onClick={() => setClaimResolutionModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="font-bold block mb-1">RMA Claim Status</label>
              <select
                value={claimResolutionStatus}
                onChange={(e) => setClaimResolutionStatus(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-white font-bold"
              >
                <option value="under_review">Under Review / Diagnostics</option>
                <option value="approved">Approved for Replacement / Repair</option>
                <option value="completed">Completed & Dispatched</option>
                <option value="rejected">Declined / Out of Warranty Scope</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Resolution & Courier Tracking Notes</label>
              <textarea
                rows={3}
                value={claimResolutionNotes}
                onChange={(e) => setClaimResolutionNotes(e.target.value)}
                placeholder="e.g. Unit received, motherboard inspected and swapped. Replacement dispatched via Trax #TRX-998822."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setClaimResolutionModal(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleUpdateClaimStatus(claimResolutionModal.id, claimResolutionStatus, claimResolutionNotes)}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer transition-colors shadow-xs"
              >
                Save Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
