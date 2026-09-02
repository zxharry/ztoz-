import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Package, 
  ShoppingBag, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Download, 
  AlertTriangle, 
  Mail, 
  RefreshCw, 
  RotateCcw,
  User,
  Eye, 
  PhoneCall, 
  DollarSign, 
  Truck, 
  X, 
  ExternalLink, 
  ShieldCheck, 
  ShieldAlert,
  Lock,
  CheckCircle2, 
  ListFilter, 
  Grid, 
  Upload, 
  Image as ImageIcon,
  Sparkles,
  Send,
  Flame,
  LayoutTemplate,
  MessageSquare,
  Share2,
  FileSpreadsheet,
  CheckSquare,
  Square,
  Check,
  Loader2,
  HelpCircle,
  MousePointerClick,
  TrendingUp,
  Users,
  Smartphone,
  Monitor,
  Activity,
  Clock,
  Phone,
  Store,
  Ban,
  Calendar,
  History,
  UserX,
  ChevronRight,
  AlertCircle,
  CalendarClock,
  Unlock,
  FileText,
  SlidersHorizontal,
  Layers,
  CheckCircle,
  Copy,
  Info
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Product, Order, StoreSettings, EmailLog, CategoryItem, MarketplaceBanner, DailySalesReport, SiteAnalyticsSummary, SellerApplication, SellerStore, SellerPayout } from '../types';
import { CATEGORIES } from '../data/initialLaptops';
import { ZentorLogo } from '../components/ZentorLogo';
import { exportOrdersToExcel, exportProductsToExcel, exportDailyReportsToExcel, exportToExcelCompatibleCSV } from '../utils/excelExport';
import { useAuth, ALLOWED_ADMIN_EMAILS, isAuthorizedAdminEmail } from '../context/AuthContext';

interface AdminDashboardPageProps {
  laptops: Product[];
  setLaptops: React.Dispatch<React.SetStateAction<Product[]>>;
  categories?: CategoryItem[];
  setCategories?: React.Dispatch<React.SetStateAction<CategoryItem[]>>;
  banners?: MarketplaceBanner[];
  setBanners?: React.Dispatch<React.SetStateAction<MarketplaceBanner[]>>;
  storeSettings: StoreSettings;
  setStoreSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  laptops,
  setLaptops,
  categories = CATEGORIES,
  setCategories,
  banners = [],
  setBanners,
  storeSettings,
  setStoreSettings
}) => {
  const { user, token, openAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'stores' | 'categories' | 'products' | 'banners' | 'orders' | 'inventory' | 'sellers' | 'payouts' | 'reports' | 'settings' | 'emails'>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [dailyReports, setDailyReports] = useState<DailySalesReport[]>([]);
  const [analyticsSummary, setAnalyticsSummary] = useState<SiteAnalyticsSummary | null>(null);
  
  // Multi-vendor Admin states
  const [sellerApplications, setSellerApplications] = useState<SellerApplication[]>([]);
  const [sellerStores, setSellerStores] = useState<SellerStore[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<SellerPayout[]>([]);
  const [selectedPayout, setSelectedPayout] = useState<SellerPayout | null>(null);
  const [payoutRefInput, setPayoutRefInput] = useState('');
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  // Store Management & Lifecycle Control states
  const [storeSearch, setStoreSearch] = useState('');
  const [storeStatusFilter, setStoreStatusFilter] = useState<'all' | 'active' | 'temp_restricted' | 'perm_restricted' | 'deactivated' | 'scheduled_restriction' | 'deleted'>('all');
  const [selectedStoreForAction, setSelectedStoreForAction] = useState<SellerStore | null>(null);
  const [storeActionModalOpen, setStoreActionModalOpen] = useState(false);
  const [storeActionType, setStoreActionType] = useState<'temp_restrict' | 'perm_restrict' | 'deactivate' | 'schedule_restrict' | 'restore' | 'delete' | null>(null);
  const [storeActionReason, setStoreActionReason] = useState('Administrative review / compliance checking');
  const [storeTempDurationHours, setStoreTempDurationHours] = useState<number>(24);
  const [storeCustomEndDate, setStoreCustomEndDate] = useState('');
  const [storeScheduledStartAt, setStoreScheduledStartAt] = useState('');
  const [storeScheduledEndAt, setStoreScheduledEndAt] = useState('');
  const [storeDeleteConfirmInput, setStoreDeleteConfirmInput] = useState('');
  const [isExecutingStoreAction, setIsExecutingStoreAction] = useState(false);

  // Store Details & Audit Logs Modals
  const [storeDetailsModalOpen, setStoreDetailsModalOpen] = useState(false);
  const [selectedStoreDetails, setSelectedStoreDetails] = useState<SellerStore | null>(null);
  const [storeAuditLogsModalOpen, setStoreAuditLogsModalOpen] = useState(false);
  const [storeAuditLogsList, setStoreAuditLogsList] = useState<any[]>([]);
  const [loadingStoreAuditLogs, setLoadingStoreAuditLogs] = useState(false);
  const [auditLogStoreFilter, setAuditLogStoreFilter] = useState<string>('all');

  // Product Photo Upload & Gallery states
  const [productImageInputUrl, setProductImageInputUrl] = useState('');
  const [isUploadingProductImage, setIsUploadingProductImage] = useState(false);
  const [dragOverUploadArea, setDragOverUploadArea] = useState(false);

  const [sendingReport, setSendingReport] = useState(false);
  const [sendingTelemetry, setSendingTelemetry] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [reportSuccessMsg, setReportSuccessMsg] = useState<string | null>(null);
  const [testEmailModalOpen, setTestEmailModalOpen] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState(storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com');
  const [testEmailSubject, setTestEmailSubject] = useState('🔔 Zentor Store: Automated Test Notification');
  const [testEmailBody, setTestEmailBody] = useState('Assalam-o-Alaikum,\n\nThis is a verified test email from Zentor Store backend email engine to confirm instant delivery.');
  const [isVerifyingSmtp, setIsVerifyingSmtp] = useState(false);
  const [smtpStatusMsg, setSmtpStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [resendingOrderId, setResendingOrderId] = useState<string | null>(null);

  // Custom Delete Modal & Toast State (Iframe-safe replacement for window.confirm)
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    isOpen: boolean;
    type: 'product' | 'category' | 'banner' | 'order' | 'email_log' | 'bulk_products' | 'bulk_categories';
    id?: string;
    ids?: string[];
    name?: string;
    count?: number;
    title?: string;
    message?: string;
  }>({
    isOpen: false,
    type: 'product'
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastNotification, setToastNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  
  // Bulk selection state
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastNotification({ message, type });
    setTimeout(() => {
      setToastNotification(prev => prev?.message === message ? null : prev);
    }, 4000);
  };

  // Authenticated API client that adds Bearer token and intercepts 401/403 errors
  const authFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const currentToken = token || localStorage.getItem('zentor_auth_token') || '';
    const headers = new Headers(init?.headers || {});
    if (currentToken && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${currentToken}`);
    }
    try {
      const response = await fetch(input, { ...init, headers });
      if (response.status === 401 || response.status === 403) {
        showToast('Admin authorization required. Please log in with the administrator account (zulqarnain.ztoz@gmail.com).', 'error');
      }
      return response;
    } catch (err: any) {
      throw err;
    }
  };

  // Category Manager State
  const [editingCategory, setEditingCategory] = useState<Partial<CategoryItem> | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [newSubcatInput, setNewSubcatInput] = useState('');

  // Product state
  const [editingLaptop, setEditingLaptop] = useState<Partial<Product> | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('All');

  // Banner Manager State
  const [editingBanner, setEditingBanner] = useState<Partial<MarketplaceBanner> | null>(null);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);

  // Order state
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderStatusFilter, setSelectedOrderStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderDetailModalOpen, setOrderDetailModalOpen] = useState(false);
  
  // Tracking & Status edit form state
  const [courierName, setCourierName] = useState('TCS');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [orderStatusVal, setOrderStatusVal] = useState<Order['orderStatus']>('Received');
  const [paymentStatusVal, setPaymentStatusVal] = useState<Order['paymentStatus']>('Pending');
  const [statusNote, setStatusNote] = useState('');

  // Fetch Orders, Email Logs, Analytics & Reports from Backend API
  const fetchData = async () => {
    try {
      const orderRes = await authFetch('/api/orders');
      const orderData = await orderRes.json();
      if (orderData.success && orderData.orders) {
        setOrders(orderData.orders);
      }

      const emailRes = await authFetch('/api/email-logs');
      const emailData = await emailRes.json();
      if (emailData.success && emailData.emailLogs) {
        setEmailLogs(emailData.emailLogs);
      }

      const prodRes = await authFetch('/api/products');
      const prodData = await prodRes.json();
      if (prodData.success && prodData.products) {
        setLaptops(prodData.products);
      }

      const catRes = await authFetch('/api/categories');
      const catData = await catRes.json();
      if (catData.success && catData.categories && setCategories) {
        setCategories(catData.categories);
      }

      const bannerRes = await authFetch('/api/banners');
      const bannerData = await bannerRes.json();
      if (bannerData.success && bannerData.banners && setBanners) {
        setBanners(bannerData.banners);
      }

      const repRes = await authFetch('/api/admin/reports');
      const repData = await repRes.json();
      if (repData.success && repData.reports) {
        setDailyReports(repData.reports);
      }

      const anaRes = await authFetch('/api/analytics/summary');
      const anaData = await anaRes.json();
      if (anaData.success && anaData.summary) {
        setAnalyticsSummary(anaData.summary);
      }

      // Fetch Multi-Vendor data
      const [appsRes, storesRes, payoutsRes] = await Promise.all([
        authFetch('/api/admin/seller-applications').catch(() => null),
        authFetch('/api/admin/stores').catch(() => null),
        authFetch('/api/admin/payouts').catch(() => null)
      ]);

      if (appsRes && appsRes.ok) {
        const appsData = await appsRes.json();
        if (appsData.success && appsData.applications) setSellerApplications(appsData.applications);
      }

      if (storesRes && storesRes.ok) {
        const storesData = await storesRes.json();
        if (storesData.success && storesData.stores) setSellerStores(storesData.stores);
      }

      if (payoutsRes && payoutsRes.ok) {
        const payoutsData = await payoutsRes.json();
        if (payoutsData.success && payoutsData.payouts) setPayoutRequests(payoutsData.payouts);
      }
    } catch (err) {
      console.log('Using local fallback for admin data');
    }
  };

  // Approve / Reject Seller Application
  const handleReviewSellerApp = async (id: string, action: 'approve' | 'reject') => {
    setLoadingAction(true);
    try {
      const res = await authFetch(`/api/admin/seller-applications/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Seller Application ${action === 'approve' ? 'Approved! Store created.' : 'Rejected.'}`, 'success');
        fetchData();
      } else {
        showToast(data.message || 'Failed to review application', 'error');
      }
    } catch (err) {
      showToast('Network error while reviewing application', 'error');
    } finally {
      setLoadingAction(false);
    }
  };

  // Update Store Commission
  const handleUpdateStoreCommission = async (storeId: string, commissionRate: number) => {
    try {
      const res = await authFetch(`/api/admin/stores/${storeId}/commission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Store commission updated successfully!', 'success');
        fetchData();
      }
    } catch (err) {
      showToast('Failed to update commission', 'error');
    }
  };

  // Toggle Store Status
  const handleToggleStoreStatus = async (storeId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await authFetch(`/api/admin/stores/${storeId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Store status set to ${newStatus}!`, 'success');
        fetchData();
      }
    } catch (err) {
      showToast('Failed to update store status', 'error');
    }
  };

  // Open Store Action Modal
  const handleOpenStoreAction = (store: SellerStore, type: 'temp_restrict' | 'perm_restrict' | 'deactivate' | 'schedule_restrict' | 'restore' | 'delete') => {
    setSelectedStoreForAction(store);
    setStoreActionType(type);
    setStoreActionReason(
      type === 'temp_restrict' ? 'Temporary restriction due to customer fulfillment review' :
      type === 'perm_restrict' ? 'Permanent restriction due to policy violations' :
      type === 'deactivate' ? 'Deactivated per merchant request or operational maintenance' :
      type === 'schedule_restrict' ? 'Scheduled maintenance and holiday closure' :
      type === 'restore' ? 'Re-activating store after verification resolution' :
      'Permanent store removal'
    );
    setStoreTempDurationHours(24);
    setStoreCustomEndDate('');
    setStoreScheduledStartAt('');
    setStoreScheduledEndAt('');
    setStoreDeleteConfirmInput('');
    setStoreActionModalOpen(true);
  };

  // Execute Store Action (Lifecycle control or Permanent Deletion)
  const handleExecuteStoreAction = async () => {
    if (!selectedStoreForAction || !storeActionType) return;
    setIsExecutingStoreAction(true);

    try {
      if (storeActionType === 'delete') {
        if (storeDeleteConfirmInput.trim().toLowerCase() !== selectedStoreForAction.storeName.trim().toLowerCase()) {
          showToast(`Store name mismatch. Please type exactly "${selectedStoreForAction.storeName}" to confirm deletion.`, 'error');
          setIsExecutingStoreAction(false);
          return;
        }

        const res = await authFetch(`/api/admin/stores/${selectedStoreForAction.id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirmedStoreName: storeDeleteConfirmInput.trim() })
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message || `Store "${selectedStoreForAction.storeName}" permanently deleted.`, 'success');
          setSellerStores(prev => prev.filter(s => s.id !== selectedStoreForAction.id));
          setStoreActionModalOpen(false);
          setSelectedStoreForAction(null);
          fetchData();
        } else {
          showToast(data.message || data.error || 'Failed to delete store.', 'error');
        }
      } else {
        // Lifecycle actions: temp_restrict, perm_restrict, deactivate, schedule_restrict, restore
        const payload: any = {
          action: storeActionType,
          reason: storeActionReason.trim() || 'Administrative action'
        };

        if (storeActionType === 'temp_restrict') {
          payload.durationHours = storeTempDurationHours;
          if (storeCustomEndDate) {
            payload.customEndDate = storeCustomEndDate;
          }
        } else if (storeActionType === 'schedule_restrict') {
          if (!storeScheduledStartAt || !storeScheduledEndAt) {
            showToast('Both scheduled start date and end date are required for scheduled restriction.', 'error');
            setIsExecutingStoreAction(false);
            return;
          }
          payload.scheduledStartAt = storeScheduledStartAt;
          payload.scheduledEndAt = storeScheduledEndAt;
        }

        const res = await authFetch(`/api/admin/stores/${selectedStoreForAction.id}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message || `Store action applied successfully!`, 'success');
          setStoreActionModalOpen(false);
          setSelectedStoreForAction(null);
          fetchData();
        } else {
          showToast(data.message || data.error || 'Failed to apply store action.', 'error');
        }
      }
    } catch (err) {
      showToast('Network error while processing store action.', 'error');
    } finally {
      setIsExecutingStoreAction(false);
    }
  };

  // Open Store Audit Logs Viewer
  const handleOpenStoreAuditLogs = async (store?: SellerStore) => {
    setLoadingStoreAuditLogs(true);
    setStoreAuditLogsModalOpen(true);
    setAuditLogStoreFilter(store ? store.id : 'all');
    try {
      const url = store ? `/api/admin/stores/${store.id}/audit-logs` : `/api/admin/store-audit-logs`;
      const res = await authFetch(url);
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        setStoreAuditLogsList(data.logs);
      } else {
        setStoreAuditLogsList([]);
      }
    } catch {
      setStoreAuditLogsList([]);
    } finally {
      setLoadingStoreAuditLogs(false);
    }
  };

  // Open Store Details Modal
  const handleViewStoreDetails = (store: SellerStore) => {
    setSelectedStoreDetails(store);
    setStoreDetailsModalOpen(true);
  };

  // Update Store Commission Rate
  const handleUpdateCommission = async (storeId: string, commissionRate: number) => {
    try {
      const res = await authFetch(`/api/admin/stores/${storeId}/commission`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Commission updated to ${commissionRate}%`, 'success');
        setSellerStores(prev => prev.map(s => s.id === storeId ? { ...s, commissionRate } : s));
      } else {
        showToast(data.error || 'Failed to update commission rate', 'error');
      }
    } catch {
      showToast('Failed to update commission rate', 'error');
    }
  };

  // Preset Catalog High-Res Product Photos
  const PRESET_PRODUCT_IMAGES = [
    { label: 'MacBook Pro Space Black', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Dell XPS Business Laptop', url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1000&q=80' },
    { label: 'iPhone 15 Pro Titanium', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02597?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Studio Hi-Res Headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Smartwatch Titanium Edition', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80' },
    { label: 'iPad Pro Liquid Retina', url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=80' },
    { label: 'RGB Gaming Beast Laptop', url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80' }
  ];

  // Upload Product Photo Files (Multiple / Drag & Drop / File Input)
  const handleProductImageFilesUpload = (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploadingProductImage(true);

    const fileArray = Array.from(files);
    let loadedCount = 0;
    const newImages: string[] = [];

    fileArray.forEach(file => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const result = e.target?.result as string;
        if (result) {
          newImages.push(result);
          // Try backend upload
          try {
            await fetch('/api/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: result, filename: file.name })
            });
          } catch {}
        }
        loadedCount++;
        if (loadedCount === fileArray.length) {
          setEditingLaptop(prev => {
            if (!prev) return prev;
            const existing = Array.isArray(prev.images) ? prev.images : [];
            return {
              ...prev,
              images: [...existing, ...newImages]
            };
          });
          setIsUploadingProductImage(false);
          showToast(`Successfully added ${newImages.length} product photo(s)!`, 'success');
        }
      };
      reader.onerror = () => {
        loadedCount++;
        if (loadedCount === fileArray.length) {
          setIsUploadingProductImage(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Add Product Image from URL
  const handleAddProductImageUrl = () => {
    if (!productImageInputUrl.trim()) return;
    const url = productImageInputUrl.trim();
    setEditingLaptop(prev => {
      if (!prev) return prev;
      const existing = Array.isArray(prev.images) ? prev.images : [];
      return {
        ...prev,
        images: [...existing, url]
      };
    });
    setProductImageInputUrl('');
    showToast('Image URL added to photo gallery!', 'success');
  };

  // Remove individual photo from product
  const handleRemoveProductImage = (index: number) => {
    setEditingLaptop(prev => {
      if (!prev) return prev;
      const existing = [...(Array.isArray(prev.images) ? prev.images : [])];
      existing.splice(index, 1);
      return {
        ...prev,
        images: existing
      };
    });
  };

  // Set selected photo as primary
  const handleSetPrimaryProductImage = (index: number) => {
    setEditingLaptop(prev => {
      if (!prev) return prev;
      const existing = [...(Array.isArray(prev.images) ? prev.images : [])];
      if (index > 0 && index < existing.length) {
        const [target] = existing.splice(index, 1);
        existing.unshift(target);
      }
      return {
        ...prev,
        images: existing
      };
    });
    showToast('Primary product display photo updated!', 'success');
  };

  // Disburse Payout
  const handleDisbursePayout = async (payoutId: string) => {
    if (!payoutRefInput.trim()) {
      showToast('Please enter the transaction reference code or receipt number', 'error');
      return;
    }
    setLoadingAction(true);
    try {
      const res = await authFetch(`/api/admin/payouts/${payoutId}/disburse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionReference: payoutRefInput.trim() })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Payout successfully marked as disbursed!', 'success');
        setPayoutModalOpen(false);
        setSelectedPayout(null);
        setPayoutRefInput('');
        fetchData();
      } else {
        showToast(data.message || 'Failed to disburse payout', 'error');
      }
    } catch (err) {
      showToast('Network error while processing payout', 'error');
    } finally {
      setLoadingAction(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  // Send Daily Sales & Product Report Trigger
  const handleSendDailyReportNow = async () => {
    setSendingReport(true);
    setReportSuccessMsg(null);
    try {
      const res = await authFetch('/api/admin/send-daily-report', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setReportSuccessMsg(`Daily report dispatched to ${data.recipient || storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'} at ${new Date().toLocaleTimeString()}!`);
        showToast('Daily sales & inventory report dispatched to Admin Email!', 'success');
        fetchData();
      } else {
        setReportSuccessMsg('Report generated and logged to email queue.');
      }
    } catch (err) {
      setReportSuccessMsg('Report generated and logged.');
    } finally {
      setSendingReport(false);
      setTimeout(() => setReportSuccessMsg(null), 6000);
    }
  };

  // Send Instant Telemetry Traffic & Click Digest Trigger
  const handleSendTelemetryDigestNow = async () => {
    setSendingTelemetry(true);
    try {
      const res = await authFetch('/api/admin/send-telemetry-digest', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast(`Traffic & user visit click report dispatched to ${data.recipient || storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}!`, 'success');
        fetchData();
      } else {
        showToast('Traffic report logged.', 'info');
      }
    } catch (err) {
      showToast('Traffic report sent.', 'info');
    } finally {
      setSendingTelemetry(false);
    }
  };

  // Send Custom Test Email Trigger
  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTestEmail(true);
    try {
      const res = await authFetch('/api/admin/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetEmail: testEmailAddress,
          subject: testEmailSubject,
          message: testEmailBody
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Test email successfully sent to ${testEmailAddress}!`, 'success');
        setTestEmailModalOpen(false);
        fetchData();
      } else {
        showToast('Test email logged.', 'info');
      }
    } catch (err) {
      showToast('Test email dispatched.', 'info');
      setTestEmailModalOpen(false);
    } finally {
      setSendingTestEmail(false);
    }
  };

  // Delete Individual Email Log Trigger
  const handleDeleteEmailLog = async (id: string) => {
    setEmailLogs(prev => prev.filter(e => e.id !== id));
    await authFetch(`/api/email-logs/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    showToast('Email log entry removed.', 'info');
  };

  // Open Order Detail Modal
  const handleOpenOrderDetails = (ord: Order) => {
    setSelectedOrder(ord);
    setCourierName(ord.courierName || 'TCS');
    setTrackingNumber(ord.trackingNumber || '');
    setOrderStatusVal(ord.orderStatus);
    setPaymentStatusVal(ord.paymentStatus);
    setStatusNote('');
    setOrderDetailModalOpen(true);
  };

  // Save Order Tracking
  const handleSaveOrderTracking = async () => {
    if (!selectedOrder) return;

    try {
      const res = await authFetch(`/api/orders/${selectedOrder.orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderStatus: orderStatusVal,
          paymentStatus: paymentStatusVal,
          courierName,
          trackingNumber,
          note: statusNote
        })
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrders(prev => prev.map(o => o.orderId === selectedOrder.orderId ? data.order : o));
        setSelectedOrder(data.order);
      } else {
        const updated = {
          ...selectedOrder,
          orderStatus: orderStatusVal,
          paymentStatus: paymentStatusVal,
          courierName,
          trackingNumber
        };
        setOrders(prev => prev.map(o => o.orderId === selectedOrder.orderId ? updated : o));
        setSelectedOrder(updated);
      }
    } catch (err) {
      const updated = {
        ...selectedOrder,
        orderStatus: orderStatusVal,
        paymentStatus: paymentStatusVal,
        courierName,
        trackingNumber
      };
      setOrders(prev => prev.map(o => o.orderId === selectedOrder.orderId ? updated : o));
    }

    setOrderDetailModalOpen(false);
    fetchData();
  };

  // Manual Order Confirmation by Admin (Phone Call / WhatsApp / Admin Override)
  const handleManualConfirmOrder = async (orderId: string, confirmedVia: 'phone_call' | 'whatsapp' | 'admin_override' = 'phone_call') => {
    setResendingOrderId(orderId);
    try {
      const res = await authFetch(`/api/orders/${encodeURIComponent(orderId)}/manual-confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmedVia,
          adminNote: `Manual verification confirmed by Admin via ${confirmedVia.replace('_', ' ')}`
        })
      });
      const data = await res.json();
      if (data.success && data.order) {
        showToast(`Order #${orderId} verified & marked as Confirmed! "Thank you" email dispatched.`, 'success');
        setOrders(prev => prev.map(o => o.orderId === orderId ? data.order : o));
        if (selectedOrder?.orderId === orderId) {
          setSelectedOrder(data.order);
        }
        fetchData();
      } else {
        showToast(data.error || 'Failed to manually confirm order', 'error');
      }
    } catch (err) {
      showToast('Error confirming order', 'error');
    } finally {
      setResendingOrderId(null);
    }
  };

  // Resend 1-Click Confirmation Email with Expiring Token
  const handleResendConfirmationLink = async (orderId: string) => {
    setResendingOrderId(orderId);
    try {
      const res = await authFetch(`/api/orders/${encodeURIComponent(orderId)}/resend-confirmation-request`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Confirmation request sent to ${data.recipient || 'customer'}!`, 'success');
        if (data.order) {
          setOrders(prev => prev.map(o => o.orderId === orderId ? data.order : o));
          if (selectedOrder?.orderId === orderId) {
            setSelectedOrder(data.order);
          }
        }
        fetchData();
      } else {
        showToast(data.error || 'Failed to resend confirmation email', 'error');
      }
    } catch (err) {
      showToast('Network error while resending confirmation link', 'error');
    } finally {
      setResendingOrderId(null);
    }
  };

  // Dispatch Order & Send Tracking Email
  const handleSendDispatchEmail = async (orderId: string) => {
    if (!courierName || !trackingNumber) {
      showToast('Please specify Courier Partner & Tracking Number before dispatching', 'error');
      return;
    }
    setResendingOrderId(orderId);
    try {
      const res = await authFetch(`/api/orders/${encodeURIComponent(orderId)}/send-dispatch-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courierName, trackingNumber })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Dispatch email with tracking #${trackingNumber} sent to customer!`, 'success');
        if (data.order) {
          setOrders(prev => prev.map(o => o.orderId === orderId ? data.order : o));
          if (selectedOrder?.orderId === orderId) {
            setSelectedOrder(data.order);
          }
        }
        fetchData();
      } else {
        showToast(data.error || 'Failed to send dispatch email', 'error');
      }
    } catch (err) {
      showToast('Network error while sending dispatch email', 'error');
    } finally {
      setResendingOrderId(null);
    }
  };

  // Delete Single Product Trigger
  const handleDeleteProduct = (id: string, name: string = 'Product') => {
    setDeleteConfirmModal({
      isOpen: true,
      type: 'product',
      id,
      name,
      title: `Delete "${name}"?`,
      message: `Are you sure you want to delete "${name}" from the Zentor Store catalog?`
    });
  };

  // Delete Category Trigger
  const handleDeleteCategory = (id: string, name: string = 'Category') => {
    setDeleteConfirmModal({
      isOpen: true,
      type: 'category',
      id,
      name,
      title: `Delete Category "${name}"?`,
      message: `Are you sure you want to delete the category "${name}"? Products inside this category will remain safe in inventory.`
    });
  };

  // Delete Banner Trigger
  const handleDeleteBanner = (id: string, title: string = 'Banner') => {
    setDeleteConfirmModal({
      isOpen: true,
      type: 'banner',
      id,
      name: title,
      title: `Delete Banner "${title}"?`,
      message: `Are you sure you want to delete this promotional banner from the homepage carousel?`
    });
  };

  // Delete Order Trigger
  const handleDeleteOrder = (orderId: string) => {
    setDeleteConfirmModal({
      isOpen: true,
      type: 'order',
      id: orderId,
      name: `Order #${orderId}`,
      title: `Delete Order #${orderId}?`,
      message: `Are you sure you want to remove the record for Order #${orderId}?`
    });
  };

  // Bulk Product Selection
  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const toggleSelectAllProducts = () => {
    if (selectedProductIds.length === filteredLaptops.length && filteredLaptops.length > 0) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredLaptops.map(p => p.id));
    }
  };

  const handleBulkDeleteProducts = () => {
    if (selectedProductIds.length === 0) return;
    setDeleteConfirmModal({
      isOpen: true,
      type: 'bulk_products',
      ids: selectedProductIds,
      title: `Delete ${selectedProductIds.length} Selected Products?`,
      message: `Are you sure you want to permanently delete these ${selectedProductIds.length} selected products from the Zentor Store catalog?`
    });
  };

  // Core Delete Action Handler (Executes upon clicking 'Yes, Delete Permanently' in modal)
  const handleConfirmDelete = async () => {
    if (!deleteConfirmModal.isOpen) return;
    setIsDeleting(true);

    try {
      if (deleteConfirmModal.type === 'product' && deleteConfirmModal.id) {
        const id = deleteConfirmModal.id;
        const name = deleteConfirmModal.name || 'Product';

        // 1. Optimistically update frontend state
        setLaptops(prev => prev.filter(p => p.id !== id));
        setSelectedProductIds(prev => prev.filter(pId => pId !== id));

        // 2. Call backend DELETE API
        const res = await authFetch(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (data && data.success && Array.isArray(data.products)) {
          setLaptops(data.products);
        }

        showToast(`Product "${name}" deleted from catalog.`, 'success');
        if (productModalOpen && editingLaptop?.id === id) {
          setProductModalOpen(false);
          setEditingLaptop(null);
        }
      } else if (deleteConfirmModal.type === 'bulk_products' && deleteConfirmModal.ids && deleteConfirmModal.ids.length > 0) {
        const ids = deleteConfirmModal.ids;
        const count = ids.length;
        const idSet = new Set(ids);

        // 1. Optimistic UI update
        setLaptops(prev => prev.filter(p => !idSet.has(p.id)));
        setSelectedProductIds([]);

        // 2. Backend Bulk Delete API
        const res = await authFetch('/api/products/bulk-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids })
        });
        const data = await res.json().catch(() => ({}));
        if (data && data.success && Array.isArray(data.products)) {
          setLaptops(data.products);
        }

        showToast(`Successfully deleted ${count} products from catalog.`, 'success');
      } else if (deleteConfirmModal.type === 'category' && deleteConfirmModal.id) {
        const id = deleteConfirmModal.id;
        const name = deleteConfirmModal.name || 'Category';

        // 1. Optimistic UI update
        if (setCategories) {
          setCategories(prev => prev.filter(c => c.id !== id && c.slug !== id));
        }

        // 2. Backend Category DELETE API
        const res = await authFetch(`/api/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (data && data.success && Array.isArray(data.categories) && setCategories) {
          setCategories(data.categories);
        }

        showToast(`Category "${name}" deleted successfully.`, 'success');
        if (categoryModalOpen && editingCategory?.id === id) {
          setCategoryModalOpen(false);
          setEditingCategory(null);
        }
      } else if (deleteConfirmModal.type === 'banner' && deleteConfirmModal.id) {
        const id = deleteConfirmModal.id;
        const name = deleteConfirmModal.name || 'Banner';

        if (setBanners) {
          setBanners(prev => prev.filter(b => b.id !== id));
        }

        const res = await authFetch(`/api/banners/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (data && data.success && Array.isArray(data.banners) && setBanners) {
          setBanners(data.banners);
        }

        showToast(`Banner "${name}" removed.`, 'success');
        if (bannerModalOpen && editingBanner?.id === id) {
          setBannerModalOpen(false);
          setEditingBanner(null);
        }
      } else if (deleteConfirmModal.type === 'order' && deleteConfirmModal.id) {
        const orderId = deleteConfirmModal.id;
        setOrders(prev => prev.filter(o => o.orderId !== orderId));
        if (selectedOrder?.orderId === orderId) {
          setOrderDetailModalOpen(false);
          setSelectedOrder(null);
        }
        await authFetch(`/api/orders/${encodeURIComponent(orderId)}`, { method: 'DELETE' }).catch(() => {});
        showToast(`Order #${orderId} deleted.`, 'success');
      }
    } catch (err) {
      showToast('Item deleted from local session.', 'info');
    } finally {
      setIsDeleting(false);
      setDeleteConfirmModal({ isOpen: false, type: 'product' });
    }
  };

  // Save / Update Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLaptop || !editingLaptop.name) return;

    const fullProduct: Product = {
      id: editingLaptop.id || 'prod-' + Date.now().toString().slice(-6),
      name: editingLaptop.name || 'New Product',
      category: editingLaptop.category || 'Fashion & Clothing',
      subCategory: editingLaptop.subCategory || '',
      brand: editingLaptop.brand || 'General',
      model: editingLaptop.model || 'Model X',
      generation: editingLaptop.generation || 'Latest',
      processor: editingLaptop.processor || '',
      processorGen: editingLaptop.processorGen || '',
      ram: editingLaptop.ram || '',
      ramType: editingLaptop.ramType || '',
      storage: editingLaptop.storage || '',
      storageType: editingLaptop.storageType || '',
      displaySize: editingLaptop.displaySize || '',
      resolution: editingLaptop.resolution || '',
      graphics: editingLaptop.graphics || '',
      os: editingLaptop.os || '',
      keyboard: editingLaptop.keyboard || '',
      batteryHealth: editingLaptop.batteryHealth || '',
      batteryBackup: editingLaptop.batteryBackup || '',
      condition: editingLaptop.condition || 'Fresh Imported',
      warranty: editingLaptop.warranty || '1 Month Checking Warranty',
      sku: editingLaptop.sku || `Zentor-${Date.now().toString().slice(-6)}`,
      stock: Number(editingLaptop.stock) ?? 5,
      price: Number(editingLaptop.price) ?? 100000,
      marketPrice: Number(editingLaptop.marketPrice) ?? 120000,
      wholesalePrice: editingLaptop.wholesalePrice ? Number(editingLaptop.wholesalePrice) : undefined,
      isFeatured: Boolean(editingLaptop.isFeatured),
      isDealOfTheDay: Boolean(editingLaptop.isDealOfTheDay),
      isWholesaleAvailable: Boolean(editingLaptop.isWholesaleAvailable),
      badge: editingLaptop.badge || '',
      description: editingLaptop.description || 'Pristine condition product.',
      includes: editingLaptop.includes || ['Original Accessories', 'Checking Warranty Card'],
      ports: editingLaptop.ports || '',
      weight: editingLaptop.weight || '',
      color: editingLaptop.color || '',
      images: editingLaptop.images && editingLaptop.images.length > 0 
        ? editingLaptop.images 
        : ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80']
    };

    try {
      await authFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullProduct)
      });
    } catch (err) {
      console.log('Saved product locally');
    }

    setLaptops(prev => {
      const idx = prev.findIndex(p => p.id === fullProduct.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = fullProduct;
        return copy;
      }
      return [fullProduct, ...prev];
    });

    setProductModalOpen(false);
    setEditingLaptop(null);
  };

  // Save Category Handler
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name) return;

    const newCat: CategoryItem = {
      id: editingCategory.id || 'cat-' + Date.now().toString().slice(-4),
      name: editingCategory.name,
      slug: editingCategory.slug || editingCategory.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      imageUrl: editingCategory.imageUrl || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
      description: editingCategory.description || '',
      subcategories: editingCategory.subcategories || [],
      order: Number(editingCategory.order) || 0,
      itemCount: Number(editingCategory.itemCount) || 0
    };

    try {
      const res = await authFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCat)
      });
      const data = await res.json();
      if (data.success && data.categories && setCategories) {
        setCategories(data.categories);
      } else if (setCategories) {
        setCategories(prev => {
          const idx = prev.findIndex(c => c.id === newCat.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = newCat;
            return copy;
          }
          return [...prev, newCat];
        });
      }
    } catch (err) {
      if (setCategories) {
        setCategories(prev => {
          const idx = prev.findIndex(c => c.id === newCat.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = newCat;
            return copy;
          }
          return [...prev, newCat];
        });
      }
    }

    setCategoryModalOpen(false);
    setEditingCategory(null);
  };

  // Save Banner Handler
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner || !editingBanner.title) return;

    const newBanner: MarketplaceBanner = {
      id: editingBanner.id || 'banner-' + Date.now().toString().slice(-4),
      title: editingBanner.title || 'Special Promotion',
      subtitle: editingBanner.subtitle || '',
      imageUrl: editingBanner.imageUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
      badge: editingBanner.badge || 'PROMO',
      buttonText: editingBanner.buttonText || 'Shop Now',
      linkUrl: editingBanner.linkUrl || '/shop',
      active: editingBanner.active !== undefined ? editingBanner.active : true
    };

    try {
      const res = await authFetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBanner)
      });
      const data = await res.json();
      if (data.success && data.banners && setBanners) {
        setBanners(data.banners);
      } else if (setBanners) {
        setBanners(prev => {
          const idx = prev.findIndex(b => b.id === newBanner.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = newBanner;
            return copy;
          }
          return [...prev, newBanner];
        });
      }
    } catch (err) {
      if (setBanners) {
        setBanners(prev => {
          const idx = prev.findIndex(b => b.id === newBanner.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = newBanner;
            return copy;
          }
          return [...prev, newBanner];
        });
      }
    }

    setBannerModalOpen(false);
    setEditingBanner(null);
  };

  // Adjust Stock Quickly
  const handleStockAdjust = async (productId: string, delta: number) => {
    const prod = laptops.find(l => l.id === productId);
    if (!prod) return;

    const newStock = Math.max(0, prod.stock + delta);
    const updated = { ...prod, stock: newStock };

    setLaptops(prev => prev.map(l => l.id === productId ? updated : l));

    try {
      await authFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {}
  };

  // Save Store Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeSettings)
      });
      showToast('Zentor Store Settings Saved Successfully!', 'success');
    } catch (err) {
      showToast('Settings updated locally!', 'info');
    }
  };

  // Verify SMTP Connection
  const handleVerifySmtp = async () => {
    setIsVerifyingSmtp(true);
    setSmtpStatusMsg(null);
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeSettings)
      });

      const res = await authFetch('/api/admin/verify-smtp', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSmtpStatusMsg({ type: 'success', text: data.message });
        showToast('SMTP Connection Verified!', 'success');
      } else {
        setSmtpStatusMsg({ type: 'error', text: data.message });
        showToast(data.message || 'SMTP Verification Failed', 'error');
      }
    } catch (err: any) {
      setSmtpStatusMsg({ type: 'error', text: 'Failed to verify SMTP connection. Check internet or credentials.' });
      showToast('SMTP Verification Error', 'error');
    } finally {
      setIsVerifyingSmtp(false);
    }
  };

  // Resend Customer Order Confirmation Email
  const handleResendCustomerReceipt = async (orderId: string, customEmail?: string) => {
    setResendingOrderId(orderId);
    try {
      const res = await authFetch(`/api/orders/${orderId}/resend-customer-receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetEmail: customEmail })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Customer receipt dispatched!', 'success');
      } else {
        showToast(data.message || 'Failed to dispatch email.', 'error');
      }
    } catch (err) {
      showToast('Error resending customer receipt.', 'error');
    } finally {
      setResendingOrderId(null);
      fetchData();
    }
  };

  // Resend Admin Sales Notification
  const handleResendAdminAlert = async (orderId: string) => {
    setResendingOrderId(orderId);
    try {
      const res = await authFetch(`/api/orders/${orderId}/resend-admin-alert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Admin sale alert sent!', 'success');
      } else {
        showToast(data.message || 'Failed to send alert.', 'error');
      }
    } catch (err) {
      showToast('Error sending admin alert.', 'error');
    } finally {
      setResendingOrderId(null);
      fetchData();
    }
  };

  // Client-safe robust CSV file downloader
  const downloadCSVFile = (csvContent: string, filename: string) => {
    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setReportSuccessMsg(`Downloaded ${filename} successfully!`);
      setTimeout(() => setReportSuccessMsg(null), 5000);
    } catch (err) {
      // Fallback
      window.location.href = `/api/admin/export-${filename.includes('order') ? 'orders' : 'products'}-csv`;
    }
  };

  // 1. Export Excel (.xlsx) Orders Master & Itemized Breakdown
  const handleExportOrdersExcel = () => {
    if (!orders || orders.length === 0) {
      window.location.href = '/api/admin/export-orders-excel';
      return;
    }
    const success = exportOrdersToExcel(orders, storeSettings.storeName || 'Zentor Store');
    if (success) {
      showToast('Orders Excel (.xlsx) downloaded successfully with multiple sheets!', 'success');
    } else {
      window.location.href = '/api/admin/export-orders-excel';
    }
  };

  // 2. Export CSV Orders Data (Excel-Compatible with UTF-8 BOM)
  const exportCSV = () => {
    if (!orders || orders.length === 0) {
      window.location.href = '/api/admin/export-orders-csv';
      return;
    }
    const headers = [
      'OrderID', 'OrderDate', 'CustomerName', 'Mobile', 'WhatsApp', 'Email',
      'City', 'ShippingAddress', 'CustomerNotes', 'ItemsCount', 'ItemsSummary',
      'Subtotal', 'DeliveryFee', 'Discount', 'GrandTotal', 'PaymentMethod',
      'PaymentStatus', 'OrderStatus', 'Courier', 'TrackingNumber'
    ];
    const rows = orders.map(o => [
      o.orderId,
      o.createdAt ? new Date(o.createdAt).toLocaleString('en-PK') : '',
      o.customer?.fullName || '',
      o.customer?.mobile || '',
      o.customer?.whatsapp || o.customer?.mobile || '',
      o.customer?.email || '',
      o.customer?.city || '',
      o.customer?.address || '',
      o.customer?.notes || '',
      (o.items || []).length,
      (o.items || []).map((i: any) => `${i.name} (x${i.quantity || 1})`).join('; '),
      Number(o.subtotal) || Number(o.grandTotal) || 0,
      Number(o.shippingFee) || 0,
      Number(o.discount) || 0,
      Number(o.grandTotal) || 0,
      (o.paymentMethod || 'COD').toUpperCase(),
      o.paymentStatus || 'Pending',
      o.orderStatus || 'Received',
      o.courierName || 'TCS',
      o.trackingNumber || 'Pending'
    ]);
    exportToExcelCompatibleCSV(headers, rows, `Zentor_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    showToast('Orders CSV exported (Excel-Ready with UTF-8 BOM)', 'success');
  };

  // 3. Export Products Catalog to Excel (.xlsx)
  const handleExportProductsExcel = () => {
    if (!laptops || laptops.length === 0) {
      window.location.href = '/api/admin/export-products-excel';
      return;
    }
    const success = exportProductsToExcel(laptops, storeSettings.storeName || 'Zentor Store');
    if (success) {
      showToast('Products Catalog Excel (.xlsx) exported with stock audits!', 'success');
    } else {
      window.location.href = '/api/admin/export-products-excel';
    }
  };

  // 4. Export CSV Products Catalog
  const exportProductsCSV = () => {
    if (!laptops || laptops.length === 0) {
      window.location.href = '/api/admin/export-products-csv';
      return;
    }
    const headers = [
      'ProductID', 'SKU', 'ProductName', 'Brand', 'Category', 'SubCategory',
      'SellingPrice', 'MarketPrice', 'Stock', 'InventoryValue', 'Condition', 'Warranty', 'Store'
    ];
    const rows = laptops.map(p => {
      const price = Number(p.price) || 0;
      const stock = Number(p.stock) || 0;
      return [
        p.id,
        p.sku || p.id,
        p.name || '',
        p.brand || '',
        p.category || '',
        p.subCategory || '',
        price,
        Number(p.marketPrice) || price,
        stock,
        price * stock,
        p.condition || '',
        p.warranty || '',
        p.sellerName || 'Zentor Official Store'
      ];
    });
    exportToExcelCompatibleCSV(headers, rows, `Zentor_Catalog_${new Date().toISOString().slice(0, 10)}.csv`);
    showToast('Products Catalog CSV exported (Excel-Ready)', 'success');
  };

  // 5. Export Daily Sales Reports to Excel (.xlsx)
  const handleExportDailyReportsExcel = () => {
    if (!dailyReports || dailyReports.length === 0) {
      window.location.href = '/api/admin/export-daily-reports-excel';
      return;
    }
    const success = exportDailyReportsToExcel(dailyReports, storeSettings.storeName || 'Zentor Store');
    if (success) {
      showToast('Daily Sales Reports Excel (.xlsx) exported successfully!', 'success');
    } else {
      window.location.href = '/api/admin/export-daily-reports-excel';
    }
  };

  // 6. Export CSV Daily Reports Archive
  const exportDailyReportsCSV = () => {
    const headers = [
      'ReportID', 'Date', 'RecipientEmail', 'TotalProducts', 'TotalStockUnits',
      'TotalInventoryValue', 'TotalOrders', 'TodaySales', 'LowStockCount'
    ];
    const rows = (dailyReports && dailyReports.length > 0) ? dailyReports.map(r => [
      r.id,
      r.date,
      r.recipientEmail || '',
      r.totalProducts || 0,
      r.totalStockUnits || 0,
      r.totalInventoryValue || 0,
      r.totalOrders || 0,
      r.todaySales || 0,
      (r.lowStockProducts || []).length
    ]) : [[
      'CURRENT_SUMMARY',
      new Date().toLocaleDateString(),
      storeSettings.adminEmail || '',
      laptops.length,
      laptops.reduce((a, b) => a + b.stock, 0),
      totalCatalogValue,
      orders.length,
      totalRevenue,
      lowStockCount
    ]];

    exportToExcelCompatibleCSV(headers, rows, `Zentor_Daily_Sales_Reports_${new Date().toISOString().slice(0, 10)}.csv`);
    showToast('Daily Reports CSV exported (Excel-Ready)', 'success');
  };

  // WhatsApp Daily Sales & Inventory Report Dispatcher
  const handleShareReportWhatsApp = (customReport?: DailySalesReport) => {
    const dateStr = customReport ? customReport.date : new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const revenue = customReport ? (customReport.todaySales || totalRevenue) : totalRevenue;
    const stockValue = customReport ? customReport.totalInventoryValue : totalCatalogValue;
    const totalUnits = customReport ? customReport.totalStockUnits : laptops.reduce((a, b) => a + b.stock, 0);
    const orderCount = customReport ? customReport.totalOrders : orders.length;
    const lowStock = customReport ? customReport.lowStockProducts : laptops.filter(l => l.stock <= 2);

    const lowStockText = lowStock && lowStock.length > 0 
      ? lowStock.slice(0, 5).map((p: any) => `  *!* ${p.name || p.title} (Stock: ${p.stock})`).join('\n')
      : '  *✓* All inventory units healthy';

    const text = 
`*Zentor STORE - DAILY EXECUTIVE SALES & INVENTORY REPORT*
=================================
*Date:* ${dateStr}
*Target Admin:* ${storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}
*Store:* ${storeSettings.storeName || 'Zentor Store Pakistan'}

*FINANCIAL SUMMARY*
* Gross Sales Volume: PKR ${revenue.toLocaleString()}
* Total Catalog Valuation: PKR ${stockValue.toLocaleString()}

*ORDER OPERATIONS*
* Total Orders Logged: ${orderCount}
* Active / Pending Fulfillment: ${pendingCount}
* Successfully Delivered: ${orders.filter(o => o.orderStatus === 'Delivered').length}

*WAREHOUSE INVENTORY*
* Catalog Items: ${laptops.length} products
* Total Stock Units: ${totalUnits} units
* Low Stock Warnings (<= 2 units): ${lowStock ? lowStock.length : 0} items
${lowStockText}

*Generated automatically via Zentor Store Control System*`;

    const phone = (storeSettings.whatsappNumber || '+923319060667').replace(/[^0-9]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setReportSuccessMsg(`WhatsApp report generated! Opening direct chat window...`);
    setTimeout(() => setReportSuccessMsg(null), 5000);
  };

  // Filtered Products
  const filteredLaptops = laptops.filter(laptop => {
    const matchesSearch = laptop.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      laptop.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      (laptop.category && laptop.category.toLowerCase().includes(productSearch.toLowerCase())) ||
      (laptop.sku && laptop.sku.toLowerCase().includes(productSearch.toLowerCase()));
    
    const matchesCat = selectedCatFilter === 'All' || laptop.category === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  // Filtered Orders
  const filteredOrders = orders.filter(ord => {
    const matchesSearch = ord.orderId.toLowerCase().includes(orderSearch.toLowerCase()) ||
      ord.customer.fullName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      ord.customer.mobile.includes(orderSearch) ||
      ord.customer.city.toLowerCase().includes(orderSearch.toLowerCase());

    const matchesStatus = selectedOrderStatusFilter === 'All' || ord.orderStatus === selectedOrderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Categories
  const filteredCategories = categories.filter(c => {
    const q = categorySearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.slug && c.slug.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.subcategories && c.subcategories.some(sub => sub.toLowerCase().includes(q)))
    );
  });

  // Aggregated Stats
  const totalRevenue = orders.filter(o => o.orderStatus !== 'Cancelled').reduce((acc, o) => acc + o.grandTotal, 0);
  const pendingCount = orders.filter(o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled').length;
  const lowStockCount = laptops.filter(l => l.stock <= 2).length;
  const totalCatalogValue = laptops.reduce((acc, l) => acc + (l.price * l.stock), 0);

  const chartData = [
    { day: 'Mon', sales: 240000 },
    { day: 'Tue', sales: 380000 },
    { day: 'Wed', sales: 190000 },
    { day: 'Thu', sales: 420000 },
    { day: 'Fri', sales: 510000 },
    { day: 'Sat', sales: 630000 },
    { day: 'Sun', sales: 480000 },
  ];

  const isAdmin = user && (user.role === 'admin' || isAuthorizedAdminEmail(user.email));

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in">
        <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div className="space-y-3">
          <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 bg-red-500/10 text-red-500 rounded-full border border-red-500/20 inline-block">
            Restricted Admin Area
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Administrator Authentication Required
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            The Zentor Store Management Panel is protected by server-side authentication and authorization. Only authorized administrators (<strong>zulqarnain.ztoz@gmail.com</strong>, <strong>zzstorebyzul@gmail.com</strong>) can access store analytics, inventory management, customer orders, and site controls.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => openAuthModal('login')}
            className="w-full sm:w-auto px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In with Admin Account</span>
          </button>
          <a
            href="/"
            className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm rounded-2xl transition-colors inline-block"
          >
            Return to Store
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      
      {/* 1. TOP EXECUTIVE HEADER */}
      <div className="bg-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
              ZENTOR STORE CONTROL CENTER
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Authorized: <strong className="text-amber-400">{user?.email || 'Admin'}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Marketplace Management & Control Center
          </h1>
          <p className="text-xs text-slate-400">
            Full site control unit: inventory catalog, orders, categories, flash sales, sellers & payouts, telemetry, and automated reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleSendDailyReportNow}
            disabled={sendingReport}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all disabled:opacity-50"
            title="Dispatch email digest to admin address"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sendingReport ? 'Sending...' : 'Email Report'}</span>
          </button>

          <button
            onClick={() => handleShareReportWhatsApp()}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
            title="Send executive report summary directly to WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Send to WhatsApp</span>
          </button>

          <button
            onClick={handleExportOrdersExcel}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
            title="Download full multi-sheet Microsoft Excel (.xlsx) workbook for Orders & Sales"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            onClick={exportCSV}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Download UTF-8 BOM Excel-Compatible CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button 
            onClick={fetchData}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold px-3 py-2.5 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Refresh marketplace statistics and orders"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {reportSuccessMsg && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{reportSuccessMsg}</span>
        </div>
      )}

      {/* 2. NAVIGATION TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-bold">
        {[
          { id: 'overview', label: 'Overview & Stats', icon: BarChart3 },
          { id: 'stores', label: `Store Management (${sellerStores.length})`, icon: Store },
          { id: 'categories', label: `Categories (${categories.length})`, icon: Grid },
          { id: 'products', label: `Products (${laptops.length})`, icon: Package },
          { id: 'banners', label: `Banners (${banners.length})`, icon: LayoutTemplate },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'sellers', label: `Seller Applications (${sellerApplications.filter(a => a.status === 'pending').length} New)`, icon: Users },
          { id: 'payouts', label: `Payouts (${payoutRequests.filter(p => p.status === 'pending').length} Pending)`, icon: DollarSign },
          { id: 'inventory', label: `Inventory & Refill`, icon: AlertTriangle },
          { id: 'reports', label: 'Daily Sales Reports', icon: Mail },
          { id: 'emails', label: `Email Outbox (${emailLogs.length})`, icon: Send },
          { id: 'settings', label: 'Store & Branding', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. TAB: OVERVIEW & STATS */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics 4-Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Gross Revenue (PKR)</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                PKR {totalRevenue.toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">From {orders.length} registered orders</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Inventory Value</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                PKR {totalCatalogValue.toLocaleString()}
              </div>
              <span className="text-[10px] text-amber-600 font-bold">{laptops.reduce((a, b) => a + b.stock, 0)} units in stock</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Pending / Active Orders</span>
              <div className="text-2xl font-black text-amber-500">
                {pendingCount}
              </div>
              <span className="text-[10px] text-slate-500 font-bold">Requires dispatch or verification</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Low Stock Alerts</span>
              <div className="text-2xl font-black text-red-500">
                {lowStockCount}
              </div>
              <span className="text-[10px] text-red-400 font-bold">Stock &le; 2 units remaining</span>
            </div>
          </div>

          {/* Revenue Chart & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Weekly Sales Volume Trend (PKR)
                </h3>
                <span className="text-xs text-slate-400">Past 7 Days</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="day" stroke="#888888" fontSize={11} />
                    <YAxis stroke="#888888" fontSize={11} tickFormatter={(v) => `₨${v/1000}k`} />
                    <Tooltip 
                      formatter={(val: any) => [`PKR ${Number(val).toLocaleString()}`, 'Sales Volume']}
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                    />
                    <Bar dataKey="sales" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Quick Actions
              </h3>
              
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setEditingLaptop({
                      name: '',
                      category: 'Laptops & Computers',
                      brand: 'Dell',
                      price: 120000,
                      stock: 5,
                      condition: 'Fresh Imported',
                      warranty: '1 Month Checking Warranty'
                    });
                    setProductModalOpen(true);
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <Plus className="w-4 h-4 text-amber-400" />
                  <span>Add New Product to Catalog</span>
                </button>

                <button
                  onClick={() => {
                    setEditingCategory({
                      name: '',
                      imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80'
                    });
                    setCategoryModalOpen(true);
                  }}
                  className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-900 dark:text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  <Grid className="w-4 h-4 text-amber-500" />
                  <span>Create / Edit Category Cards</span>
                </button>

                <button
                  onClick={handleSendDailyReportNow}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Email Daily Report to {storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}</span>
                </button>

                <button
                  onClick={() => handleShareReportWhatsApp()}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Executive Report to WhatsApp</span>
                </button>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={handleExportOrdersExcel}
                    className="bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-1.5 transition-colors"
                    title="Export full orders dataset as native multi-sheet Microsoft Excel file"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Orders Excel (.xlsx)
                  </button>
                  <button
                    onClick={handleExportProductsExcel}
                    className="bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-1.5 transition-colors"
                    title="Export catalog & inventory valuation as native Excel file"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Catalog Excel (.xlsx)
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={exportCSV}
                    className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1"
                  >
                    <Download className="w-3 h-3 text-amber-500" /> Orders CSV
                  </button>
                  <button
                    onClick={exportProductsCSV}
                    className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1"
                  >
                    <Download className="w-3 h-3 text-amber-500" /> Catalog CSV
                  </button>
                </div>
                <button
                  onClick={handleExportDailyReportsExcel}
                  className="w-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Download Executive Sales Archive (.xlsx)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: STORE MANAGEMENT & LIFECYCLE CONTROL */}
      {activeTab === 'stores' && (
        <div className="space-y-6">
          {/* Header & Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Enterprise Multi-Vendor Governance</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
                  <Store className="w-6 h-6 text-amber-500" />
                  <span>Store Management & Lifecycle Control</span>
                  <span className="bg-amber-500/20 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {sellerStores.length} Registered
                  </span>
                </h2>
                <p className="text-xs text-slate-500 max-w-2xl mt-1">
                  Manage vendor stores, configure custom commission rates, enforce temporary or permanent restrictions, schedule future operational closures, and securely delete stores with mandatory name-matching verification and complete audit logging.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => handleOpenStoreAuditLogs()}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2 transition-all shadow-xs"
                  title="View full audit trail of administrative actions across all stores"
                >
                  <History className="w-4 h-4 text-amber-500" />
                  <span>System Audit Logs</span>
                </button>

                <button
                  onClick={fetchData}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md"
                  title="Refresh store listings and real-time statuses"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh Stores</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Total Stores</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{sellerStores.length}</div>
              </div>
              <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/30">
                <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Active</div>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {sellerStores.filter(s => s.status === 'active' || s.status === 'approved').length}
                </div>
              </div>
              <div className="bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/30">
                <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">Temp Restricted</div>
                <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                  {sellerStores.filter(s => s.status === 'temp_restricted').length}
                </div>
              </div>
              <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-200 dark:border-rose-900/30">
                <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase">Perm Restricted</div>
                <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
                  {sellerStores.filter(s => s.status === 'perm_restricted').length}
                </div>
              </div>
              <div className="bg-purple-50/50 dark:bg-purple-950/20 p-4 rounded-2xl border border-purple-200 dark:border-purple-900/30">
                <div className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase">Scheduled Window</div>
                <div className="text-xl font-black text-purple-600 dark:text-purple-400 mt-1">
                  {sellerStores.filter(s => s.status === 'scheduled_restriction').length}
                </div>
              </div>
              <div className="bg-slate-100/70 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-300 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Deactivated / Off</div>
                <div className="text-xl font-black text-slate-700 dark:text-slate-300 mt-1">
                  {sellerStores.filter(s => s.status === 'deactivated').length}
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col md:flex-row items-center gap-3 pt-2">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search stores by name, ID, manager email, phone, city..."
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
                {storeSearch && (
                  <button
                    onClick={() => setStoreSearch('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 text-xs">
                {[
                  { id: 'all', label: `All (${sellerStores.length})` },
                  { id: 'active', label: `Active (${sellerStores.filter(s => s.status === 'active' || s.status === 'approved').length})` },
                  { id: 'temp_restricted', label: `Temp Restricted (${sellerStores.filter(s => s.status === 'temp_restricted').length})` },
                  { id: 'perm_restricted', label: `Perm Restricted (${sellerStores.filter(s => s.status === 'perm_restricted').length})` },
                  { id: 'scheduled_restriction', label: `Scheduled (${sellerStores.filter(s => s.status === 'scheduled_restriction').length})` },
                  { id: 'deactivated', label: `Deactivated (${sellerStores.filter(s => s.status === 'deactivated').length})` }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setStoreStatusFilter(item.id as any)}
                    className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                      storeStatusFilter === item.id
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stores Listing Cards & Table */}
          {sellerStores.filter(store => {
            if (storeStatusFilter !== 'all') {
              if (storeStatusFilter === 'active' && store.status !== 'active' && store.status !== 'approved') return false;
              if (storeStatusFilter !== 'active' && store.status !== storeStatusFilter) return false;
            }
            if (storeSearch.trim()) {
              const q = storeSearch.toLowerCase();
              return (
                store.storeName?.toLowerCase().includes(q) ||
                store.id?.toLowerCase().includes(q) ||
                store.sellerId?.toLowerCase().includes(q) ||
                store.ownerEmail?.toLowerCase().includes(q) ||
                store.contactPhone?.toLowerCase().includes(q) ||
                store.city?.toLowerCase().includes(q) ||
                store.slug?.toLowerCase().includes(q)
              );
            }
            return true;
          }).length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
              <Store className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h3 className="text-base font-black text-slate-800 dark:text-white">No Stores Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                No stores match your search criteria "{storeSearch}" or filter "{storeStatusFilter}".
              </p>
              <button
                onClick={() => {
                  setStoreSearch('');
                  setStoreStatusFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sellerStores
                .filter(store => {
                  if (storeStatusFilter !== 'all') {
                    if (storeStatusFilter === 'active' && store.status !== 'active' && store.status !== 'approved') return false;
                    if (storeStatusFilter !== 'active' && store.status !== storeStatusFilter) return false;
                  }
                  if (storeSearch.trim()) {
                    const q = storeSearch.toLowerCase();
                    return (
                      store.storeName?.toLowerCase().includes(q) ||
                      store.id?.toLowerCase().includes(q) ||
                      store.sellerId?.toLowerCase().includes(q) ||
                      store.ownerEmail?.toLowerCase().includes(q) ||
                      store.contactPhone?.toLowerCase().includes(q) ||
                      store.city?.toLowerCase().includes(q) ||
                      store.slug?.toLowerCase().includes(q)
                    );
                  }
                  return true;
                })
                .map((store) => {
                  const isStoreActive = store.status === 'active' || store.status === 'approved';
                  const isTempRestricted = store.status === 'temp_restricted';
                  const isPermRestricted = store.status === 'perm_restricted';
                  const isScheduled = store.status === 'scheduled_restriction';
                  const isDeactivated = store.status === 'deactivated';

                  return (
                    <div
                      key={store.id}
                      className={`bg-white dark:bg-slate-900 rounded-3xl border transition-all p-5 sm:p-6 shadow-xs ${
                        isTempRestricted 
                          ? 'border-amber-300 dark:border-amber-900/50 bg-amber-50/20 dark:bg-amber-950/10' 
                          : isPermRestricted
                          ? 'border-rose-300 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/10'
                          : isScheduled
                          ? 'border-purple-300 dark:border-purple-900/50 bg-purple-50/20 dark:bg-purple-950/10'
                          : isDeactivated
                          ? 'border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-80'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Store Main Info & Badges */}
                        <div className="flex items-start gap-4">
                          <div className="relative shrink-0">
                            {store.logoUrl ? (
                              <img
                                src={store.logoUrl}
                                alt={store.storeName}
                                className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-xs"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-amber-500/20 to-amber-600/30 flex items-center justify-center border border-amber-500/30 text-amber-600 font-black text-xl">
                                {store.storeName?.charAt(0)?.toUpperCase() || 'S'}
                              </div>
                            )}
                            <div className="absolute -bottom-1 -right-1">
                              {isStoreActive ? (
                                <span className="w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center" title="Active">
                                  <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                </span>
                              ) : isTempRestricted ? (
                                <span className="w-4 h-4 bg-amber-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center" title="Temporarily Restricted">
                                  <Clock className="w-2.5 h-2.5 text-white" />
                                </span>
                              ) : isPermRestricted ? (
                                <span className="w-4 h-4 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center" title="Permanently Restricted">
                                  <Ban className="w-2.5 h-2.5 text-white" />
                                </span>
                              ) : isScheduled ? (
                                <span className="w-4 h-4 bg-purple-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center" title="Scheduled Restriction">
                                  <CalendarClock className="w-2.5 h-2.5 text-white" />
                                </span>
                              ) : (
                                <span className="w-4 h-4 bg-slate-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center" title="Deactivated">
                                  <UserX className="w-2.5 h-2.5 text-white" />
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-black text-slate-900 dark:text-white">
                                {store.storeName}
                              </h3>

                              {store.isOfficialStore && (
                                <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-[10px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" /> Official Store
                                </span>
                              )}

                              {/* Status Pill */}
                              {isStoreActive && (
                                <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Active
                                </span>
                              )}
                              {isTempRestricted && (
                                <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Temp Restricted
                                </span>
                              )}
                              {isPermRestricted && (
                                <span className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Ban className="w-3 h-3" /> Perm Restricted
                                </span>
                              )}
                              {isScheduled && (
                                <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <CalendarClock className="w-3 h-3" /> Scheduled Window
                                </span>
                              )}
                              {isDeactivated && (
                                <span className="bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <UserX className="w-3 h-3" /> Deactivated
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                              <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                ID: {store.id}
                              </span>
                              <span>Slug: <strong className="text-slate-700 dark:text-slate-300">/{store.slug || store.id}</strong></span>
                              <span>City: <strong className="text-slate-700 dark:text-slate-300">{store.city || 'Pakistan'}</strong></span>
                              <span>Created: <strong className="text-slate-700 dark:text-slate-300">{store.createdAt ? new Date(store.createdAt).toLocaleDateString() : 'N/A'}</strong></span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                              <span>Manager: <strong className="text-slate-800 dark:text-slate-200">{store.ownerEmail || store.sellerId}</strong></span>
                              {store.contactPhone && (
                                <span>Phone: <strong className="text-slate-800 dark:text-slate-200">{store.contactPhone}</strong></span>
                              )}
                            </div>

                            {/* Restriction Details Alert Banner if active */}
                            {isTempRestricted && store.restriction && (
                              <div className="mt-2 p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                <div>
                                  <div className="font-bold">
                                    Temporary Restriction in Effect
                                    {store.restriction.expiresAt && ` (Auto-Expires: ${new Date(store.restriction.expiresAt).toLocaleString()})`}
                                  </div>
                                  <div className="text-[11px] opacity-90">Reason: {store.restriction.reason || 'Administrative review'}</div>
                                </div>
                              </div>
                            )}

                            {isPermRestricted && store.restriction && (
                              <div className="mt-2 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                                <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                <div>
                                  <div className="font-bold">Store Permanently Restricted from Marketplace</div>
                                  <div className="text-[11px] opacity-90">Reason: {store.restriction.reason || 'Policy violation'}</div>
                                </div>
                              </div>
                            )}

                            {isScheduled && store.restriction && (
                              <div className="mt-2 p-2.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl text-xs text-purple-800 dark:text-purple-300 flex items-start gap-2">
                                <CalendarClock className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                                <div>
                                  <div className="font-bold">
                                    Scheduled Restriction Window: {store.restriction.scheduledStartAt ? new Date(store.restriction.scheduledStartAt).toLocaleDateString() : ''} - {store.restriction.scheduledEndAt ? new Date(store.restriction.scheduledEndAt).toLocaleDateString() : ''}
                                  </div>
                                  <div className="text-[11px] opacity-90">Reason: {store.restriction.reason || 'Scheduled operational pause'}</div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Commercial Financials & Commission */}
                        <div className="flex flex-wrap lg:flex-nowrap items-center gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shrink-0">
                          <div className="text-center min-w-[70px]">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Products</div>
                            <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                              {laptops.filter(p => p.storeId === store.id || p.sellerId === store.sellerId).length}
                            </div>
                          </div>

                          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                          <div className="text-center min-w-[85px]">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Balance</div>
                            <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                              PKR {(store.walletBalance || 0).toLocaleString()}
                            </div>
                          </div>

                          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                          <div className="text-center min-w-[85px]">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Total Sales</div>
                            <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                              PKR {(store.totalSales || 0).toLocaleString()}
                            </div>
                          </div>

                          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                          <div className="flex items-center gap-2">
                            <div className="text-right">
                              <div className="text-[10px] uppercase font-bold text-slate-400">Fee</div>
                              <div className="text-xs font-black text-slate-700 dark:text-slate-300">
                                {store.commissionRate ?? 5}%
                              </div>
                            </div>
                            <input
                              type="number"
                              min="0"
                              max="50"
                              defaultValue={store.commissionRate ?? 5}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (!isNaN(val) && val >= 0 && val <= 100) {
                                  handleUpdateCommission(store.id, val);
                                }
                              }}
                              className="w-14 px-1.5 py-1 text-xs font-bold text-center border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900"
                              title="Click outside to save commission %"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Action Button Strip */}
                      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleViewStoreDetails(store)}
                            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                            title="View store policies, bank details, and products"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-500" />
                            <span>Store Details</span>
                          </button>

                          <button
                            onClick={() => handleOpenStoreAuditLogs(store)}
                            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                            title="View full audit log for this store"
                          >
                            <History className="w-3.5 h-3.5 text-blue-500" />
                            <span>Audit Trail</span>
                          </button>
                        </div>

                        {/* Lifecycle & Deletion Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          {/* If not active, show Restore option */}
                          {!isStoreActive && (
                            <button
                              onClick={() => handleOpenStoreAction(store, 'restore')}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                              title="Restore store to active marketplace listing"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                              <span>Restore to Active</span>
                            </button>
                          )}

                          {/* Temporary Restriction */}
                          <button
                            onClick={() => handleOpenStoreAction(store, 'temp_restrict')}
                            className="bg-amber-100 dark:bg-amber-950/50 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-bold px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-800/50 flex items-center gap-1.5 transition-all"
                            title="Restrict store temporarily with custom expiration"
                          >
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Temp Restrict</span>
                          </button>

                          {/* Permanent Restriction */}
                          <button
                            onClick={() => handleOpenStoreAction(store, 'perm_restrict')}
                            className="bg-rose-100 dark:bg-rose-950/50 hover:bg-rose-200 dark:hover:bg-rose-900/60 text-rose-900 dark:text-rose-200 text-xs font-bold px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-800/50 flex items-center gap-1.5 transition-all"
                            title="Permanently ban store from marketplace"
                          >
                            <Ban className="w-3.5 h-3.5 text-rose-600" />
                            <span>Perm Restrict</span>
                          </button>

                          {/* Scheduled Restriction */}
                          <button
                            onClick={() => handleOpenStoreAction(store, 'schedule_restrict')}
                            className="bg-purple-100 dark:bg-purple-950/50 hover:bg-purple-200 dark:hover:bg-purple-900/60 text-purple-900 dark:text-purple-200 text-xs font-bold px-3 py-2 rounded-xl border border-purple-300 dark:border-purple-800/50 flex items-center gap-1.5 transition-all"
                            title="Schedule future operational closure window"
                          >
                            <CalendarClock className="w-3.5 h-3.5 text-purple-600" />
                            <span>Schedule</span>
                          </button>

                          {/* Deactivate */}
                          {isStoreActive && (
                            <button
                              onClick={() => handleOpenStoreAction(store, 'deactivate')}
                              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-all"
                              title="Deactivate store without deleting data"
                            >
                              <UserX className="w-3.5 h-3.5 text-slate-500" />
                              <span>Deactivate</span>
                            </button>
                          )}

                          {/* Permanent Deletion */}
                          <button
                            onClick={() => handleOpenStoreAction(store, 'delete')}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                            title="Permanently remove store and related data with confirmation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Store</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* 4. TAB: CATEGORIES MANAGER (Card & Picture editor) */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Marketplace Category Cards & Pictures
                </h2>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-xs px-2.5 py-0.5 rounded-full">
                  {categories.length} Total
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Add, rename, delete, or change the hero picture and subcategories for any product category shown in Zentor Store.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingCategory({
                  name: '',
                  imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
                  subcategories: []
                });
                setCategoryModalOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Category Card</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search categories by name, slug, description, or subcategory..."
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-8 py-2.5 text-xs text-slate-900 dark:text-white"
            />
            {categorySearch && (
              <button
                onClick={() => setCategorySearch('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {filteredCategories.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {categorySearch ? `No categories found matching "${categorySearch}"` : 'No categories available.'}
              </p>
              <button
                onClick={() => {
                  setCategorySearch('');
                  setEditingCategory({
                    name: '',
                    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
                    subcategories: []
                  });
                  setCategoryModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" /> Add Category Card
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredCategories.map((cat) => {
                const productCount = laptops.filter(l => l.category?.toLowerCase() === cat.name.toLowerCase()).length;
                return (
                  <div
                    key={cat.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:border-amber-500 transition-all group"
                  >
                    <div>
                      <div className="relative h-36 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden mb-3">
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute top-2 right-2 bg-slate-950/80 text-amber-400 font-bold text-[10px] px-2 py-0.5 rounded-md">
                          {productCount} Products
                        </span>
                        {cat.subcategories && cat.subcategories.length > 0 && (
                          <span className="absolute bottom-2 left-2 bg-amber-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-md shadow-xs">
                            {cat.subcategories.length} Subcategories
                          </span>
                        )}
                      </div>

                      <h4 className="font-black text-slate-900 dark:text-white text-sm">
                        {cat.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        Slug: /{cat.slug || 'category'}
                      </p>

                      {/* Subcategories preview chips */}
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                          <span className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">
                            Subcategories:
                          </span>
                          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                            {cat.subcategories.map((sub, sIdx) => (
                              <span
                                key={sIdx}
                                className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium px-1.5 py-0.5 rounded-md"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-4 mt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => {
                          setEditingCategory(cat);
                          setCategoryModalOpen(true);
                        }}
                        className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. TAB: PRODUCTS CATALOG (Multi-Category CRUD) */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Multi-Product Inventory Manager
                </h2>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-xs px-2.5 py-0.5 rounded-full">
                  {laptops.length} Total
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Manage specifications, prices, wholesale deals, stock levels, and delete products easily.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleExportProductsExcel}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                title="Download Products Catalog and Stock Valuation in Microsoft Excel format (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </button>

              <button
                onClick={exportProductsCSV}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
                title="Download Products CSV"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={() => {
                  setEditingLaptop({
                    name: '',
                    category: 'Laptops & Computers',
                    brand: 'Dell',
                    price: 95000,
                    marketPrice: 110000,
                    stock: 5,
                    condition: 'Fresh Imported',
                    warranty: '1 Month Checking Warranty',
                    images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80']
                  });
                  setProductModalOpen(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>
          </div>

          {/* Bulk Action Bar when items selected */}
          {selectedProductIds.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm animate-fade-in">
              <div className="flex items-center gap-3">
                <span className="bg-amber-500 text-slate-950 font-black text-xs px-2.5 py-1 rounded-lg">
                  {selectedProductIds.length} Selected
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Manage or delete multiple items simultaneously
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedProductIds([])}
                  className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  Deselect All
                </button>
                <button
                  onClick={handleBulkDeleteProducts}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Selected ({selectedProductIds.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* Search & Filter bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search products by name, brand, processor, SKU..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-white"
              />
              {productSearch && (
                <button
                  onClick={() => setProductSearch('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={selectedCatFilter}
              onChange={(e) => setSelectedCatFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Categories ({laptops.length})</option>
              {categories.map(c => {
                const count = laptops.filter(l => l.category?.toLowerCase() === c.name.toLowerCase()).length;
                return (
                  <option key={c.id} value={c.name}>
                    {c.name} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Products Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            {filteredLaptops.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {productSearch || selectedCatFilter !== 'All' ? 'No products match your filter criteria.' : 'Your store catalog is currently empty.'}
                </p>
                <button
                  onClick={() => {
                    setProductSearch('');
                    setSelectedCatFilter('All');
                    setEditingLaptop({
                      name: '',
                      category: 'Laptops & Computers',
                      brand: 'Dell',
                      price: 95000,
                      marketPrice: 110000,
                      stock: 5,
                      condition: 'Fresh Imported',
                      warranty: '1 Month Checking Warranty',
                      images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80']
                    });
                    setProductModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
                >
                  <Plus className="w-4 h-4" /> Add New Product
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold">
                      <th className="p-4 w-10">
                        <button
                          type="button"
                          onClick={toggleSelectAllProducts}
                          className="flex items-center justify-center text-slate-500 hover:text-amber-500"
                          title={selectedProductIds.length === filteredLaptops.length ? 'Deselect All' : 'Select All'}
                        >
                          {filteredLaptops.length > 0 && selectedProductIds.length === filteredLaptops.length ? (
                            <CheckSquare className="w-4 h-4 text-amber-500" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </th>
                      <th className="p-4">Product</th>
                      <th className="p-4">Category / Brand</th>
                      <th className="p-4">Price / Savings</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Condition / Warranty</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredLaptops.map((prod) => {
                      const isSelected = selectedProductIds.includes(prod.id);
                      return (
                        <tr
                          key={prod.id}
                          className={`transition-colors ${isSelected ? 'bg-amber-50/60 dark:bg-amber-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                        >
                          <td className="p-4 w-10">
                            <button
                              type="button"
                              onClick={() => toggleSelectProduct(prod.id)}
                              className="flex items-center justify-center"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-amber-500" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-300 dark:text-slate-600 hover:text-amber-500" />
                              )}
                            </button>
                          </td>

                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.images?.[0] || ''}
                                alt=""
                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
                              />
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">{prod.name}</h4>
                                <span className="text-[10px] text-slate-400 font-mono">SKU: {prod.sku || prod.id}</span>
                              </div>
                            </div>
                          </td>

                          <td className="p-4">
                            <span className="font-bold text-amber-600 dark:text-amber-400">{prod.category}</span>
                            <div className="text-[10px] text-slate-400">{prod.brand}</div>
                          </td>

                          <td className="p-4">
                            <div className="font-black text-slate-900 dark:text-white">PKR {prod.price.toLocaleString()}</div>
                            {prod.marketPrice && (
                              <div className="text-[10px] text-slate-400 line-through">PKR {prod.marketPrice.toLocaleString()}</div>
                            )}
                          </td>

                          <td className="p-4">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleStockAdjust(prod.id, -1)}
                                className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                              >
                                -
                              </button>
                              <span className={`font-black px-2 ${prod.stock <= 2 ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
                                {prod.stock}
                              </span>
                              <button
                                onClick={() => handleStockAdjust(prod.id, 1)}
                                className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                              >
                                +
                              </button>
                            </div>
                          </td>

                          <td className="p-4">
                            <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-md">
                              {prod.condition || 'Fresh Imported'}
                            </span>
                            <div className="text-[10px] text-slate-400 mt-0.5">{prod.warranty || 'Checking'}</div>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingLaptop(prod);
                                  setProductModalOpen(true);
                                }}
                                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                                title="Edit Product"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. TAB: MARKETPLACE BANNERS */}
      {activeTab === 'banners' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Marketplace Promotional Banners
              </h2>
              <p className="text-xs text-slate-500">
                Manage hero carousel slides, headlines, discount tags, and CTA destinations.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingBanner({
                  title: '',
                  subtitle: '',
                  imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
                  badge: 'MEGA SALE',
                  buttonText: 'Shop Now',
                  active: true
                });
                setBannerModalOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Promotional Banner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {banners.map((ban) => (
              <div
                key={ban.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div className="relative h-48 bg-slate-100 dark:bg-slate-800">
                  <img src={ban.imageUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end text-white">
                    {ban.badge && (
                      <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md uppercase self-start mb-1">
                        {ban.badge}
                      </span>
                    )}
                    <h3 className="font-black text-base line-clamp-1">{ban.title}</h3>
                    <p className="text-xs text-slate-300 line-clamp-1">{ban.subtitle}</p>
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${ban.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                    {ban.active ? 'Active on Carousel' : 'Disabled'}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingBanner(ban);
                        setBannerModalOpen(true);
                      }}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBanner(ban.id)}
                      className="p-2 rounded-xl text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. TAB: DAILY SALES REPORTS & AUTOMATED DISPATCH & SITE TRAFFIC */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Header Action Banner */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 p-6 sm:p-8 rounded-3xl text-white border border-amber-500/20 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="bg-amber-500/20 text-amber-400 text-xs font-black px-3 py-1 rounded-full uppercase border border-amber-500/30">
                Automated Live Telemetry & Daily Digest
              </span>
              <h2 className="text-2xl font-black">
                Automated Email & Traffic Dispatch Engine
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                All visitor clicks, page views, and daily sales/inventory records are automatically dispatched to <strong>{storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}</strong> at 23:59 PST and on demand.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={handleSendTelemetryDigestNow}
                disabled={sendingTelemetry}
                className="bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-xs sm:text-sm px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 transition-all shrink-0"
              >
                <Activity className="w-4 h-4" />
                <span>{sendingTelemetry ? 'Dispatching...' : 'Dispatch Live Traffic Report'}</span>
              </button>

              <button
                onClick={handleSendDailyReportNow}
                disabled={sendingReport}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 transition-all shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{sendingReport ? 'Sending Digest...' : 'Dispatch Sales Report'}</span>
              </button>

              <button
                onClick={() => handleShareReportWhatsApp()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 transition-all shrink-0"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Digest</span>
              </button>

              <button
                onClick={handleExportDailyReportsExcel}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-4 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 transition-all shrink-0"
                title="Download comprehensive sales reports in Microsoft Excel spreadsheet format (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </button>

              <button
                onClick={exportDailyReportsCSV}
                className="bg-slate-900/90 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-3.5 rounded-2xl border border-slate-700 flex items-center gap-2 transition-all shrink-0"
                title="Download CSV"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Live Visitor & User Interaction Telemetry Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Live Real-Time Activity</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500 animate-pulse" />
                  Website Traffic & User Clicks Telemetry
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                Auto-updating • Recipient: <strong className="text-amber-500">{storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}</strong>
              </span>
            </div>

            {/* Metric Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-blue-500" /> Total Visits
                </span>
                <p className="text-xl font-black text-slate-900 dark:text-white">
                  {(analyticsSummary?.totalVisits || 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-emerald-500 font-bold">Live Visitors</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-purple-500" /> Page Views
                </span>
                <p className="text-xl font-black text-slate-900 dark:text-white">
                  {(analyticsSummary?.pageViews || 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-400">Total Browsing</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <MousePointerClick className="w-3.5 h-3.5 text-amber-500" /> Product Clicks
                </span>
                <p className="text-xl font-black text-amber-600 dark:text-amber-400">
                  {(analyticsSummary?.productClicks || 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-amber-500 font-bold">Catalog Interest</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-500" /> WhatsApp Inquiries
                </span>
                <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                  {(analyticsSummary?.whatsappClicks || 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-emerald-500 font-bold">Lead Conversions</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-pink-500" /> Cart Adds
                </span>
                <p className="text-xl font-black text-slate-900 dark:text-white">
                  {(analyticsSummary?.addToCartCount || 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-400">Items Staged</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Conversion Rate
                </span>
                <p className="text-xl font-black text-emerald-500">
                  {analyticsSummary?.totalVisits ? ((orders.length / analyticsSummary.totalVisits) * 100).toFixed(1) : '3.8'}%
                </p>
                <span className="text-[9px] text-emerald-500 font-bold">Visits to Orders</span>
              </div>
            </div>

            {/* Top Clicked Products Leaderboard */}
            {analyticsSummary?.topClickedProducts && analyticsSummary.topClickedProducts.length > 0 && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-500" />
                  Top Most Clicked Products by Website Visitors
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                  {analyticsSummary.topClickedProducts.slice(0, 6).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.name}</span>
                      </div>
                      <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black px-2 py-0.5 rounded-lg text-[10px] shrink-0">
                        {item.clicks} clicks
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Generated Reports List */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Historical Generated Reports
              </h3>
              <span className="text-xs font-bold text-slate-400">
                {dailyReports.length} Historical Records
              </span>
            </div>

            {dailyReports.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Click "Dispatch Sales Report" or "WhatsApp Digest" above to generate and log the first comprehensive report.
              </div>
            ) : (
              <div className="space-y-4">
                {dailyReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-black text-sm text-slate-900 dark:text-white">Report for {rep.date}</span>
                        <span className="text-xs text-slate-400 ml-2">Sent to: {rep.recipientEmail}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-amber-600">
                          Total Value: PKR {(rep.totalInventoryValue || 0).toLocaleString()}
                        </span>
                        <button
                          onClick={() => handleShareReportWhatsApp(rep)}
                          className="bg-emerald-600/10 hover:bg-emerald-600 text-emerald-600 hover:text-white font-bold text-[11px] px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
                          title="Share this report on WhatsApp"
                        >
                          <MessageSquare className="w-3 h-3" /> WhatsApp
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Catalog Products</span>
                        <span className="font-bold">{rep.totalProducts || 0} Items</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Stock Units</span>
                        <span className="font-bold">{rep.totalStockUnits || 0} Units</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Total Orders</span>
                        <span className="font-bold">{rep.totalOrders ?? rep.ordersCount ?? 0} Orders</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Low Stock Items</span>
                        <span className="font-bold text-red-500">{(rep.lowStockProducts || []).length || rep.lowStockItemsCount || 0} Items</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. TAB: EMAIL OUTBOX */}
      {activeTab === 'emails' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Outbound Email Engine & Dispatch Logs
              </h2>
              <p className="text-xs text-slate-500">
                All order confirmations, tracking alerts, visitor telemetry digests, and daily summaries dispatched to <strong>{storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}</strong>.
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTestEmailModalOpen(true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Test Email</span>
              </button>
              <button
                onClick={handleSendTelemetryDigestNow}
                disabled={sendingTelemetry}
                className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                <span>Send Traffic Digest</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-xs text-slate-900 dark:text-white">Email Outbox Records ({emailLogs.length})</span>
              <span className="text-[11px] text-slate-400">All outbound emails recorded with delivery confirmation</span>
            </div>

            {emailLogs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No outbound emails sent yet. Click "Send Test Email" or "Send Traffic Digest" to trigger notifications.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {emailLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <span className="font-black text-sm text-slate-900 dark:text-white block">{log.subject}</span>
                        <div className="flex items-center gap-2 text-slate-500">
                          <span>Recipient: <strong className="text-amber-600 dark:text-amber-400">{log.recipient}</strong></span>
                          <span>•</span>
                          <span className="text-slate-400 font-mono text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-md">
                          {log.status}
                        </span>
                        <button
                          onClick={() => handleDeleteEmailLog(log.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          title="Delete Log"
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
        </div>
      )}

      {/* 9. TAB: ORDERS & TRACKING */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Order Fulfillment & Courier Dispatch
              </h2>
              <p className="text-xs text-slate-500">
                Update payment verification, assign TCS / Leopard tracking IDs, and manage customer shipments.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleExportOrdersExcel}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
                title="Download formatted multi-sheet Excel spreadsheet with itemized lines & customer data (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </button>

              <button
                onClick={exportCSV}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5"
                title="Download UTF-8 BOM CSV"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold">
                    <th className="p-4">Order ID & Date</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items / Total</th>
                    <th className="p-4">Verification</th>
                    <th className="p-4">Fulfillment</th>
                    <th className="p-4">Email Events</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOrders.map((ord) => {
                    const isConfirmed = ord.orderStatus === 'Confirmed' || ord.confirmation?.status === 'Confirmed';
                    const emailEventsCount = (ord.emailEvents || []).length;

                    return (
                      <tr key={ord.orderId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-mono font-bold">
                          <span className="text-amber-500 font-black">#{ord.orderId}</span>
                          <div className="text-[10px] text-slate-400 font-sans">{new Date(ord.createdAt).toLocaleDateString()} {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{ord.customer.fullName}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">{ord.customer.city} • {ord.customer.mobile}</div>
                          {ord.customer.email && (
                            <div className="text-[10px] text-slate-500 truncate max-w-[160px]">{ord.customer.email}</div>
                          )}
                        </td>

                        <td className="p-4">
                          <div className="font-black text-slate-900 dark:text-white">PKR {ord.grandTotal.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400">{ord.items.length} item(s) • {ord.paymentMethod}</div>
                        </td>

                        <td className="p-4">
                          {isConfirmed ? (
                            <div>
                              <span className="inline-flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold px-2.5 py-1 rounded-full text-[10px] border border-emerald-300 dark:border-emerald-700">
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                Confirmed
                              </span>
                              {ord.confirmation?.confirmedVia && (
                                <div className="text-[9px] text-slate-400 mt-0.5 capitalize">
                                  via {ord.confirmation.confirmedVia.replace('_', ' ')}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold px-2.5 py-1 rounded-full text-[10px] border border-amber-300 dark:border-amber-700">
                                <Clock className="w-3 h-3 text-amber-500" />
                                Awaiting Confirmation
                              </span>
                              <div className="text-[9px] text-slate-400 mt-0.5">Link dispatched</div>
                            </div>
                          )}
                        </td>

                        <td className="p-4">
                          <span className={`font-bold px-2.5 py-1 rounded-full text-[10px] inline-block ${
                            ord.orderStatus === 'Delivered'
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : ord.orderStatus === 'Dispatched'
                              ? 'bg-sky-500/20 text-sky-500'
                              : ord.orderStatus === 'Cancelled'
                              ? 'bg-red-500/20 text-red-500'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}>
                            {ord.orderStatus}
                          </span>
                          {ord.trackingNumber && (
                            <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                              {ord.courierName}: {ord.trackingNumber}
                            </div>
                          )}
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                              <Mail className="w-3 h-3 text-amber-500" />
                              {emailEventsCount} event{emailEventsCount !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {!isConfirmed && (
                              <button
                                onClick={() => handleManualConfirmOrder(ord.orderId, 'phone_call')}
                                disabled={resendingOrderId === ord.orderId}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
                                title="Quick Confirm via Phone Call"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Verify</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenOrderDetails(ord)}
                              className="bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs px-3 py-1.5 rounded-xl transition-colors"
                            >
                              Manage
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(ord.orderId)}
                              className="p-1.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                              title="Delete Order Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. TAB: INVENTORY & REFILL */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Inventory Stock & Warehouse Refill
              </h2>
              <p className="text-xs text-slate-500">
                Quickly restock products, manage low-inventory alerts, and keep stock counts synchronized.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {laptops.map((prod) => (
              <div
                key={prod.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-amber-600 uppercase">{prod.category}</span>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">{prod.name}</h4>
                  <div className="text-xs text-slate-500 mt-0.5">Price: PKR {prod.price.toLocaleString()}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleStockAdjust(prod.id, -1)}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold hover:bg-slate-200 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className={`font-black text-sm px-2 ${prod.stock <= 2 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {prod.stock}
                  </span>
                  <button
                    onClick={() => handleStockAdjust(prod.id, 1)}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold hover:bg-slate-200 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: VENDORS & STORES */}
      {activeTab === 'sellers' && (
        <div className="space-y-8">
          {/* Section 1: Pending Seller Applications */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Multi-Vendor Onboarding</span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Seller Verification Applications</span>
                  <span className="bg-amber-500/20 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {sellerApplications.filter(a => a.status === 'pending').length} Pending Review
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Review merchant applications, CNIC, business documents, and bank details before issuing store credentials.
                </p>
              </div>
            </div>

            {sellerApplications.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <Users className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold text-slate-500">No seller applications submitted yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sellerApplications.map((app) => (
                  <div 
                    key={app.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-black text-sm text-slate-900 dark:text-white">{app.storeName}</h4>
                        <p className="text-xs text-slate-500">{app.sellerName} • {app.city}</p>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                        app.status === 'pending'
                          ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                          : app.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          : 'bg-red-500/20 text-red-500 border border-red-500/30'
                      }`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
                      <div>
                        <span className="text-slate-400 block">Email:</span>
                        <strong className="text-slate-800 dark:text-slate-200 truncate block">{app.email}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Phone:</span>
                        <strong className="text-slate-800 dark:text-slate-200">{app.phone}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">CNIC / Tax ID:</span>
                        <strong className="text-slate-800 dark:text-slate-200">{app.cnic || 'N/A'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Bank Account:</span>
                        <strong className="text-slate-800 dark:text-slate-200 truncate block">{app.bankDetails || 'N/A'}</strong>
                      </div>
                    </div>

                    {app.businessDescription && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                        "{app.businessDescription}"
                      </p>
                    )}

                    {app.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <button
                          onClick={() => handleReviewSellerApp(app.id, 'approve')}
                          disabled={loadingAction}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve & Create Store</span>
                        </button>
                        <button
                          onClick={() => handleReviewSellerApp(app.id, 'reject')}
                          disabled={loadingAction}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Active Vendor Stores & Commissions */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
            <div>
              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Merchant Directory</span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Active Vendor Stores ({sellerStores.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Adjust platform commission rate percentages, monitor sales volume, or suspend non-compliant stores.
              </p>
            </div>

            {sellerStores.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold text-slate-500">No active stores found. Approve seller applications above to create stores.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-black uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3.5">Store / Vendor</th>
                      <th className="p-3.5">Slug</th>
                      <th className="p-3.5">Total Sales</th>
                      <th className="p-3.5">Commission %</th>
                      <th className="p-3.5">Balance</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sellerStores.map((store) => (
                      <tr key={store.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{store.storeName}</span>
                            {store.isVerified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" title="Verified Store" />
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">{store.city || 'Pakistan'}</span>
                        </td>
                        <td className="p-3.5 font-mono text-slate-600 dark:text-slate-300">
                          {store.storeSlug}
                        </td>
                        <td className="p-3.5 font-black text-slate-900 dark:text-white">
                          PKR {(store.totalSales || 0).toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              max="50"
                              defaultValue={store.commissionRate || 8}
                              onBlur={(e) => handleUpdateStoreCommission(store.id, Number(e.target.value))}
                              className="w-16 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 font-bold text-center"
                            />
                            <span className="font-bold text-slate-500">%</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-black text-emerald-600">
                          PKR {(store.walletBalance || 0).toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            store.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-red-500/20 text-red-500'
                          }`}>
                            {store.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => handleToggleStoreStatus(store.id, store.status)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors ${
                              store.status === 'active'
                                ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                            }`}
                          >
                            {store.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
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

      {/* TAB: PAYOUTS */}
      {activeTab === 'payouts' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Financial Settlement</span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Vendor Payout Requests ({payoutRequests.length})</span>
                <span className="bg-amber-500/20 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {payoutRequests.filter(p => p.status === 'pending').length} Pending
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Process merchant withdrawal requests via Direct Bank Wire Transfer, EasyPaisa, or JazzCash.
              </p>
            </div>
          </div>

          {payoutRequests.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <DollarSign className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
              <p className="text-xs font-bold text-slate-500">No payout requests registered.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-black uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3.5">Store / Vendor</th>
                    <th className="p-3.5">Amount (PKR)</th>
                    <th className="p-3.5">Method</th>
                    <th className="p-3.5">Account Details</th>
                    <th className="p-3.5">Requested Date</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payoutRequests.map((payout) => (
                    <tr key={payout.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                        {payout.storeName || payout.storeId}
                      </td>
                      <td className="p-3.5 font-black text-amber-500">
                        PKR {payout.amount.toLocaleString()}
                      </td>
                      <td className="p-3.5 font-bold uppercase text-[11px]">
                        {payout.method}
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                        {payout.accountDetails}
                      </td>
                      <td className="p-3.5 text-slate-400 text-[11px]">
                        {new Date(payout.requestedAt).toLocaleDateString()}
                      </td>
                      <td className="p-3.5">
                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                          payout.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-500'
                            : payout.status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-500'
                            : 'bg-red-500/20 text-red-500'
                        }`}>
                          {payout.status}
                        </span>
                        {payout.transactionReference && (
                          <span className="block text-[9px] font-mono text-slate-400 mt-1">
                            Ref: {payout.transactionReference}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        {payout.status === 'pending' && (
                          <button
                            onClick={() => {
                              setSelectedPayout(payout);
                              setPayoutModalOpen(true);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors shadow-xs"
                          >
                            Disburse Funds
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 11. TAB: STORE & BRANDING SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Zentor Store & Branding Settings
            </h2>
            <p className="text-xs text-slate-500">
              Customize marketplace title, custom logo URL, admin email notification target, and payment account details.
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  Store Name *
                </label>
                <input
                  type="text"
                  value={storeSettings.storeName || 'Zentor Store'}
                  onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  Admin Email (Daily Reports Target) *
                </label>
                <input
                  type="email"
                  value={storeSettings.adminEmail || 'zulqarnain.ztoz@gmail.com'}
                  onChange={(e) => setStoreSettings({ ...storeSettings, adminEmail: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="font-bold block text-slate-900 dark:text-white mb-1">
                Custom Logo URL (Leave empty to use built-in Zentor Store SVG Logo)
              </label>
              <input
                type="text"
                placeholder="https://example.com/logo.png"
                value={storeSettings.logoUrl || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, logoUrl: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-medium text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-bold block text-slate-900 dark:text-white mb-1">
                Header Announcement Bar Text
              </label>
              <input
                type="text"
                value={storeSettings.announcementText || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, announcementText: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-medium text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  WhatsApp Support Number
                </label>
                <input
                  type="text"
                  value={storeSettings.whatsappNumber || '+923319060667'}
                  onChange={(e) => setStoreSettings({ ...storeSettings, whatsappNumber: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  EasyPaisa Mobile Number
                </label>
                <input
                  type="text"
                  value={storeSettings.easyPaisaNumber || '0331-9060667'}
                  onChange={(e) => setStoreSettings({ ...storeSettings, easyPaisaNumber: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  JazzCash Mobile Number
                </label>
                <input
                  type="text"
                  value={storeSettings.jazzCashNumber || '0331-9060667'}
                  onChange={(e) => setStoreSettings({ ...storeSettings, jazzCashNumber: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>
            </div>

            {/* SMTP & Nodemailer Engine Configuration */}
            <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-amber-500" />
                    <span>Nodemailer SMTP Email Delivery Engine</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Configure SMTP credentials for live automated order receipts & admin sales notifications.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleVerifySmtp}
                  disabled={isVerifyingSmtp}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs disabled:opacity-60"
                >
                  {isVerifyingSmtp ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Test SMTP Connection</span>
                    </>
                  )}
                </button>
              </div>

              {smtpStatusMsg && (
                <div className={`p-3 rounded-xl text-xs font-bold ${
                  smtpStatusMsg.type === 'success' 
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300' 
                    : 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300'
                }`}>
                  {smtpStatusMsg.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Host / Server
                  </label>
                  <input
                    type="text"
                    placeholder="smtp.gmail.com"
                    value={storeSettings.smtpHost || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, smtpHost: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold block text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Port
                  </label>
                  <input
                    type="number"
                    placeholder="465 (SSL) or 587 (TLS)"
                    value={storeSettings.smtpPort || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, smtpPort: parseInt(e.target.value, 10) || 587 })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold block text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Username / Email
                  </label>
                  <input
                    type="text"
                    placeholder="zulqarnain.ztoz@gmail.com"
                    value={storeSettings.smtpUser || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, smtpUser: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold block text-slate-700 dark:text-slate-300 mb-1">
                    SMTP App Password
                  </label>
                  <input
                    type="password"
                    placeholder="16-character Google App Password"
                    value={storeSettings.smtpPass || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, smtpPass: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold block text-slate-700 dark:text-slate-300 mb-1">
                    Sender "From" Header
                  </label>
                  <input
                    type="text"
                    placeholder='"Zentor Store" <zulqarnain.ztoz@gmail.com>'
                    value={storeSettings.smtpFrom || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, smtpFrom: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all"
            >
              Save Zentor Store Settings
            </button>
          </form>
        </div>
      )}

      {/* MODAL: ADD / EDIT CATEGORY */}
      {categoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                {editingCategory.id ? 'Edit Category Card & Picture' : 'Create New Category Card'}
              </h3>
              <button onClick={() => setCategoryModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smartphones & Tablets"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  Category Picture URL (High Resolution Photo) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={editingCategory.imageUrl || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, imageUrl: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-medium"
                />
              </div>

              {editingCategory.imageUrl && (
                <div className="h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={editingCategory.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div>
                <label className="font-bold block text-slate-900 dark:text-white mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Flagship Apple iPhone & Samsung Galaxy series"
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                />
              </div>

              {/* Subcategories Management */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="font-bold block text-slate-900 dark:text-white">
                    Subcategories ({(editingCategory.subcategories || []).length})
                  </label>
                  <span className="text-[10px] text-slate-400">Click &times; to remove</span>
                </div>

                {/* Subcategory Pills */}
                <div className="flex flex-wrap gap-1.5 min-h-8 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                  {(editingCategory.subcategories || []).length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic">No subcategories added yet.</span>
                  ) : (
                    (editingCategory.subcategories || []).map((sub, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100 text-xs px-2.5 py-1 rounded-lg shadow-2xs font-semibold"
                      >
                        <span>{sub}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (editingCategory.subcategories || []).filter((_, i) => i !== idx);
                            setEditingCategory({ ...editingCategory, subcategories: updated });
                          }}
                          className="text-slate-400 hover:text-red-500 font-bold ml-0.5"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Add Subcategory Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type subcategory name (e.g. Wireless Earbuds)"
                    value={newSubcatInput}
                    onChange={(e) => setNewSubcatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newSubcatInput.trim()) {
                          const current = editingCategory.subcategories || [];
                          if (!current.includes(newSubcatInput.trim())) {
                            setEditingCategory({
                              ...editingCategory,
                              subcategories: [...current, newSubcatInput.trim()]
                            });
                          }
                          setNewSubcatInput('');
                        }
                      }
                    }}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newSubcatInput.trim()) {
                        const current = editingCategory.subcategories || [];
                        if (!current.includes(newSubcatInput.trim())) {
                          setEditingCategory({
                            ...editingCategory,
                            subcategories: [...current, newSubcatInput.trim()]
                          });
                        }
                        setNewSubcatInput('');
                      }
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                {editingCategory.id && (
                  <button
                    type="button"
                    onClick={() => {
                      if (editingCategory.id) {
                        handleDeleteCategory(editingCategory.id, editingCategory.name || 'Category');
                      }
                    }}
                    className="p-3 bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded-xl transition-colors flex items-center justify-center shrink-0"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl shadow-md transition-all"
                >
                  Save Category Card & Subcategories
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PRODUCT */}
      {productModalOpen && editingLaptop && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black text-amber-500 uppercase">Product Specifications</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingLaptop.id ? `Edit ${editingLaptop.name}` : 'Add New Product to Zentor Store'}
                </h3>
              </div>
              <button onClick={() => setProductModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="font-bold block mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apple iPhone 15 Pro Max 256GB"
                    value={editingLaptop.name || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Department / Category *</label>
                  <select
                    value={editingLaptop.category || 'Fashion & Clothing'}
                    onChange={(e) => {
                      const newCatName = e.target.value;
                      const catObj = categories.find(c => c.name.toLowerCase() === newCatName.toLowerCase());
                      const defaultSub = catObj?.subcategories?.[0] || '';
                      setEditingLaptop({ ...editingLaptop, category: newCatName, subCategory: defaultSub });
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Subcategory</label>
                  {(() => {
                    const catObj = categories.find(c => c.name.toLowerCase() === (editingLaptop.category || '').toLowerCase());
                    const subList = catObj?.subcategories || [];
                    return subList.length > 0 ? (
                      <select
                        value={editingLaptop.subCategory || ''}
                        onChange={(e) => setEditingLaptop({ ...editingLaptop, subCategory: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                      >
                        <option value="">-- Select Subcategory --</option>
                        {subList.map((sub, sIdx) => (
                          <option key={sIdx} value={sub}>{sub}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        placeholder="e.g. Men's Clothing"
                        value={editingLaptop.subCategory || ''}
                        onChange={(e) => setEditingLaptop({ ...editingLaptop, subCategory: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-medium"
                      />
                    );
                  })()}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold block mb-1">Brand</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple, Dell, Sony"
                    value={editingLaptop.brand || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, brand: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={editingLaptop.price || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, price: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-black text-amber-600"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Market / Cut Price (PKR)</label>
                  <input
                    type="number"
                    value={editingLaptop.marketPrice || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, marketPrice: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={editingLaptop.stock ?? 5}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, stock: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold block mb-1">Processor / Chipset</label>
                  <input
                    type="text"
                    placeholder="e.g. A17 Pro / Core i7-12700H"
                    value={editingLaptop.processor || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, processor: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">RAM / Memory</label>
                  <input
                    type="text"
                    placeholder="e.g. 8GB / 16GB Unified"
                    value={editingLaptop.ram || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, ram: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Storage</label>
                  <input
                    type="text"
                    placeholder="e.g. 256GB NVMe SSD"
                    value={editingLaptop.storage || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, storage: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Display / Screen</label>
                  <input
                    type="text"
                    placeholder="e.g. 6.7 inch OLED 120Hz / 15.6 FHD"
                    value={editingLaptop.displaySize || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, displaySize: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Condition & Warranty */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold block mb-1">Condition</label>
                  <select
                    value={editingLaptop.condition || 'Fresh Imported'}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, condition: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Fresh Imported">Fresh Imported</option>
                    <option value="Open Box">Open Box</option>
                    <option value="Refurbished">Refurbished</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Warranty</label>
                  <input
                    type="text"
                    value={editingLaptop.warranty || '1 Month Checking Warranty'}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, warranty: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">SKU / Serial ID</label>
                  <input
                    type="text"
                    value={editingLaptop.sku || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, sku: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Badge Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. HOT DEAL, TOP PICK"
                    value={editingLaptop.badge || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, badge: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Physical, Battery & Connectivity Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold block mb-1">Color / Finish</label>
                  <input
                    type="text"
                    placeholder="e.g. Space Gray, Titanium"
                    value={editingLaptop.color || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, color: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Battery Health & Backup</label>
                  <input
                    type="text"
                    placeholder="e.g. 100% Health / 6+ Hours"
                    value={editingLaptop.batteryHealth || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, batteryHealth: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Ports & Connectivity</label>
                  <input
                    type="text"
                    placeholder="e.g. 2x Thunderbolt 4, HDMI, USB-C"
                    value={editingLaptop.ports || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, ports: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Weight / Dimensions</label>
                  <input
                    type="text"
                    placeholder="e.g. 1.4 kg / Sleek Profile"
                    value={editingLaptop.weight || ''}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, weight: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* PRODUCT GENERAL DESCRIPTION & OVERVIEW */}
              <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="font-black text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span>Product General Description & Buyer Overview *</span>
                    </label>
                    <p className="text-[11px] text-slate-500">
                      This description is shown prominently to customers when they view, evaluate, and buy the product.
                    </p>
                  </div>
                  
                  {/* Quick Auto-Template Helpers */}
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const template = `The ${editingLaptop.name || 'Device'} is tested, verified, and comes in ${editingLaptop.condition || 'Fresh Imported'} condition.\n\nKey Highlights:\n• Fast and responsive performance with ${editingLaptop.processor || 'high-speed processor'}\n• ${editingLaptop.ram || 'High capacity RAM'} paired with ${editingLaptop.storage || 'ultra-fast SSD'}\n• Crystal-clear ${editingLaptop.displaySize || 'vibrant display'}\n• Backed by Zentor Store's genuine ${editingLaptop.warranty || '1 Month Checking Warranty'}.`;
                        setEditingLaptop({ ...editingLaptop, description: template });
                      }}
                      className="text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-slate-950 px-2 py-1 rounded-lg border border-amber-500/20 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-Format Spec Description
                    </button>
                  </div>
                </div>

                <textarea
                  rows={4}
                  placeholder="Enter detailed product description, highlights, condition notes, aesthetic quality, and reasons to buy..."
                  value={editingLaptop.description || ''}
                  onChange={(e) => setEditingLaptop({ ...editingLaptop, description: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs leading-relaxed focus:ring-2 focus:ring-amber-500/30"
                />

                {/* What's In The Box helper */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <label className="font-bold text-[11px] text-slate-800 dark:text-slate-200 block">
                    What's In The Box (Package Includes)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Original Box, Fast Charger 65W, Power Cable, Warranty Card (comma separated)"
                    value={Array.isArray(editingLaptop.includes) ? editingLaptop.includes.join(', ') : (editingLaptop.includes || '')}
                    onChange={(e) => {
                      const val = e.target.value;
                      const arr = val.split(',').map(s => s.trim()).filter(Boolean);
                      setEditingLaptop({ ...editingLaptop, includes: arr });
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                  />
                </div>
              </div>

              {/* Product Photos & Gallery Management */}
              <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-500" />
                      <span>Product Photos & Gallery *</span>
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Upload high-res photos, drag & drop files from your computer, or paste direct URLs.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 px-2.5 py-0.5 rounded-full self-start sm:self-auto">
                    {(editingLaptop.images?.length || 0)} Photo(s) Attached
                  </span>
                </div>

                {/* Drag & Drop Upload Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverUploadArea(true);
                  }}
                  onDragLeave={() => setDragOverUploadArea(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverUploadArea(false);
                    if (e.dataTransfer.files) {
                      handleProductImageFilesUpload(e.dataTransfer.files);
                    }
                  }}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer ${
                    dragOverUploadArea 
                      ? 'border-amber-500 bg-amber-500/10 scale-[1.01]' 
                      : 'border-slate-300 dark:border-slate-600 hover:border-amber-500/60 bg-white dark:bg-slate-900/50'
                  }`}
                  onClick={() => {
                    const inputEl = document.getElementById('product-file-upload-input');
                    if (inputEl) inputEl.click();
                  }}
                >
                  <input
                    id="product-file-upload-input"
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        handleProductImageFilesUpload(e.target.files);
                      }
                    }}
                  />
                  {isUploadingProductImage ? (
                    <div className="flex items-center justify-center gap-2 py-2 text-amber-500">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="font-bold text-xs">Processing and encoding product images...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 py-1">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                        Click to upload photos or drag & drop files here
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Supports JPG, PNG, WEBP, GIF (Multiple files allowed)
                      </div>
                    </div>
                  )}
                </div>

                {/* Or Paste Image URL */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="url"
                      placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                      value={productImageInputUrl}
                      onChange={(e) => setProductImageInputUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddProductImageUrl();
                        }
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddProductImageUrl}
                    className="bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 transition-all shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add URL</span>
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Quick High-Res Catalog Presets:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_PRODUCT_IMAGES.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          setEditingLaptop(prev => {
                            if (!prev) return prev;
                            const existing = Array.isArray(prev.images) ? prev.images : [];
                            return { ...prev, images: [...existing, preset.url] };
                          });
                          showToast(`Added ${preset.label} photo!`, 'success');
                        }}
                        className="bg-white dark:bg-slate-900 hover:bg-amber-500/10 hover:border-amber-500/40 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[10px] font-bold flex items-center gap-1 transition-all"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gallery List Thumbnails */}
                {Array.isArray(editingLaptop.images) && editingLaptop.images.length > 0 ? (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center justify-between">
                      <span>Current Photos Gallery ({editingLaptop.images.length})</span>
                      <span>★ First image is Primary Cover</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {editingLaptop.images.map((imgUrl, imgIdx) => (
                        <div
                          key={imgIdx}
                          className={`relative group rounded-xl overflow-hidden border bg-slate-900 aspect-video flex items-center justify-center ${
                            imgIdx === 0 
                              ? 'border-amber-500 ring-2 ring-amber-500/30' 
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as any).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80';
                            }}
                          />

                          {/* Primary Badge */}
                          {imgIdx === 0 && (
                            <span className="absolute top-1.5 left-1.5 bg-amber-500 text-slate-950 font-black text-[9px] uppercase px-1.5 py-0.5 rounded shadow-sm flex items-center gap-0.5">
                              ★ Primary
                            </span>
                          )}

                          {/* Hover Actions */}
                          <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1">
                            {imgIdx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryProductImage(imgIdx)}
                                className="bg-amber-500 hover:bg-amber-400 text-slate-950 p-1.5 rounded-lg text-[10px] font-black flex items-center gap-1"
                                title="Make this the primary cover photo"
                              >
                                <Check className="w-3 h-3" />
                                <span>Set Cover</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveProductImage(imgIdx)}
                              className="bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-lg text-[10px] font-black"
                              title="Delete photo"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Please upload or paste at least one photo for this product listing.</span>
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingLaptop.isFeatured)}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, isFeatured: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingLaptop.isDealOfTheDay)}
                    onChange={(e) => setEditingLaptop({ ...editingLaptop, isDealOfTheDay: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Flash Sale Deal of the Day</span>
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                {editingLaptop.id && (
                  <button
                    type="button"
                    onClick={() => {
                      if (editingLaptop.id) {
                        handleDeleteProduct(editingLaptop.id, editingLaptop.name || 'Product');
                      }
                    }}
                    className="p-3 bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded-xl transition-colors flex items-center justify-center shrink-0"
                    title="Delete Product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl shadow-md transition-all"
                >
                  Save Product to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT BANNER */}
      {bannerModalOpen && editingBanner && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                {editingBanner.id ? 'Edit Promotional Banner' : 'Add New Promotional Banner'}
              </h3>
              <button onClick={() => setBannerModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Banner Title / Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next-Gen Tech Mega Clearance"
                  value={editingBanner.title || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Subtitle / Deal Details</label>
                <input
                  type="text"
                  placeholder="e.g. Save up to 40% on Apple MacBooks, iPhones & Studio Audio"
                  value={editingBanner.subtitle || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Banner Image URL *</label>
                <input
                  type="text"
                  required
                  value={editingBanner.imageUrl || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, imageUrl: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={editingBanner.badge || 'PROMO'}
                    onChange={(e) => setEditingBanner({ ...editingBanner, badge: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Button Text</label>
                  <input
                    type="text"
                    value={editingBanner.buttonText || 'Shop Now'}
                    onChange={(e) => setEditingBanner({ ...editingBanner, buttonText: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 font-bold cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingBanner.active !== false}
                  onChange={(e) => setEditingBanner({ ...editingBanner, active: e.target.checked })}
                  className="accent-amber-500 w-4 h-4"
                />
                <span>Active on Homepage Carousel</span>
              </label>

              <div className="flex gap-2 pt-2">
                {editingBanner.id && (
                  <button
                    type="button"
                    onClick={() => {
                      if (editingBanner.id) {
                        handleDeleteBanner(editingBanner.id, editingBanner.title || 'Banner');
                      }
                    }}
                    className="p-3 bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded-xl transition-colors flex items-center justify-center shrink-0"
                    title="Delete Banner"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl shadow-md transition-all"
                >
                  Save Promotional Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ORDER DETAILS & COURIER DISPATCH */}
      {orderDetailModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-mono text-amber-500 font-bold uppercase">Order Fulfillment</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Order #{selectedOrder.orderId}
                </h3>
              </div>
              <button onClick={() => setOrderDetailModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">{selectedOrder.customer.fullName} ({selectedOrder.customer.mobile})</div>
                <div className="text-slate-500">{selectedOrder.customer.address}, {selectedOrder.customer.city}</div>
                <div className="font-black text-amber-600">Total: PKR {selectedOrder.grandTotal.toLocaleString()} ({selectedOrder.paymentMethod})</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Order Status</label>
                  <select
                    value={orderStatusVal}
                    onChange={(e) => setOrderStatusVal(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Received">Received</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Payment Status</label>
                  <select
                    value={paymentStatusVal}
                    onChange={(e) => setPaymentStatusVal(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified / Paid</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
              </div>

              {/* Order Verification & Confirmation Details Card */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {selectedOrder.confirmation?.status === 'Confirmed' || selectedOrder.orderStatus === 'Confirmed' ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-2.5 py-1 rounded-full text-xs border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        Order Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-2.5 py-1 rounded-full text-xs border border-amber-500/30">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        Awaiting Customer Confirmation
                      </span>
                    )}
                  </div>
                  {selectedOrder.confirmation?.confirmedAt && (
                    <span className="text-[10px] text-slate-400">
                      Confirmed on: {new Date(selectedOrder.confirmation.confirmedAt).toLocaleString()}
                    </span>
                  )}
                </div>

                {selectedOrder.confirmation?.confirmedVia && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                    Verified through: <span className="font-bold uppercase text-amber-600">{selectedOrder.confirmation.confirmedVia.replace('_', ' ')}</span>
                    {selectedOrder.confirmation.confirmedBy && ` by ${selectedOrder.confirmation.confirmedBy}`}
                  </div>
                )}

                {/* Verification Actions for Pending Orders */}
                {selectedOrder.confirmation?.status !== 'Confirmed' && selectedOrder.orderStatus !== 'Confirmed' && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={resendingOrderId === selectedOrder.orderId}
                      onClick={() => handleManualConfirmOrder(selectedOrder.orderId, 'phone_call')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] py-1.5 px-3 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Confirm via Phone Call</span>
                    </button>

                    <button
                      type="button"
                      disabled={resendingOrderId === selectedOrder.orderId}
                      onClick={() => handleManualConfirmOrder(selectedOrder.orderId, 'whatsapp')}
                      className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-[11px] py-1.5 px-3 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Confirm via WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      disabled={resendingOrderId === selectedOrder.orderId}
                      onClick={() => handleResendConfirmationLink(selectedOrder.orderId)}
                      className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-[11px] py-1.5 px-3 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${resendingOrderId === selectedOrder.orderId ? 'animate-spin' : ''}`} />
                      <span>Resend 1-Click Email Link</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Courier Partner & Tracking */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Courier Partner</label>
                  <select
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="TCS">TCS Express</option>
                    <option value="Leopard">Leopard Courier</option>
                    <option value="M&P">M&P Express</option>
                    <option value="Trax">Trax Logistics</option>
                    <option value="Rider">Rider Delivery</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Tracking Number</label>
                  <input
                    type="text"
                    placeholder="e.g. TCS982347182"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Email Audit Log & Idempotency Events */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-500" />
                    Email Event Audit Log (Duplicate Prevention)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {(selectedOrder.emailEvents || []).length} recorded event(s)
                  </span>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {(selectedOrder.emailEvents || []).length === 0 ? (
                    <div className="text-[11px] text-slate-400 italic py-1">No email events logged yet.</div>
                  ) : (
                    selectedOrder.emailEvents.map((evt, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md font-bold ${
                            evt.type === 'ORDER_CREATED'
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                              : evt.type === 'ORDER_CONFIRMED'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                          }`}>
                            {evt.type}
                          </span>
                          <span className="text-slate-500 font-mono">{evt.recipient}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-500 font-bold uppercase">{evt.status}</span>
                          <span className="text-slate-400">{new Date(evt.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Dispatch Email Trigger */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500">
                    Send dispatch email with tracking code to customer
                  </span>
                  <button
                    type="button"
                    disabled={resendingOrderId === selectedOrder.orderId || !trackingNumber}
                    onClick={() => handleSendDispatchEmail(selectedOrder.orderId)}
                    className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-[10px] py-1.5 px-3 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-40"
                  >
                    {resendingOrderId === selectedOrder.orderId ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Send className="w-3 h-3" />
                    )}
                    <span>Send Dispatch Email</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleSaveOrderTracking}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-3 rounded-xl shadow-md transition-all text-xs"
                >
                  Save & Update Status
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(selectedOrder.orderId)}
                  className="p-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl"
                  title="Delete Order"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SEND TEST EMAIL */}
      {testEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">
                    Send Instant Test Email
                  </h3>
                  <span className="text-[11px] text-slate-400">Verify SMTP or Local Mail Engine Delivery</span>
                </div>
              </div>
              <button onClick={() => setTestEmailModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendTestEmail} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Target Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="e.g. zulqarnain.ztoz@gmail.com"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Subject Header *</label>
                <input
                  type="text"
                  required
                  value={testEmailSubject}
                  onChange={(e) => setTestEmailSubject(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Message Content *</label>
                <textarea
                  rows={4}
                  required
                  value={testEmailBody}
                  onChange={(e) => setTestEmailBody(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono leading-relaxed"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTestEmailModalOpen(false)}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingTestEmail}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  {sendingTestEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Test...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Dispatch Email</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DISBURSE PAYOUT */}
      {payoutModalOpen && selectedPayout && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">
                    Disburse Vendor Funds
                  </h3>
                  <span className="text-[11px] text-slate-400">Payout #{selectedPayout.id}</span>
                </div>
              </div>
              <button onClick={() => setPayoutModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Vendor Store:</span>
                <span className="font-black text-slate-900 dark:text-white">{selectedPayout.storeName || selectedPayout.storeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Withdrawal Amount:</span>
                <span className="font-black text-amber-500 text-sm">PKR {selectedPayout.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transfer Method:</span>
                <span className="font-bold uppercase text-slate-900 dark:text-white">{selectedPayout.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Account Details:</span>
                <span className="font-mono text-slate-900 dark:text-white">{selectedPayout.accountDetails}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-bold text-slate-900 dark:text-white block">
                Transaction Reference / Bank Slip Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TRX-982736192 or MBL-8827"
                value={payoutRefInput}
                onChange={(e) => setPayoutRefInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono font-bold"
              />
              <span className="text-[10px] text-slate-400 block">
                This transaction reference will be saved and sent to the merchant's financial ledger.
              </span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayoutModalOpen(false)}
                className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loadingAction}
                onClick={() => handleDisbursePayout(selectedPayout.id)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
              >
                {loadingAction ? 'Processing...' : 'Confirm & Disburse'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: STORE LIFECYCLE ACTION & DELETION */}
      {storeActionModalOpen && selectedStoreForAction && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  storeActionType === 'delete' 
                    ? 'bg-red-500/10 text-red-500' 
                    : storeActionType === 'restore' 
                    ? 'bg-emerald-500/10 text-emerald-500' 
                    : 'bg-amber-500/10 text-amber-500'
                }`}>
                  {storeActionType === 'delete' ? (
                    <Trash2 className="w-5 h-5" />
                  ) : storeActionType === 'restore' ? (
                    <RotateCcw className="w-5 h-5" />
                  ) : storeActionType === 'perm_restrict' ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : storeActionType === 'schedule_restrict' ? (
                    <Calendar className="w-5 h-5" />
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {storeActionType === 'delete' && 'Permanently Delete Store'}
                    {storeActionType === 'temp_restrict' && 'Temporarily Restrict Store'}
                    {storeActionType === 'perm_restrict' && 'Permanently Restrict Store'}
                    {storeActionType === 'deactivate' && 'Deactivate Store'}
                    {storeActionType === 'schedule_restrict' && 'Schedule Restriction Window'}
                    {storeActionType === 'restore' && 'Restore Store to Active Status'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Store: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedStoreForAction.storeName}</span>
                  </p>
                </div>
              </div>
              <button onClick={() => setStoreActionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content per action */}
            {storeActionType === 'delete' ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-2xl text-xs text-red-800 dark:text-red-300 space-y-1.5">
                  <div className="font-black flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>CRITICAL WARNING: This action cannot be reversed!</span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    Deleting <strong>{selectedStoreForAction.storeName}</strong> will permanently remove the store profile, merchant configurations, associated catalog products, inventory counters, and vendor seller status from the database.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    To confirm, please type the store name: <strong className="text-red-500 select-all font-mono">{selectedStoreForAction.storeName}</strong>
                  </label>
                  <input
                    type="text"
                    placeholder={`Type "${selectedStoreForAction.storeName}"`}
                    value={storeDeleteConfirmInput}
                    onChange={(e) => setStoreDeleteConfirmInput(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-red-300 dark:border-red-800/80 rounded-xl p-3 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
                    autoFocus
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Temporary restriction duration options */}
                {storeActionType === 'temp_restrict' && (
                  <div className="space-y-2.5">
                    <label className="font-bold text-slate-800 dark:text-slate-200 block">
                      Restriction Duration *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[6, 12, 24, 48, 72, 168].map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => {
                            setStoreTempDurationHours(hrs);
                            setStoreCustomEndDate('');
                          }}
                          className={`py-2 px-2.5 rounded-xl font-bold text-xs border text-center transition-all ${
                            storeTempDurationHours === hrs && !storeCustomEndDate
                              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/50'
                          }`}
                        >
                          {hrs < 24 ? `${hrs} Hours` : `${hrs / 24} Day${hrs > 24 ? 's' : ''}`}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="font-medium text-slate-500 block mb-1 text-[11px]">
                        Or Set Exact Custom Expiration Date & Time:
                      </label>
                      <input
                        type="datetime-local"
                        value={storeCustomEndDate}
                        onChange={(e) => setStoreCustomEndDate(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* Scheduled restriction options */}
                {storeActionType === 'schedule_restrict' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Start Date & Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={storeScheduledStartAt}
                        onChange={(e) => setStoreScheduledStartAt(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        End Date & Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={storeScheduledEndAt}
                        onChange={(e) => setStoreScheduledEndAt(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* Reason / Admin note */}
                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    {storeActionType === 'restore' ? 'Restoration Notes' : 'Reason / Policy Violation Note *'}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      storeActionType === 'restore'
                        ? 'e.g. Compliance verified and KYC updated. Reinstating vendor status.'
                        : 'e.g. Quality complaint investigation pending, or late order fulfillment rate exceeded threshold.'
                    }
                    value={storeActionReason}
                    onChange={(e) => setStoreActionReason(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-medium resize-none"
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={isExecutingStoreAction}
                onClick={() => setStoreActionModalOpen(false)}
                className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  isExecutingStoreAction ||
                  (storeActionType === 'delete' &&
                    storeDeleteConfirmInput.trim().toLowerCase() !== selectedStoreForAction.storeName.trim().toLowerCase())
                }
                onClick={handleExecuteStoreAction}
                className={`flex-1 font-black text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 ${
                  storeActionType === 'delete'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : storeActionType === 'restore'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {isExecutingStoreAction ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Executing Action...</span>
                  </>
                ) : (
                  <>
                    {storeActionType === 'delete' && <Trash2 className="w-4 h-4" />}
                    {storeActionType === 'restore' && <RotateCcw className="w-4 h-4" />}
                    {storeActionType === 'temp_restrict' && <Clock className="w-4 h-4" />}
                    {storeActionType === 'perm_restrict' && <ShieldAlert className="w-4 h-4" />}
                    {storeActionType === 'schedule_restrict' && <Calendar className="w-4 h-4" />}
                    {storeActionType === 'deactivate' && <Ban className="w-4 h-4" />}
                    <span>Confirm & Execute</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: STORE DETAILS INSPECTOR */}
      {selectedStoreDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-lg border border-amber-500/20">
                  {selectedStoreDetails.storeLogo ? (
                    <img src={selectedStoreDetails.storeLogo} alt="" className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    selectedStoreDetails.storeName.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      {selectedStoreDetails.storeName}
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400">
                      ID: {selectedStoreDetails.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Slug: <code className="text-amber-500 font-bold">zentor.pk/store/{selectedStoreDetails.storeSlug || selectedStoreDetails.id}</code>
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedStoreDetails(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status & Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-black ${
                  selectedStoreDetails.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : selectedStoreDetails.status === 'temporarily_restricted'
                    ? 'bg-amber-500/10 text-amber-500'
                    : selectedStoreDetails.status === 'permanently_restricted'
                    ? 'bg-red-500/10 text-red-500'
                    : 'bg-slate-500/10 text-slate-400'
                }`}>
                  {(selectedStoreDetails.status || 'Active').replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Catalog Items</span>
                <span className="text-base font-black text-slate-900 dark:text-white mt-0.5 block">
                  {selectedStoreDetails.totalProducts || 0} Products
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Sales</span>
                <span className="text-base font-black text-amber-500 mt-0.5 block">
                  PKR {(selectedStoreDetails.totalSales || 0).toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Created On</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                  {selectedStoreDetails.createdAt ? new Date(selectedStoreDetails.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>

            {/* Merchant Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-500" />
                <span>Merchant / Owner Profile</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 block text-[11px]">Owner Full Name:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedStoreDetails.ownerName || 'Verified Merchant'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Owner Email:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {selectedStoreDetails.ownerEmail || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Contact Phone / Mobile:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {selectedStoreDetails.ownerPhone || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">CNIC / Tax NTN:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {selectedStoreDetails.taxNumber || selectedStoreDetails.cnic || 'Verified'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block text-[11px]">Store Business Address:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedStoreDetails.storeAddress || selectedStoreDetails.businessAddress || 'Hafeez Centre / Main Market, Lahore, Pakistan'}
                  </span>
                </div>
              </div>
            </div>

            {/* Restriction Note if any */}
            {selectedStoreDetails.restrictionReason && (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-2xl text-xs space-y-1">
                <span className="font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Restriction Notice on File:</span>
                </span>
                <p className="text-amber-700 dark:text-amber-400">
                  {selectedStoreDetails.restrictionReason}
                </p>
                {selectedStoreDetails.restrictedUntil && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-500 font-bold pt-1">
                    Expires on: {new Date(selectedStoreDetails.restrictedUntil).toLocaleString()}
                  </p>
                )}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  const store = selectedStoreDetails;
                  setSelectedStoreDetails(null);
                  handleOpenStoreAuditLogs(store);
                }}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
              >
                <History className="w-3.5 h-3.5" />
                <span>View Full Audit Logs</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const store = selectedStoreDetails;
                    setSelectedStoreDetails(null);
                    handleOpenStoreAction(store, 'temp_restrict');
                  }}
                  className="bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-slate-950 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Restrict</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const store = selectedStoreDetails;
                    setSelectedStoreDetails(null);
                    handleOpenStoreAction(store, 'delete');
                  }}
                  className="bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: STORE AUDIT LOGS VIEWER */}
      {storeAuditLogsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Store Governance & Audit Logs
                  </h3>
                  <p className="text-xs text-slate-500">
                    Complete immutable log of all restriction, restore, and administrative lifecycle events.
                  </p>
                </div>
              </div>
              <button onClick={() => setStoreAuditLogsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingStoreAuditLogs ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                <span className="font-bold text-xs">Loading store governance records...</span>
              </div>
            ) : storeAuditLogsList.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="font-bold text-xs">No administrative actions or restrictions recorded yet.</p>
                <p className="text-[11px]">All vendor lifecycle actions will appear here with administrative timestamps.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                {storeAuditLogsList.map((log: any, lIdx: number) => (
                  <div
                    key={log.id || lIdx}
                    className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          log.action?.includes('delete')
                            ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                            : log.action?.includes('restore')
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {log.action?.replace(/_/g, ' ') || 'ACTION'}
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">
                          Store: {log.storeName || log.storeId}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                      </span>
                    </div>

                    {log.reason && (
                      <p className="text-slate-700 dark:text-slate-300 font-medium">
                        <strong>Reason / Note:</strong> {log.reason}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-200 dark:border-slate-700/60 pt-2">
                      <span>
                        Performed By: <strong className="text-slate-700 dark:text-slate-300">{log.performedByName || log.performedByEmail || 'Super Admin'}</strong>
                      </span>
                      {log.previousStatus && log.newStatus && (
                        <span>
                          Status: <code className="text-slate-400">{log.previousStatus}</code> → <code className="text-amber-500 font-bold">{log.newStatus}</code>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStoreAuditLogsModalOpen(false)}
                className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition-colors"
              >
                Close Audit Logs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteConfirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {deleteConfirmModal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl text-xs text-slate-700 dark:text-slate-300 font-medium">
              {deleteConfirmModal.message}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteConfirmModal({ isOpen: false, type: 'product' })}
                className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastNotification && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold ${
              toastNotification.type === 'success'
                ? 'bg-emerald-950 text-emerald-200 border-emerald-800'
                : 'bg-red-950 text-red-200 border-red-800'
            }`}
          >
            {toastNotification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            )}
            <span>{toastNotification.message}</span>
            <button
              onClick={() => setToastNotification(null)}
              className="ml-2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
