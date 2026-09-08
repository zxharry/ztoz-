import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SellerApplication, CategoryItem, SellerStore, Product } from '../types';
import { CATEGORIES } from '../data/initialLaptops';
import {
  Store,
  ShieldCheck,
  Truck,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  Upload,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Building,
  CreditCard,
  FileText,
  User,
  Sparkles,
  Lock,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  Package,
  Award,
  DollarSign,
  Zap,
  Globe,
  Clock,
  Image as ImageIcon,
  Plus,
  Trash2,
  Edit2,
  Save,
  Check,
  ExternalLink,
  ShieldAlert,
  RefreshCw,
  Layers,
  Sliders,
  X,
  Copy,
  Eye,
  Star,
  Search,
  CheckCircle2,
  Building2,
  MessageCircle,
  SlidersHorizontal,
  Tag,
  Cpu,
  HardDrive,
  Monitor,
  Battery,
  Shield,
  Award as AwardIcon
} from 'lucide-react';

// Preset Store Logos for Instant Multi-Store Creation
const PRESET_STORE_LOGOS = [
  { name: 'Tech Master', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80' },
  { name: 'Gadget Vault', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=300&q=80' },
  { name: 'Alpha Laptops', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80' },
  { name: 'Elite Hardware', url: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=300&q=80' },
  { name: 'Urban Retail', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=300&q=80' },
  { name: 'Gaming Zone', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=300&q=80' }
];

// Preset Store Banners
const PRESET_STORE_BANNERS = [
  { name: 'Dark Cyber Neon', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Minimalist Tech Studio', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Showroom Showcase', url: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1600&q=80' },
  { name: 'Hardware Hub Desk', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80' }
];

interface SellerRegistrationPageProps {
  categories?: CategoryItem[];
  setActiveTab: (tab: string) => void;
  setSelectedStoreSlug?: (slug: string) => void;
  onSelectProduct?: (product: Product) => void;
}

export const SellerRegistrationPage: React.FC<SellerRegistrationPageProps> = ({ 
  categories = CATEGORIES, 
  setActiveTab,
  setSelectedStoreSlug,
  onSelectProduct
}) => {
  const { user, token, applyForSeller, register, openAuthModal, openNewStore } = useAuth();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [authMode, setAuthMode] = useState<'existing' | 'new'>(user ? 'existing' : 'new');

  // Account creation fields for new users
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountPhone, setAccountPhone] = useState('');

  // Seller store form data
  const [formData, setFormData] = useState<SellerApplication>({
    storeName: '',
    tagline: '',
    description: '',
    logoUrl: '',
    bannerUrl: '',
    phone: user?.phone || '',
    whatsapp: user?.phone || '',
    email: user?.email || '',
    city: 'Lahore',
    address: '',
    departments: ['Electronics', 'Fashion & Clothing'],
    returnPolicy: '7 Days Replacement Warranty for any hardware or manufacturing defects. Products must be returned in original undamaged condition with full packaging.',
    shippingPolicy: 'Dispatched within 24 hours of order confirmation. Nationwide delivery across Pakistan via express couriers with live tracking.',
    businessRegistration: '',
    taxId: '',
    bankTitle: '',
    bankAccountNumber: '',
    bankName: 'Meezan Bank',
    easyPaisaNumber: '',
    jazzCashNumber: '',
    acceptedTerms: false
  });

  const [existingApp, setExistingApp] = useState<SellerApplication | null>(null);
  const [myStore, setMyStore] = useState<SellerStore | null>(null);
  const [myStores, setMyStores] = useState<SellerStore[]>([]);
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [loadingStoreData, setLoadingStoreData] = useState<boolean>(false);
  const [copiedSlug, setCopiedSlug] = useState<boolean>(false);

  // Store Setting & Product Listing Management States
  const [activeManageTab, setActiveManageTab] = useState<'overview' | 'catalog' | 'settings' | 'new-product'>('overview');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [productSuccess, setProductSuccess] = useState<string | null>(null);
  const [productImageInputUrl, setProductImageInputUrl] = useState('');
  const [isUploadingProductImage, setIsUploadingProductImage] = useState(false);
  const [dragOverUploadArea, setDragOverUploadArea] = useState(false);

  // Multi-Store Management State
  const [openStoreModalOpen, setOpenStoreModalOpen] = useState(false);
  const [openingStore, setOpeningStore] = useState(false);
  const [newStoreForm, setNewStoreForm] = useState({
    storeName: '',
    tagline: '',
    description: '',
    logoUrl: PRESET_STORE_LOGOS[0].url,
    bannerUrl: PRESET_STORE_BANNERS[0].url,
    city: 'Lahore',
    address: '',
    phone: user?.phone || '',
    whatsapp: user?.phone || '',
    departments: ['Electronics', 'Laptops & Computers'],
    returnPolicy: '7 Days Replacement & Checking Warranty for any hardware issues.',
    shippingPolicy: 'Dispatched within 24 hours via express couriers nationwide with live tracking.',
    bankName: 'Meezan Bank',
    bankTitle: '',
    bankAccountNumber: '',
    easyPaisaNumber: '',
    jazzCashNumber: ''
  });

  // Catalog tab controls
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('all');
  const [quickEditProduct, setQuickEditProduct] = useState<Product | null>(null);
  const [quickPrice, setQuickPrice] = useState('');
  const [quickStock, setQuickStock] = useState('');
  const [savingQuickEdit, setSavingQuickEdit] = useState(false);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState<string | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Full Rich Product Editor for Already Listed Products
  const [fullEditingProduct, setFullEditingProduct] = useState<Product | null>(null);
  const [editActiveTab, setEditActiveTab] = useState<'basic' | 'pricing' | 'specs' | 'media' | 'description'>('basic');
  const [savingFullEdit, setSavingFullEdit] = useState(false);
  const [editImageInputUrl, setEditImageInputUrl] = useState('');
  const [isUploadingEditImage, setIsUploadingEditImage] = useState(false);
  const [editIncludeInput, setEditIncludeInput] = useState('');
  const [editProductForm, setEditProductForm] = useState<{
    id: string;
    name: string;
    category: string;
    subCategory: string;
    brand: string;
    model: string;
    price: string;
    marketPrice: string;
    stock: string;
    condition: string;
    warranty: string;
    sku: string;
    processor: string;
    ram: string;
    storage: string;
    displaySize: string;
    graphics: string;
    color: string;
    batteryHealth: string;
    ports: string;
    weight: string;
    includes: string[];
    description: string;
    images: string[];
    isFeatured: boolean;
    isDealOfTheDay: boolean;
    isWholesaleAvailable: boolean;
    wholesalePrice: string;
    wholesaleMinQty: string;
    badge: string;
  }>({
    id: '',
    name: '',
    category: 'Electronics',
    subCategory: 'Laptops & Computers',
    brand: '',
    model: '',
    price: '',
    marketPrice: '',
    stock: '5',
    condition: 'Fresh Imported',
    warranty: '1 Month Checking Warranty',
    sku: '',
    processor: '',
    ram: '',
    storage: '',
    displaySize: '',
    graphics: '',
    color: '',
    batteryHealth: '',
    ports: '',
    weight: '',
    includes: ['Original Charger / Power Adapter', 'Checking Warranty Card'],
    description: '',
    images: [],
    isFeatured: false,
    isDealOfTheDay: false,
    isWholesaleAvailable: false,
    wholesalePrice: '',
    wholesaleMinQty: '5',
    badge: ''
  });

  // Fetch store data, products, and applications
  const fetchStoreData = async () => {
    setLoadingStoreData(true);
    try {
      const authHeader = token ? { 'Authorization': `Bearer ${token}` } : {};

      // 1. Fetch active store
      const storeRes = await fetch('/api/seller/my-store', { headers: authHeader }).catch(() => null);
      if (storeRes && storeRes.ok) {
        const data = await storeRes.json();
        if (data && (data.success || data.store)) {
          const storeData: SellerStore = data.store || data;
          setMyStore(storeData);
          setFormData(prev => ({
            ...prev,
            storeName: storeData.storeName || prev.storeName,
            tagline: storeData.tagline || prev.tagline,
            description: storeData.description || prev.description,
            logoUrl: storeData.logoUrl || storeData.storeLogo || prev.logoUrl,
            bannerUrl: storeData.bannerUrl || storeData.storeBanner || prev.bannerUrl,
            phone: storeData.phone || prev.phone,
            whatsapp: storeData.whatsapp || prev.whatsapp,
            email: storeData.email || storeData.sellerEmail || prev.email,
            city: storeData.city || prev.city,
            address: storeData.address || prev.address,
            returnPolicy: storeData.returnPolicy || prev.returnPolicy,
            shippingPolicy: storeData.shippingPolicy || prev.shippingPolicy,
            bankName: storeData.bankName || prev.bankName,
            bankTitle: storeData.bankTitle || prev.bankTitle,
            bankAccountNumber: storeData.bankAccountNumber || prev.bankAccountNumber,
            easyPaisaNumber: storeData.easyPaisaNumber || prev.easyPaisaNumber,
            jazzCashNumber: storeData.jazzCashNumber || prev.jazzCashNumber,
            departments: storeData.departments || prev.departments
          }));
        }
      }

      // 2. Fetch all stores for this seller/admin
      const storesRes = await fetch('/api/seller/my-stores', { headers: authHeader }).catch(() => null);
      if (storesRes && storesRes.ok) {
        const data = await storesRes.json();
        if (data && data.success && Array.isArray(data.stores)) {
          setMyStores(data.stores);
        }
      }

      // 3. Fetch products for this store
      const productsRes = await fetch('/api/seller/products', { headers: authHeader }).catch(() => null);
      if (productsRes && productsRes.ok) {
        const data = await productsRes.json();
        if (data && data.success && Array.isArray(data.products)) {
          setStoreProducts(data.products);
        }
      }
    } catch (err) {
      console.error('Error fetching store data:', err);
    } finally {
      setLoadingStoreData(false);
    }
  };

  // Sync user info and existing application if user is logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        whatsapp: prev.whatsapp || user.phone || ''
      }));
      setAuthMode('existing');
    }

    if (user && token) {
      fetch('/api/sellers/my-application', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(async r => {
          try {
            const text = await r.text();
            return JSON.parse(text);
          } catch {
            return { success: false };
          }
        })
        .then(data => {
          if (data && data.success && data.application) {
            setExistingApp(data.application);
            setFormData(prev => ({
              ...prev,
              ...data.application,
              phone: data.application.phone || user?.phone || prev.phone,
              email: data.application.email || user?.email || prev.email,
              acceptedTerms: true
            }));
          }
        })
        .catch(() => {});

      fetchStoreData();
    }
  }, [user, token]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // New Product Form State
  const [productForm, setProductForm] = useState<{
    name: string;
    category: string;
    subCategory: string;
    brand: string;
    price: string;
    marketPrice: string;
    stock: string;
    condition: string;
    warranty: string;
    sku: string;
    processor: string;
    ram: string;
    storage: string;
    displaySize: string;
    color: string;
    batteryHealth: string;
    ports: string;
    weight: string;
    includes: string[];
    description: string;
    images: string[];
    isFeatured: boolean;
    isDealOfTheDay: boolean;
  }>({
    name: '',
    category: 'Electronics',
    subCategory: 'Laptops & Computers',
    brand: '',
    price: '',
    marketPrice: '',
    stock: '5',
    condition: 'Fresh Imported',
    warranty: '1 Month Checking Warranty',
    sku: '',
    processor: '',
    ram: '',
    storage: '',
    displaySize: '',
    color: '',
    batteryHealth: '',
    ports: '',
    weight: '',
    includes: ['Original Charger / Power Adapter', 'Checking Warranty Card', 'Protective Packaging'],
    description: '',
    images: [],
    isFeatured: false,
    isDealOfTheDay: false
  });

  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  // Handle multiple product image uploads (drag & drop / file selection)
  const handleProductImageFilesUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploadingProductImage(true);
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            image: base64Data,
            fileName: file.name,
            contentType: file.type
          })
        });
        const data = await res.json();
        if (data && data.url) {
          newUrls.push(data.url);
        } else {
          newUrls.push(base64Data);
        }
      } catch (err) {
        const mockUrl = URL.createObjectURL(file);
        newUrls.push(mockUrl);
      }
    }

    if (newUrls.length > 0) {
      setProductForm(prev => ({
        ...prev,
        images: [...prev.images, ...newUrls]
      }));
      setProductSuccess(`Added ${newUrls.length} photo(s) to product gallery!`);
      setTimeout(() => setProductSuccess(null), 3000);
    }
    setIsUploadingProductImage(false);
  };

  // Add Product Image URL
  const handleAddProductImageUrl = () => {
    const trimmed = productImageInputUrl.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
      setProductForm(prev => ({
        ...prev,
        images: [...prev.images, trimmed]
      }));
      setProductImageInputUrl('');
      setProductSuccess('Photo URL added to product gallery!');
      setTimeout(() => setProductSuccess(null), 3000);
    } catch {
      setErrorMsg('Please enter a valid image URL (e.g. https://...)');
      setTimeout(() => setErrorMsg(null), 3000);
    }
  };

  const handleRemoveProductImage = (index: number) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSetPrimaryProductImage = (index: number) => {
    setProductForm(prev => {
      const imgs = [...prev.images];
      const selected = imgs.splice(index, 1)[0];
      return { ...prev, images: [selected, ...imgs] };
    });
  };

  // Save Store Settings Handler
  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg('Please sign in to save store settings.');
      return;
    }
    setSavingSettings(true);
    setSettingsSuccess(null);

    try {
      const res = await fetch('/api/seller/my-store', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: myStore?.id,
          storeName: formData.storeName,
          tagline: formData.tagline,
          description: formData.description,
          logoUrl: formData.logoUrl,
          storeLogo: formData.logoUrl,
          bannerUrl: formData.bannerUrl,
          storeBanner: formData.bannerUrl,
          phone: formData.phone,
          whatsapp: formData.whatsapp,
          email: formData.email,
          city: formData.city,
          address: formData.address,
          returnPolicy: formData.returnPolicy,
          shippingPolicy: formData.shippingPolicy,
          bankName: formData.bankName,
          bankTitle: formData.bankTitle,
          bankAccountNumber: formData.bankAccountNumber,
          easyPaisaNumber: formData.easyPaisaNumber,
          jazzCashNumber: formData.jazzCashNumber
        })
      });
      const data = await res.json();
      if (data.success) {
        setSettingsSuccess('Store settings and branding saved successfully!');
        if (data.store) setMyStore(data.store);
        setTimeout(() => setSettingsSuccess(null), 4000);
      } else {
        setErrorMsg(data.error || data.message || 'Failed to save store settings.');
        setTimeout(() => setErrorMsg(null), 4000);
      }
    } catch (err) {
      setErrorMsg('Network error saving store settings.');
      setTimeout(() => setErrorMsg(null), 4000);
    } finally {
      setSavingSettings(false);
    }
  };

  // Toggle Featured Status for Product
  const handleToggleFeaturedProduct = async (product: Product) => {
    if (!token) return;
    setTogglingFeaturedId(product.id);
    try {
      const res = await fetch(`/api/seller/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isFeatured: !product.isFeatured })
      });
      const data = await res.json();
      if (data.success) {
        setStoreProducts(prev => prev.map(p => p.id === product.id ? { ...p, isFeatured: !p.isFeatured } : p));
      }
    } catch (err) {
      console.error('Error toggling featured status:', err);
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  // Handle Create New Store Branch
  const handleCreateNewStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg('Please sign in to open a new store.');
      return;
    }
    if (!newStoreForm.storeName.trim()) {
      setErrorMsg('Store Name is required to open a storefront.');
      return;
    }

    setOpeningStore(true);
    setErrorMsg(null);

    try {
      let createdStore: SellerStore | null = null;
      if (openNewStore) {
        createdStore = await openNewStore(newStoreForm);
      } else {
        const res = await fetch('/api/seller/open-store', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newStoreForm)
        });
        const data = await res.json();
        if (data.success && data.store) {
          createdStore = data.store;
        } else {
          throw new Error(data.message || data.error || 'Failed to open store.');
        }
      }

      if (createdStore) {
        setMyStores(prev => [createdStore!, ...prev.filter(s => s.id !== createdStore!.id)]);
        setMyStore(createdStore);
        setOpenStoreModalOpen(false);
        setSettingsSuccess(`🎉 Congratulations! Store "${createdStore.storeName}" is live on Zentor. You can now list inventory for this branch.`);
        setTimeout(() => setSettingsSuccess(null), 6000);
        fetchStoreData();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error creating new store branch.');
      setTimeout(() => setErrorMsg(null), 5000);
    } finally {
      setOpeningStore(false);
    }
  };

  // Open Full Rich Product Editor for Already Listed Products
  const handleOpenFullEditProduct = (product: Product) => {
    setFullEditingProduct(product);
    setEditActiveTab('basic');
    setEditProductForm({
      id: product.id,
      name: product.name || '',
      category: product.category || 'Electronics',
      subCategory: product.subCategory || 'Laptops & Computers',
      brand: product.brand || '',
      model: product.model || '',
      price: (product.price || 0).toString(),
      marketPrice: (product.marketPrice || product.price || 0).toString(),
      stock: (product.stock !== undefined ? product.stock : 1).toString(),
      condition: product.condition || 'Fresh Imported',
      warranty: product.warranty || '1 Month Checking Warranty',
      sku: product.sku || '',
      processor: product.processor || '',
      ram: product.ram || '',
      storage: product.storage || '',
      displaySize: product.displaySize || '',
      graphics: product.graphics || '',
      color: product.color || '',
      batteryHealth: product.batteryHealth || '',
      ports: product.ports || '',
      weight: product.weight || '',
      includes: Array.isArray(product.includes) && product.includes.length > 0 
        ? product.includes 
        : ['Original Charger / Power Adapter', 'Checking Warranty Card', 'Protective Packaging'],
      description: product.description || '',
      images: Array.isArray(product.images) && product.images.length > 0 
        ? product.images 
        : ((product as any).image ? [(product as any).image] : []),
      isFeatured: !!product.isFeatured,
      isDealOfTheDay: !!product.flashSale,
      isWholesaleAvailable: !!product.isWholesaleAvailable,
      wholesalePrice: (product.wholesalePrice || product.price || 0).toString(),
      wholesaleMinQty: (product.wholesaleMinQty || 5).toString(),
      badge: product.badge || ''
    });
  };

  // Upload Images for Product Being Edited
  const handleEditImageFilesUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploadingEditImage(true);
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            image: base64Data,
            fileName: file.name,
            contentType: file.type
          })
        });
        const data = await res.json();
        if (data && data.url) {
          newUrls.push(data.url);
        } else {
          newUrls.push(base64Data);
        }
      } catch {
        const mockUrl = URL.createObjectURL(file);
        newUrls.push(mockUrl);
      }
    }

    if (newUrls.length > 0) {
      setEditProductForm(prev => ({
        ...prev,
        images: [...prev.images, ...newUrls]
      }));
    }
    setIsUploadingEditImage(false);
  };

  // Add Image URL for Product Being Edited
  const handleAddEditImageUrl = () => {
    const trimmed = editImageInputUrl.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
      setEditProductForm(prev => ({
        ...prev,
        images: [...prev.images, trimmed]
      }));
      setEditImageInputUrl('');
    } catch {
      setErrorMsg('Please enter a valid image URL');
      setTimeout(() => setErrorMsg(null), 3000);
    }
  };

  // Remove Image from Product Being Edited
  const handleRemoveEditImage = (index: number) => {
    setEditProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // Set Primary Image for Product Being Edited
  const handleSetPrimaryEditImage = (index: number) => {
    setEditProductForm(prev => {
      const imgs = [...prev.images];
      const selected = imgs.splice(index, 1)[0];
      return { ...prev, images: [selected, ...imgs] };
    });
  };

  // Auto-format Spec Template for Description
  const handleAutoFormatSpecs = () => {
    const formatted = `### 🌟 Key Specifications & Highlights:
- **Processor**: ${editProductForm.processor || 'High-performance CPU'}
- **Memory / RAM**: ${editProductForm.ram || 'Fast DDR Memory'}
- **Storage**: ${editProductForm.storage || 'High-Speed NVMe SSD'}
- **Display**: ${editProductForm.displaySize || 'Premium Vivid Screen'}
- **Graphics**: ${editProductForm.graphics || 'Integrated / Dedicated GPU'}
- **Battery Health**: ${editProductForm.batteryHealth || 'Excellent Battery Life & Backup'}
- **Condition**: ${editProductForm.condition} (100% Tested & Verified)
- **Warranty**: ${editProductForm.warranty}

${editProductForm.description || 'Full hardware check completed. Ready for immediate dispatch.'}`;
    setEditProductForm(prev => ({ ...prev, description: formatted }));
  };

  // Save Full Edited Product
  const handleSaveFullEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullEditingProduct || !token) return;
    if (!editProductForm.name.trim()) {
      setErrorMsg('Product name is required');
      return;
    }
    if (!editProductForm.price || Number(editProductForm.price) <= 0) {
      setErrorMsg('A valid selling price is required');
      return;
    }

    setSavingFullEdit(true);
    try {
      const updatedPayload = {
        name: editProductForm.name.trim(),
        category: editProductForm.category,
        subCategory: editProductForm.subCategory,
        brand: editProductForm.brand.trim() || 'Generic',
        model: editProductForm.model.trim(),
        price: Number(editProductForm.price),
        marketPrice: Number(editProductForm.marketPrice) || Number(editProductForm.price),
        stock: Number(editProductForm.stock) >= 0 ? Number(editProductForm.stock) : 1,
        condition: editProductForm.condition,
        warranty: editProductForm.warranty,
        sku: editProductForm.sku.trim() || (`SKU-${Date.now().toString().slice(-6)}`),
        processor: editProductForm.processor.trim(),
        ram: editProductForm.ram.trim(),
        storage: editProductForm.storage.trim(),
        displaySize: editProductForm.displaySize.trim(),
        graphics: editProductForm.graphics.trim(),
        color: editProductForm.color.trim(),
        batteryHealth: editProductForm.batteryHealth.trim(),
        ports: editProductForm.ports.trim(),
        weight: editProductForm.weight.trim(),
        includes: editProductForm.includes,
        description: editProductForm.description.trim(),
        images: editProductForm.images.length > 0 ? editProductForm.images : ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80'],
        isFeatured: editProductForm.isFeatured,
        flashSale: editProductForm.isDealOfTheDay,
        isWholesaleAvailable: editProductForm.isWholesaleAvailable,
        wholesalePrice: Number(editProductForm.wholesalePrice) || Number(editProductForm.price),
        wholesaleMinQty: Number(editProductForm.wholesaleMinQty) || 5,
        badge: editProductForm.badge.trim()
      };

      const res = await fetch(`/api/seller/products/${fullEditingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedPayload)
      });

      const data = await res.json();
      if (data.success) {
        setStoreProducts(prev => prev.map(p => p.id === fullEditingProduct.id ? {
          ...p,
          ...updatedPayload
        } : p));
        setFullEditingProduct(null);
        setProductSuccess(`"${editProductForm.name}" updated successfully with all specifications!`);
        setTimeout(() => setProductSuccess(null), 4000);
      } else {
        setErrorMsg(data.message || 'Failed to update product');
        setTimeout(() => setErrorMsg(null), 4000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error updating product');
      setTimeout(() => setErrorMsg(null), 4000);
    } finally {
      setSavingFullEdit(false);
    }
  };

  // Quick Edit Price and Stock for Product
  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditProduct || !token) return;
    setSavingQuickEdit(true);

    try {
      const res = await fetch(`/api/seller/products/${quickEditProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          price: Number(quickPrice) || quickEditProduct.price,
          stock: Number(quickStock) >= 0 ? Number(quickStock) : quickEditProduct.stock
        })
      });
      const data = await res.json();
      if (data.success) {
        setStoreProducts(prev => prev.map(p => p.id === quickEditProduct.id ? {
          ...p,
          price: Number(quickPrice) || p.price,
          stock: Number(quickStock) >= 0 ? Number(quickStock) : p.stock
        } : p));
        setQuickEditProduct(null);
      } else {
        setErrorMsg(data.message || 'Failed to update product');
        setTimeout(() => setErrorMsg(null), 3000);
      }
    } catch (err) {
      setErrorMsg('Error updating product');
      setTimeout(() => setErrorMsg(null), 3000);
    } finally {
      setSavingQuickEdit(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${product.name}" from this store?`)) {
      return;
    }
    if (!token) return;
    setDeletingProductId(product.id);

    try {
      const res = await fetch(`/api/seller/products/${product.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setStoreProducts(prev => prev.filter(p => p.id !== product.id));
      } else {
        alert(data.message || 'Failed to delete product.');
      }
    } catch (err) {
      alert('Network error while deleting product.');
    } finally {
      setDeletingProductId(null);
    }
  };

  // Handle Copy Store Public URL
  const handleCopyStoreUrl = (slug: string) => {
    const fullUrl = `${window.location.origin}/store/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSlug(true);
    setTimeout(() => setCopiedSlug(false), 2500);
  };

  // Handle Visit Storefront
  const handleVisitStorefront = (slug: string) => {
    if (setSelectedStoreSlug) {
      setSelectedStoreSlug(slug);
    }
    setActiveTab('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle Create Product Listing
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      setErrorMsg('Product Title is required.');
      return;
    }
    if (!productForm.price || Number(productForm.price) <= 0) {
      setErrorMsg('A valid Price (PKR) is required.');
      return;
    }
    if (productForm.images.length === 0) {
      setErrorMsg('Please upload or provide at least one photo for this product listing.');
      return;
    }

    setCreatingProduct(true);
    setErrorMsg(null);

    try {
      const payload = {
        name: productForm.name.trim(),
        category: productForm.category,
        subCategory: productForm.subCategory,
        brand: productForm.brand.trim() || 'Generic',
        price: Number(productForm.price),
        marketPrice: productForm.marketPrice ? Number(productForm.marketPrice) : Number(productForm.price) * 1.15,
        stock: Number(productForm.stock) || 1,
        condition: productForm.condition,
        warranty: productForm.warranty,
        sku: productForm.sku.trim() || `SKU-${Date.now().toString().slice(-6)}`,
        processor: productForm.processor,
        ram: productForm.ram,
        storage: productForm.storage,
        displaySize: productForm.displaySize,
        color: productForm.color,
        batteryHealth: productForm.batteryHealth,
        ports: productForm.ports,
        weight: productForm.weight,
        includes: productForm.includes,
        description: productForm.description,
        images: productForm.images,
        isFeatured: productForm.isFeatured,
        isDealOfTheDay: productForm.isDealOfTheDay,
        sellerStoreId: myStore?.id || existingApp?.id || 'admin-store',
        sellerStoreName: myStore?.storeName || formData.storeName || 'Zentor Store'
      };

      const res = await fetch('/api/seller/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success || data.id || data.product) {
        setProductSuccess(`Product "${productForm.name}" successfully published to Zentor marketplace!`);
        if (data.product) {
          setStoreProducts(prev => [data.product, ...prev]);
        } else {
          fetchStoreData();
        }
        // Reset product form
        setProductForm({
          name: '',
          category: 'Electronics',
          subCategory: 'Laptops & Computers',
          brand: '',
          price: '',
          marketPrice: '',
          stock: '5',
          condition: 'Fresh Imported',
          warranty: '1 Month Checking Warranty',
          sku: '',
          processor: '',
          ram: '',
          storage: '',
          displaySize: '',
          color: '',
          batteryHealth: '',
          ports: '',
          weight: '',
          includes: ['Original Charger / Power Adapter', 'Checking Warranty Card', 'Protective Packaging'],
          description: '',
          images: [],
          isFeatured: false,
          isDealOfTheDay: false
        });
        setTimeout(() => setProductSuccess(null), 5000);
      } else {
        setErrorMsg(data.error || data.message || 'Failed to create product listing.');
      }
    } catch (err) {
      setErrorMsg('Network error while publishing product.');
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'logo' | 'banner') => {
    const isLogo = type === 'logo';
    if (isLogo) setUploadingLogo(true);
    else setUploadingBanner(true);

    try {
      const uploadData = new FormData();
      uploadData.append('image', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormData(prev => ({
          ...prev,
          [isLogo ? 'logoUrl' : 'bannerUrl']: data.url
        }));
      } else {
        // Fallback to mock object URL for client preview
        const mockUrl = URL.createObjectURL(file);
        setFormData(prev => ({
          ...prev,
          [isLogo ? 'logoUrl' : 'bannerUrl']: mockUrl
        }));
      }
    } catch {
      const mockUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        [isLogo ? 'logoUrl' : 'bannerUrl']: mockUrl
      }));
    } finally {
      if (isLogo) setUploadingLogo(false);
      else setUploadingBanner(false);
    }
  };

  const handleDepartmentToggle = (deptName: string) => {
    setFormData(prev => {
      const exists = prev.departments.includes(deptName);
      if (exists) {
        if (prev.departments.length === 1) return prev;
        return { ...prev, departments: prev.departments.filter(d => d !== deptName) };
      } else {
        return { ...prev, departments: [...prev.departments, deptName] };
      }
    });
  };

  const validateStep = (step: number): boolean => {
    setErrorMsg(null);

    if (step === 1) {
      if (!user && authMode === 'new') {
        if (!accountName.trim()) {
          setErrorMsg('Please enter your full name.');
          return false;
        }
        if (!accountEmail.trim() || !accountEmail.includes('@')) {
          setErrorMsg('Please enter a valid business email address.');
          return false;
        }
        if (!accountPassword || accountPassword.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          return false;
        }
        if (!accountPhone.trim()) {
          setErrorMsg('Please enter your active mobile / WhatsApp number.');
          return false;
        }
      }
      return true;
    }

    if (step === 2) {
      if (!formData.storeName.trim()) {
        setErrorMsg('Please provide your official Store Name.');
        return false;
      }
      if (!formData.description.trim()) {
        setErrorMsg('Please enter a brief description or bio for your store.');
        return false;
      }
      if (formData.departments.length === 0) {
        setErrorMsg('Please choose at least one product department you intend to sell in.');
        return false;
      }
      return true;
    }

    if (step === 3) {
      if (!formData.phone.trim()) {
        setErrorMsg('Please provide a business contact phone number.');
        return false;
      }
      if (!formData.whatsapp.trim()) {
        setErrorMsg('Please provide an active WhatsApp number for order alerts.');
        return false;
      }
      if (!formData.address.trim()) {
        setErrorMsg('Please enter your dispatch / warehouse address for courier pickup.');
        return false;
      }
      return true;
    }

    if (step === 4) {
      if (!formData.acceptedTerms) {
        setErrorMsg('You must agree to the Zentor Seller Agreement & Marketplace Standards to complete registration.');
        return false;
      }
      return true;
    }

    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(4, prev + 1));
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setErrorMsg(null);
    setCurrentStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!validateStep(4)) return;

    setLoading(true);

    try {
      // If user is not logged in and chose new account, register first
      if (!user && authMode === 'new') {
        const regRes = await register(accountName, accountEmail, accountPassword, accountPhone);
        if (!regRes.success) {
          setErrorMsg(regRes.message || 'Account creation failed. Please try a different email.');
          setLoading(false);
          return;
        }
        if (regRes.requiresVerification) {
          setSuccessMsg('Account created! Please verify your email via the OTP verification prompt to complete seller onboarding.');
          setLoading(false);
          return;
        }
      }

      const submissionData = {
        ...formData,
        email: formData.email || accountEmail || user?.email || '',
        phone: formData.phone || accountPhone || user?.phone || '',
        whatsapp: formData.whatsapp || accountPhone || user?.phone || ''
      };

      const result = await applyForSeller(submissionData);
      if (result.success) {
        setSuccessMsg('🎉 Application submitted successfully! Your store is now under review by our onboarding team (12-24 business hours). Navigating to your status portal...');
        setTimeout(() => {
          setActiveTab('seller-dashboard');
        }, 2200);
      } else {
        setErrorMsg(result.message || 'Registration failed. Please check your submission.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during seller registration.');
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      q: 'How much does it cost to register and sell on Zentor?',
      a: 'Registering on Zentor Marketplace has 0 upfront fee. Listing products is completely free. We charge a minimal transparent commission (5%) only when a successful sale is completed and delivered.'
    },
    {
      q: 'How and when do I get paid for my sales?',
      a: 'Payouts are processed weekly directly to your designated Pakistani Bank Account (Meezan, HBL, UBL, etc.), EasyPaisa, or JazzCash upon courier delivery confirmation.'
    },
    {
      q: 'Who handles shipping and logistics across Pakistan?',
      a: 'Zentor connects you with nationwide courier partners (TCS, Leopard, Call Courier, Trax) supporting Cash on Delivery (COD) in 150+ Pakistani cities with integrated order tracking.'
    },
    {
      q: 'Can I sell in multiple categories simultaneously?',
      a: 'Yes! Zentor is a universal shopping marketplace supporting all legal consumer categories including Electronics, Fashion, Beauty, Home & Living, Health, Sports, Automotive, and Grocery.'
    }
  ];

  const isApprovedSeller = user?.role === 'admin' || user?.role === 'seller' || user?.sellerStatus === 'approved' || existingApp?.status === 'approved' || !!myStore || user?.email === 'zentor.admin@gmail.com' || user?.email === 'zzstorebyzul@gmail.com' || user?.email === 'zulqarnain.ztoz@gmail.com';
  const isPendingSeller = !isApprovedSeller && (user?.sellerStatus === 'pending' || existingApp?.status === 'pending');
  const isOfficialStore = myStore?.isOfficialStore || myStore?.id === 'admin-store' || myStore?.slug === 'zentor-official-store' || user?.role === 'admin' || user?.email === 'zentor.admin@gmail.com' || user?.email === 'zzstorebyzul@gmail.com' || user?.email === 'zulqarnain.ztoz@gmail.com';
  const currentStoreName = myStore?.storeName || formData.storeName || (isOfficialStore ? 'Zentor Official Store' : 'Merchant Store');
  const currentStoreSlug = myStore?.slug || (isOfficialStore ? 'zentor-official-store' : 'my-store');
  const currentStoreLogo = myStore?.logoUrl || myStore?.storeLogo || formData.logoUrl;
  const currentStoreBanner = myStore?.bannerUrl || myStore?.storeBanner || formData.bannerUrl;

  // Filtered store catalog products
  const filteredStoreProducts = storeProducts.filter(p => {
    const matchesSearch = !catalogSearchQuery || p.name.toLowerCase().includes(catalogSearchQuery.toLowerCase()) || (p.brand && p.brand.toLowerCase().includes(catalogSearchQuery.toLowerCase()));
    const matchesCategory = catalogCategoryFilter === 'all' || p.category.toLowerCase() === catalogCategoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  if (isApprovedSeller) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in font-sans">
        
        {/* Quick Edit Price & Stock Modal */}
        {quickEditProduct && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Edit2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Quick Edit Product</h3>
                    <p className="text-[11px] text-slate-500 truncate max-w-[200px]">{quickEditProduct.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickEditProduct(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveQuickEdit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">Selling Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={quickPrice}
                    onChange={(e) => setQuickPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-black text-amber-600 dark:text-amber-400"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Inventory Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={quickStock}
                    onChange={(e) => setQuickStock(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setQuickEditProduct(null)}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingQuickEdit}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {savingQuickEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>Update Product</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 1. TOP STORE HEADER CARD WITH COVER & BRANDING */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Banner Cover */}
          <div className="h-32 sm:h-44 w-full bg-linear-to-r from-slate-950 via-slate-900 to-amber-950 relative overflow-hidden">
            {currentStoreBanner && (
              <img src={currentStoreBanner} alt="" className="w-full h-full object-cover opacity-60" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
            
            {/* Top Store Badge & Actions */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              {isOfficialStore && (
                <span className="px-3 py-1 bg-amber-500 text-slate-950 font-black text-[10px] uppercase rounded-full shadow-lg flex items-center gap-1.5 tracking-wider">
                  <Star className="w-3 h-3 fill-slate-950 text-slate-950" />
                  <span>Official Flagship Store</span>
                </span>
              )}
              {user?.role === 'admin' && (
                <span className="px-3 py-1 bg-purple-600 text-white font-black text-[10px] uppercase rounded-full shadow-lg flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Admin Master Access</span>
                </span>
              )}
            </div>
          </div>

          {/* Profile Row */}
          <div className="p-6 sm:p-8 pt-0 relative space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-16">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900 text-amber-500 flex items-center justify-center font-black text-3xl sm:text-4xl border-4 border-white dark:border-slate-900 shadow-2xl shrink-0 overflow-hidden relative group">
                  {currentStoreLogo ? (
                    <img src={currentStoreLogo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    currentStoreName.charAt(0).toUpperCase() || 'Z'
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveManageTab('settings')}
                    className="absolute inset-0 bg-slate-950/70 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[10px] font-bold gap-1 cursor-pointer"
                    title="Change Logo"
                  >
                    <Upload className="w-4 h-4 text-amber-500" />
                    <span>Edit Logo</span>
                  </button>
                </div>

                <div className="space-y-1 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                      {currentStoreName}
                    </h1>
                    <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black text-[10px] uppercase rounded-full border border-emerald-500/20 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Live & Verified</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">
                    {formData.tagline || (isOfficialStore ? 'Zentor Official Marketplace Partner & Direct Fulfillment Hub' : 'Certified Retailer on Zentor Marketplace')}
                  </p>
                </div>
              </div>

              {/* Public Storefront Link Bar & Multi-Store Actions */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-800/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1.5 px-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <Globe className="w-3.5 h-3.5 text-amber-500" />
                  <span className="truncate max-w-[160px] sm:max-w-[220px]">/store/{currentStoreSlug}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyStoreUrl(currentStoreSlug)}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-black text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                  title="Copy Store URL"
                >
                  {copiedSlug ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedSlug ? 'Copied!' : 'Copy Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVisitStorefront(currentStoreSlug)}
                  className="px-3.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-[11px] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>View Live</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewStoreForm(prev => ({
                      ...prev,
                      storeName: '',
                      tagline: '',
                      description: '',
                      city: 'Karachi'
                    }));
                    setOpenStoreModalOpen(true);
                  }}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ Open New Store / Branch</span>
                </button>
              </div>
            </div>

            {/* Store Switcher Bar with Branch Management */}
            <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 overflow-x-auto text-xs">
              <span className="text-slate-400 font-bold uppercase text-[10px] shrink-0 flex items-center gap-1">
                <Store className="w-3 h-3 text-amber-500" />
                <span>My Stores ({myStores.length || 1}):</span>
              </span>
              
              {myStores.map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setMyStore(st);
                    setFormData(prev => ({
                      ...prev,
                      storeName: st.storeName || prev.storeName,
                      tagline: st.tagline || prev.tagline,
                      description: st.description || prev.description,
                      logoUrl: st.logoUrl || prev.logoUrl,
                      bannerUrl: st.bannerUrl || prev.bannerUrl
                    }));
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    myStore?.id === st.id
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/50'
                  }`}
                >
                  <Building2 className="w-3 h-3" />
                  <span>{st.storeName}</span>
                  {st.isOfficialStore && <Star className="w-2.5 h-2.5 fill-current" />}
                  {myStore?.id === st.id && <span className="text-[9px] bg-slate-950/20 px-1 rounded-sm">Active</span>}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOpenStoreModalOpen(true)}
                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-dashed border-amber-500/40 rounded-xl font-bold text-[11px] shrink-0 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Open Another Store Branch</span>
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 overflow-x-auto">
              <button
                onClick={() => setActiveManageTab('overview')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                  activeManageTab === 'overview'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Store Overview</span>
              </button>

              <button
                onClick={() => setActiveManageTab('catalog')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                  activeManageTab === 'catalog'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Store Catalog & Products ({storeProducts.length})</span>
              </button>

              <button
                onClick={() => setActiveManageTab('settings')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                  activeManageTab === 'settings'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Store Settings & Branding</span>
              </button>

              <button
                onClick={() => setActiveManageTab('new-product')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                  activeManageTab === 'new-product'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Add Product to Store</span>
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeManageTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-amber-500" />
                  <span>Total Catalog Items</span>
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">
                  {storeProducts.length} Products
                </span>
                <button
                  type="button"
                  onClick={() => setActiveManageTab('catalog')}
                  className="text-[11px] text-amber-500 font-bold hover:underline inline-block pt-1 cursor-pointer"
                >
                  Manage store catalog →
                </button>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Commission Rate</span>
                </span>
                <span className="text-2xl font-black text-emerald-500 block">
                  {isOfficialStore ? '0% Flagship' : '5% Standard'}
                </span>
                <p className="text-[11px] text-slate-500">0 upfront fees on sales</p>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>Store Trust Rating</span>
                </span>
                <span className="text-2xl font-black text-amber-500 block">
                  4.9 / 5.0 ⭐
                </span>
                <p className="text-[11px] text-slate-500">Verified Marketplace Partner</p>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                  <span>Disbursement</span>
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">
                  Weekly
                </span>
                <p className="text-[11px] text-slate-500">Direct to Pakistani Bank</p>
              </div>
            </div>

            {/* Profile Summary & Policy Details */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-amber-500" />
                    <span>Store Profile & Operations Hub</span>
                  </h3>
                  <p className="text-xs text-slate-500">Current configuration and customer support policies for this store.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveManageTab('settings')}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Edit Settings</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Store Name:</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">{currentStoreName}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Dispatch Hub City:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formData.city || 'Lahore, Pakistan'}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Phone / WhatsApp:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">{formData.phone || formData.whatsapp || 'On file'}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Bank Account:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formData.bankName || 'Meezan Bank'}</span>
                </div>
              </div>

              {/* Policies summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Return & Checking Warranty Guarantee</span>
                  </span>
                  <p className="text-slate-500 leading-relaxed">{formData.returnPolicy}</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-blue-500" />
                    <span>Shipping & Dispatch Schedule</span>
                  </span>
                  <p className="text-slate-500 leading-relaxed">{formData.shippingPolicy}</p>
                </div>
              </div>

              {/* Quick Actions Footer */}
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveManageTab('new-product')}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>List New Product</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveManageTab('catalog')}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  <span>Manage Catalog ({storeProducts.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewStoreForm(prev => ({
                      ...prev,
                      storeName: '',
                      tagline: '',
                      description: '',
                      city: 'Karachi'
                    }));
                    setOpenStoreModalOpen(true);
                  }}
                  className="px-6 py-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-black text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Open Another Store Branch</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVisitStorefront(currentStoreSlug)}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Public Storefront</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('seller-dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-2 ml-auto"
                >
                  <Store className="w-4 h-4" />
                  <span>Full Seller Dashboard</span>
                </button>
              </div>
            </div>

            {/* Multi-Store Network Hub */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-amber-500" />
                    <span>My Multi-Store Network & Brand Branches</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage multiple merchant storefronts, product lines, and city branches under your verified account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewStoreForm(prev => ({
                      ...prev,
                      storeName: '',
                      tagline: '',
                      description: '',
                      city: 'Karachi'
                    }));
                    setOpenStoreModalOpen(true);
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Open New Storefront Branch</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {myStores.map(st => {
                  const isActive = myStore?.id === st.id;
                  const logo = st.logoUrl || st.storeLogo || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=300&q=80';
                  return (
                    <div
                      key={st.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                        isActive
                          ? 'border-amber-500 bg-amber-500/5 dark:bg-amber-500/10 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <img src={logo} alt="" className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-black text-slate-900 dark:text-white truncate text-sm">
                              {st.storeName}
                            </h4>
                            {st.isOfficialStore && <Star className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />}
                          </div>
                          <p className="text-slate-500 truncate text-[11px] mt-0.5">
                            {st.tagline || 'Zentor Verified Merchant Branch'}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                            📍 {st.city || 'Pakistan'} • /store/{st.slug}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                        {isActive ? (
                          <span className="flex-1 py-2 text-center bg-amber-500 text-slate-950 font-black rounded-xl text-[11px]">
                            ✓ Active Store
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setMyStore(st);
                              setFormData(prev => ({
                                ...prev,
                                storeName: st.storeName || prev.storeName,
                                tagline: st.tagline || prev.tagline,
                                description: st.description || prev.description,
                                logoUrl: st.logoUrl || prev.logoUrl,
                                bannerUrl: st.bannerUrl || prev.bannerUrl
                              }));
                            }}
                            className="flex-1 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-amber-500 hover:text-slate-950 font-bold rounded-xl text-[11px] transition-colors cursor-pointer"
                          >
                            Switch to this Store
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleVisitStorefront(st.slug || currentStoreSlug)}
                          className="p-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          title="Open Storefront Webpage"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STORE CATALOG & PRODUCT MANAGEMENT */}
        {activeManageTab === 'catalog' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider">Inventory & Product Controls</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Store Product Catalog</span>
                  <span className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full">
                    {storeProducts.length} Items Listed
                  </span>
                </h3>
                <p className="text-xs text-slate-500">Manage pricing, inventory levels, homepage featured status, and listing details.</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchStoreData}
                  className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 rounded-xl transition-all cursor-pointer"
                  title="Refresh products"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingStoreData ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveManageTab('new-product')}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products by title, brand..."
                  value={catalogSearchQuery}
                  onChange={(e) => setCatalogSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={catalogCategoryFilter}
                onChange={(e) => setCatalogCategoryFilter(e.target.value)}
                className="w-full sm:w-auto bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Categories ({storeProducts.length})</option>
                {displayCategories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Products List / Grid */}
            {filteredStoreProducts.length > 0 ? (
              <div className="space-y-3">
                {filteredStoreProducts.map(product => {
                  const productCover = product.images?.[0] || (product as any).image || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80';
                  const isLowStock = product.stock > 0 && product.stock <= 2;
                  const isOutOfStock = product.stock <= 0;

                  return (
                    <div
                      key={product.id}
                      className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-amber-500/40"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-16 h-16 rounded-xl bg-slate-900 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 relative">
                          <img
                            src={productCover}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as any).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80';
                            }}
                          />
                          {product.isFeatured && (
                            <span className="absolute top-1 left-1 bg-amber-500 text-slate-950 font-black text-[8px] px-1 py-0.5 rounded shadow-xs">
                              ★
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                              {product.category}
                            </span>
                            {product.brand && (
                              <span className="text-[10px] font-bold text-amber-500">
                                {product.brand}
                              </span>
                            )}
                            {product.condition && (
                              <span className="text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
                                {product.condition}
                              </span>
                            )}
                            {product.isWholesaleAvailable && (
                              <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                <Tag className="w-2.5 h-2.5" />
                                <span>Wholesale Rs.{Number(product.wholesalePrice).toLocaleString()} (Min {product.wholesaleMinQty || 5})</span>
                              </span>
                            )}
                          </div>

                          <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                            {product.name}
                          </h4>

                          {/* Quick Specs preview */}
                          {(product.processor || product.ram || product.storage) && (
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-mono">
                              {product.processor && <span>⚡ {product.processor}</span>}
                              {product.ram && <span>• 💾 {product.ram}</span>}
                              {product.storage && <span>• 💽 {product.storage}</span>}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-black text-amber-600 dark:text-amber-400">
                              Rs. {Number(product.price).toLocaleString()}
                            </span>
                            {product.marketPrice && Number(product.marketPrice) > Number(product.price) && (
                              <span className="text-slate-400 line-through text-[11px]">
                                Rs. {Number(product.marketPrice).toLocaleString()}
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              isOutOfStock
                                ? 'bg-red-500/10 text-red-500'
                                : isLowStock
                                  ? 'bg-amber-500/10 text-amber-500'
                                  : 'bg-emerald-500/10 text-emerald-500'
                            }`}>
                              {isOutOfStock ? 'Out of Stock' : `${product.stock} in Stock`}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Controls for this product */}
                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleFeaturedProduct(product)}
                          disabled={togglingFeaturedId === product.id}
                          className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer ${
                            product.isFeatured
                              ? 'bg-amber-500 text-slate-950 font-black'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-amber-500/20'
                          }`}
                          title="Toggle Featured on Homepage"
                        >
                          <Star className={`w-3 h-3 ${product.isFeatured ? 'fill-slate-950' : ''}`} />
                          <span>{product.isFeatured ? 'Featured' : 'Feature'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenFullEditProduct(product)}
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                          title="Full Edit (Title, Specs, RAM, Storage, Images, Wholesale)"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Full Edit & Specs</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setQuickEditProduct(product);
                            setQuickPrice(product.price.toString());
                            setQuickStock(product.stock.toString());
                          }}
                          className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                          title="Quick edit price and stock"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Price/Stock</span>
                        </button>

                        {onSelectProduct && (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                            title="Preview product page"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          disabled={deletingProductId === product.id}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 rounded-xl transition-all cursor-pointer"
                          title="Delete product"
                        >
                          {deletingProductId === product.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
                  <Package className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-slate-900 dark:text-white">No products found</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {catalogSearchQuery ? 'Try adjusting your search query or filter.' : 'Start adding products to your store catalog with multi-photo upload.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveManageTab('new-product')}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>List Your First Product</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STORE SETTINGS & POLICIES */}
        {activeManageTab === 'settings' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Store Settings & Branding</h3>
                <p className="text-xs text-slate-500">Update your store profile, logos, banners, policies, and bank payout credentials.</p>
              </div>
              {settingsSuccess && (
                <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{settingsSuccess}</span>
                </span>
              )}
            </div>

            <form onSubmit={handleSaveStoreSettings} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Store Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Store Tagline</label>
                  <input
                    type="text"
                    value={formData.tagline || ''}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="e.g. Pakistan's Premier Electronics & Gadgets Hub"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Store Description</label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide details about your store, product authenticity, and merchant history..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 resize-none"
                />
              </div>

              {/* Logo & Banner URL / Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="font-bold block">Store Logo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.logoUrl || ''}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                    />
                    <label className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold px-3 py-2.5 rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingLogo ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'logo');
                        }}
                      />
                    </label>
                  </div>
                  {formData.logoUrl && (
                    <img src={formData.logoUrl} alt="Logo preview" className="w-12 h-12 rounded-xl object-cover border" />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="font-bold block">Store Banner URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.bannerUrl || ''}
                      onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                    />
                    <label className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold px-3 py-2.5 rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingBanner ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'banner');
                        }}
                      />
                    </label>
                  </div>
                  {formData.bannerUrl && (
                    <img src={formData.bannerUrl} alt="Banner preview" className="w-full h-12 rounded-xl object-cover border" />
                  )}
                </div>
              </div>

              {/* Contact & City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={formData.whatsapp || ''}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">City Hub</label>
                  <input
                    type="text"
                    value={formData.city || 'Lahore'}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Policies */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Return & Warranty Policy</label>
                  <textarea
                    rows={2}
                    value={formData.returnPolicy || ''}
                    onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 resize-none"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Shipping & Dispatch Policy</label>
                  <textarea
                    rows={2}
                    value={formData.shippingPolicy || ''}
                    onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 resize-none"
                  />
                </div>
              </div>

              {/* Bank Payout Credentials */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span>Bank & Payout Details</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold block mb-1 text-[11px]">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bankName || 'Meezan Bank'}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[11px]">Account Title</label>
                    <input
                      type="text"
                      value={formData.bankTitle || ''}
                      onChange={(e) => setFormData({ ...formData, bankTitle: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[11px]">IBAN / Account Number</label>
                    <input
                      type="text"
                      value={formData.bankAccountNumber || ''}
                      onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Settings...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Store Settings</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: PRODUCT LISTING & PHOTO UPLOAD */}
        {activeManageTab === 'new-product' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black text-amber-500 uppercase">Product Catalog Management</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Add New Product to Store Catalog</h3>
                <p className="text-xs text-slate-500">Upload multiple photos, set pricing, hardware specs, and publish directly to Zentor marketplace.</p>
              </div>
              {productSuccess && (
                <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{productSuccess}</span>
                </span>
              )}
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="font-bold block mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apple iPhone 15 Pro Max 256GB"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Department / Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      const catObj = displayCategories.find(c => c.name.toLowerCase() === newCat.toLowerCase());
                      const defaultSub = catObj?.subcategories?.[0] || '';
                      setProductForm({ ...productForm, category: newCat, subCategory: defaultSub });
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                  >
                    {displayCategories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Subcategory</label>
                  {(() => {
                    const catObj = displayCategories.find(c => c.name.toLowerCase() === productForm.category.toLowerCase());
                    const subList = catObj?.subcategories || [];
                    return subList.length > 0 ? (
                      <select
                        value={productForm.subCategory}
                        onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                      >
                        <option value="">-- Select Subcategory --</option>
                        {subList.map((sub, sIdx) => (
                          <option key={sIdx} value={sub}>{sub}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        placeholder="e.g. Laptops & Computers"
                        value={productForm.subCategory}
                        onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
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
                    placeholder="e.g. Apple, Dell, HP"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 145000"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-black text-amber-600 dark:text-amber-400"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Cut / Market Price (PKR)</label>
                  <input
                    type="number"
                    placeholder="e.g. 165000"
                    value={productForm.marketPrice}
                    onChange={(e) => setProductForm({ ...productForm, marketPrice: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Hardware Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold block mb-1">Condition</label>
                  <select
                    value={productForm.condition}
                    onChange={(e) => setProductForm({ ...productForm, condition: e.target.value })}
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
                    value={productForm.warranty}
                    onChange={(e) => setProductForm({ ...productForm, warranty: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Processor / Chipset</label>
                  <input
                    type="text"
                    placeholder="e.g. Core i7 12th Gen"
                    value={productForm.processor}
                    onChange={(e) => setProductForm({ ...productForm, processor: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">RAM & Storage</label>
                  <input
                    type="text"
                    placeholder="e.g. 16GB / 512GB SSD"
                    value={productForm.ram}
                    onChange={(e) => setProductForm({ ...productForm, ram: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* PRODUCT PHOTOS & GALLERY UPLOAD SECTION */}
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
                    {productForm.images.length} Photo(s) Attached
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
                    const inputEl = document.getElementById('seller-product-file-upload-input');
                    if (inputEl) inputEl.click();
                  }}
                >
                  <input
                    id="seller-product-file-upload-input"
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
                      <span className="font-bold text-xs">Uploading and encoding product photos...</span>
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

                {/* Paste URL */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Or paste photo URL (e.g. https://images.unsplash.com/...)"
                    value={productImageInputUrl}
                    onChange={(e) => setProductImageInputUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddProductImageUrl();
                      }
                    }}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddProductImageUrl}
                    className="bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add URL</span>
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Quick High-Res Catalog Presets:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'MacBook Pro M3', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80' },
                      { label: 'Dell XPS 15', url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80' },
                      { label: 'iPhone 15 Pro', url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80' },
                      { label: 'Gaming Beast', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80' }
                    ].map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          setProductForm(prev => ({
                            ...prev,
                            images: [...prev.images, preset.url]
                          }));
                          setProductSuccess(`Added ${preset.label} photo!`);
                          setTimeout(() => setProductSuccess(null), 3000);
                        }}
                        className="bg-white dark:bg-slate-900 hover:bg-amber-500/10 hover:border-amber-500/40 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Thumbnails Gallery */}
                {productForm.images.length > 0 ? (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center justify-between">
                      <span>Current Photos Gallery ({productForm.images.length})</span>
                      <span>★ First photo is Primary Cover</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {productForm.images.map((imgUrl, imgIdx) => (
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

                          {/* Actions */}
                          <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1">
                            {imgIdx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryProductImage(imgIdx)}
                                className="bg-amber-500 hover:bg-amber-400 text-slate-950 p-1.5 rounded-lg text-[10px] font-black flex items-center gap-1 cursor-pointer"
                                title="Make this the primary cover photo"
                              >
                                <Check className="w-3 h-3" />
                                <span>Set Cover</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveProductImage(imgIdx)}
                              className="bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-lg text-[10px] font-black cursor-pointer"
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
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Please upload or paste at least one photo for this product listing.</span>
                  </div>
                )}
              </div>

              {/* Description & Overview */}
              <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="font-black text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span>Product General Description & Buyer Details *</span>
                    </label>
                    <p className="text-[11px] text-slate-500">
                      This description is shown to customers on the product details page, quick view modal, and checkout.
                    </p>
                  </div>

                  {/* Auto format helper */}
                  <button
                    type="button"
                    onClick={() => {
                      const template = `The ${productForm.name || 'Device'} is tested, verified, and comes in ${productForm.condition || 'Fresh Imported'} condition.\n\nKey Highlights:\n• Fast and responsive performance with ${productForm.processor || 'high-speed processor'}\n• ${productForm.ram || 'High capacity RAM'} paired with ${productForm.storage || 'ultra-fast SSD'}\n• Crystal-clear ${productForm.displaySize || 'vibrant display'}\n• Backed by Zentor Store's genuine ${productForm.warranty || '1 Month Checking Warranty'}.`;
                      setProductForm({ ...productForm, description: template });
                    }}
                    className="text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-slate-950 px-2 py-1 rounded-lg border border-amber-500/20 transition-all cursor-pointer flex items-center gap-1 self-start sm:self-auto"
                  >
                    <Sparkles className="w-3 h-3" /> Auto-Format Spec Description
                  </button>
                </div>

                <textarea
                  rows={4}
                  placeholder="Detailed specifications, features, package contents, condition notes, and why customers should buy this item..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 resize-none text-xs leading-relaxed focus:ring-2 focus:ring-amber-500/30"
                />

                {/* What's In The Box */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <label className="font-bold text-[11px] text-slate-800 dark:text-slate-200 block">
                    What's In The Box (Package Contents)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Original Charger, Power Cord, Warranty Card (comma separated)"
                    value={Array.isArray(productForm.includes) ? productForm.includes.join(', ') : (productForm.includes || '')}
                    onChange={(e) => {
                      const val = e.target.value;
                      const arr = val.split(',').map(s => s.trim()).filter(Boolean);
                      setProductForm({ ...productForm, includes: arr });
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs"
                  />
                </div>
              </div>

              {/* Customer Buying View Live Preview Box */}
              {(productForm.name || productForm.description) && (
                <div className="p-4 bg-amber-500/5 dark:bg-amber-950/20 rounded-2xl border border-amber-500/20 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Customer Buying Experience Preview</span>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold text-amber-500 uppercase">{productForm.brand || 'Brand'} • {productForm.category}</div>
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">{productForm.name || 'Product Title'}</div>
                      </div>
                      <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                        PKR {Number(productForm.price || 0).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {productForm.description || 'Product description will appear here...'}
                    </div>
                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 pt-1">
                      <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded">
                        🛡️ {productForm.warranty || 'Checking Warranty'}
                      </span>
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-2 py-0.5 rounded">
                        🏷️ Condition: {productForm.condition}
                      </span>
                      {productForm.processor && (
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">
                          ⚡ {productForm.processor}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isDealOfTheDay}
                    onChange={(e) => setProductForm({ ...productForm, isDealOfTheDay: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Flash Sale Deal of the Day</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveManageTab('overview')}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {creatingProduct ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing Listing...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Publish Product to Marketplace</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: FULL RICH PRODUCT EDITOR FOR ALREADY LISTED PRODUCTS               */}
        {/* ========================================================================= */}
        {fullEditingProduct && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
              
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-900 dark:text-white truncate">
                        Edit Product Details & Specs
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-500 font-bold">
                        ID: {fullEditingProduct.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate max-w-md">
                      {fullEditingProduct.name}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFullEditingProduct(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Tabs for Editing */}
              <div className="flex items-center gap-1.5 px-5 sm:px-6 py-2.5 bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs">
                <button
                  type="button"
                  onClick={() => setEditActiveTab('basic')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    editActiveTab === 'basic'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>1. Title & Basics</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditActiveTab('pricing')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    editActiveTab === 'pricing'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>2. Pricing & Wholesale</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditActiveTab('specs')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    editActiveTab === 'specs'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>3. Hardware Specs</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditActiveTab('description')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    editActiveTab === 'description'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>4. Description & Box</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditActiveTab('media')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    editActiveTab === 'media'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>5. Photos ({editProductForm.images.length})</span>
                </button>
              </div>

              {/* Modal Body / Tab Contents */}
              <form onSubmit={handleSaveFullEditProduct} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
                {/* TAB 1: BASIC INFO */}
                {editActiveTab === 'basic' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <label className="font-bold block mb-1">Product Title / Heading *</label>
                      <input
                        type="text"
                        required
                        value={editProductForm.name}
                        onChange={(e) => setEditProductForm({ ...editProductForm, name: e.target.value })}
                        placeholder="e.g. Dell XPS 15 9520 Core i7 12th Gen 32GB RAM 1TB SSD"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-slate-900 dark:text-white text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Category *</label>
                        <select
                          value={editProductForm.category}
                          onChange={(e) => setEditProductForm({ ...editProductForm, category: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Subcategory / Line</label>
                        <input
                          type="text"
                          value={editProductForm.subCategory}
                          onChange={(e) => setEditProductForm({ ...editProductForm, subCategory: e.target.value })}
                          placeholder="e.g. Professional Workstations, Ultrabooks"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Brand *</label>
                        <input
                          type="text"
                          required
                          value={editProductForm.brand}
                          onChange={(e) => setEditProductForm({ ...editProductForm, brand: e.target.value })}
                          placeholder="e.g. Apple, Dell, Lenovo, HP"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Model / Generation</label>
                        <input
                          type="text"
                          value={editProductForm.model}
                          onChange={(e) => setEditProductForm({ ...editProductForm, model: e.target.value })}
                          placeholder="e.g. XPS 9520, ThinkPad X1 Carbon"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">SKU / Item Code</label>
                        <input
                          type="text"
                          value={editProductForm.sku}
                          onChange={(e) => setEditProductForm({ ...editProductForm, sku: e.target.value })}
                          placeholder="e.g. ZNT-DELL-9520"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Condition *</label>
                        <select
                          value={editProductForm.condition}
                          onChange={(e) => setEditProductForm({ ...editProductForm, condition: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        >
                          <option value="Brand New (Sealed Box)">Brand New (Sealed Box)</option>
                          <option value="Fresh Imported (Open Box 10/10)">Fresh Imported (Open Box 10/10)</option>
                          <option value="Like New (Flawless Condition)">Like New (Flawless Condition)</option>
                          <option value="Slightly Used (A+ Grade)">Slightly Used (A+ Grade)</option>
                          <option value="Refurbished (Certified Clean)">Refurbished (Certified Clean)</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Warranty Package *</label>
                        <select
                          value={editProductForm.warranty}
                          onChange={(e) => setEditProductForm({ ...editProductForm, warranty: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        >
                          <option value="1 Year Official Brand Warranty">1 Year Official Brand Warranty</option>
                          <option value="6 Months International Warranty">6 Months International Warranty</option>
                          <option value="1 Month Store Checking & Replacement">1 Month Store Checking & Replacement</option>
                          <option value="15 Days Money-Back Checking Warranty">15 Days Money-Back Checking Warranty</option>
                          <option value="7 Days Checking Warranty">7 Days Checking Warranty</option>
                        </select>
                      </div>
                    </div>

                    {/* Promotion badges */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <span className="font-black text-slate-900 dark:text-white block">Marketplace Badges & Promotion:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editProductForm.isFeatured}
                            onChange={(e) => setEditProductForm({ ...editProductForm, isFeatured: e.target.checked })}
                            className="w-4 h-4 rounded text-amber-500"
                          />
                          <span className="font-bold">⭐ Feature on Homepage</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editProductForm.isDealOfTheDay}
                            onChange={(e) => setEditProductForm({ ...editProductForm, isDealOfTheDay: e.target.checked })}
                            className="w-4 h-4 rounded text-amber-500"
                          />
                          <span className="font-bold">🔥 Deal of the Day / Flash Sale</span>
                        </label>
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Custom Highlight Ribbon / Badge</label>
                        <input
                          type="text"
                          value={editProductForm.badge}
                          onChange={(e) => setEditProductForm({ ...editProductForm, badge: e.target.value })}
                          placeholder="e.g. TOP SELLER, BEST VALUE, 10/10 MINT"
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold uppercase text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: PRICING & WHOLESALE */}
                {editActiveTab === 'pricing' && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Selling Price (PKR) *</label>
                        <input
                          type="number"
                          required
                          value={editProductForm.price}
                          onChange={(e) => setEditProductForm({ ...editProductForm, price: e.target.value })}
                          placeholder="e.g. 175000"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-black text-amber-600 dark:text-amber-400 text-sm"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Market / Original Cut Price (PKR)</label>
                        <input
                          type="number"
                          value={editProductForm.marketPrice}
                          onChange={(e) => setEditProductForm({ ...editProductForm, marketPrice: e.target.value })}
                          placeholder="e.g. 195000"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-500 font-bold"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Stock Quantity *</label>
                        <input
                          type="number"
                          required
                          value={editProductForm.stock}
                          onChange={(e) => setEditProductForm({ ...editProductForm, stock: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                      </div>
                    </div>

                    {/* Wholesale Section */}
                    <div className="p-4 bg-amber-500/5 dark:bg-amber-500/10 rounded-2xl border border-amber-500/20 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-black text-slate-900 dark:text-white flex items-center gap-2">
                            <Tag className="w-4 h-4 text-amber-500" />
                            <span>B2B / Wholesale Pricing for Bulk Buyers</span>
                          </span>
                          <p className="text-slate-500 text-[11px] mt-0.5">Offer discounted rates to corporate clients & bulk shopkeepers.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editProductForm.isWholesaleAvailable}
                            onChange={(e) => setEditProductForm({ ...editProductForm, isWholesaleAvailable: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-amber-500"></div>
                        </label>
                      </div>

                      {editProductForm.isWholesaleAvailable && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-amber-500/20">
                          <div>
                            <label className="font-bold block mb-1">Wholesale Unit Price (PKR) *</label>
                            <input
                              type="number"
                              value={editProductForm.wholesalePrice}
                              onChange={(e) => setEditProductForm({ ...editProductForm, wholesalePrice: e.target.value })}
                              placeholder="e.g. 160000"
                              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-amber-600 dark:text-amber-400"
                            />
                          </div>
                          <div>
                            <label className="font-bold block mb-1">Minimum Order Qty (Units) *</label>
                            <input
                              type="number"
                              value={editProductForm.wholesaleMinQty}
                              onChange={(e) => setEditProductForm({ ...editProductForm, wholesaleMinQty: e.target.value })}
                              placeholder="e.g. 5"
                              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: HARDWARE SPECS */}
                {editActiveTab === 'specs' && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-between gap-3 text-blue-400">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 shrink-0" />
                        <span>Specs automatically populate buyer comparison matrices & filter bars.</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAutoFormatSpecs}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg text-[10px] shrink-0 cursor-pointer"
                      >
                        Auto-Format to Description
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Processor / CPU</label>
                        <input
                          type="text"
                          value={editProductForm.processor}
                          onChange={(e) => setEditProductForm({ ...editProductForm, processor: e.target.value })}
                          placeholder="e.g. Intel Core i7-12700H (14-Cores, 4.7GHz Turbo)"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">RAM / Memory</label>
                        <input
                          type="text"
                          value={editProductForm.ram}
                          onChange={(e) => setEditProductForm({ ...editProductForm, ram: e.target.value })}
                          placeholder="e.g. 16GB DDR5 4800MHz"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                        <div className="flex gap-1.5 mt-1.5">
                          {['8GB DDR4', '16GB DDR4', '16GB DDR5', '32GB DDR5', '64GB DDR5'].map(chip => (
                            <button
                              type="button"
                              key={chip}
                              onClick={() => setEditProductForm({ ...editProductForm, ram: chip })}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Storage / SSD</label>
                        <input
                          type="text"
                          value={editProductForm.storage}
                          onChange={(e) => setEditProductForm({ ...editProductForm, storage: e.target.value })}
                          placeholder="e.g. 512GB NVMe PCIe Gen4 M.2 SSD"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                        <div className="flex gap-1.5 mt-1.5">
                          {['256GB NVMe', '512GB NVMe', '1TB NVMe Gen4', '2TB NVMe SSD'].map(chip => (
                            <button
                              type="button"
                              key={chip}
                              onClick={() => setEditProductForm({ ...editProductForm, storage: chip })}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Graphics Card / GPU</label>
                        <input
                          type="text"
                          value={editProductForm.graphics}
                          onChange={(e) => setEditProductForm({ ...editProductForm, graphics: e.target.value })}
                          placeholder="e.g. NVIDIA RTX 3060 6GB GDDR6 / Intel Iris Xe"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Display & Resolution</label>
                        <input
                          type="text"
                          value={editProductForm.displaySize}
                          onChange={(e) => setEditProductForm({ ...editProductForm, displaySize: e.target.value })}
                          placeholder="e.g. 15.6 inch OLED 3.5K 120Hz Touch"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Color / Finish</label>
                        <input
                          type="text"
                          value={editProductForm.color}
                          onChange={(e) => setEditProductForm({ ...editProductForm, color: e.target.value })}
                          placeholder="e.g. Space Gray, Silver, Midnight Blue"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Battery Health & Backup</label>
                        <input
                          type="text"
                          value={editProductForm.batteryHealth}
                          onChange={(e) => setEditProductForm({ ...editProductForm, batteryHealth: e.target.value })}
                          placeholder="e.g. 95% Health (5-7 Hours Backup)"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1">Ports & I/O</label>
                        <input
                          type="text"
                          value={editProductForm.ports}
                          onChange={(e) => setEditProductForm({ ...editProductForm, ports: e.target.value })}
                          placeholder="e.g. 2x Thunderbolt 4, 1x USB-C 3.2, SD Reader, 3.5mm Jack"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>

                      <div>
                        <label className="font-bold block mb-1">Weight</label>
                        <input
                          type="text"
                          value={editProductForm.weight}
                          onChange={(e) => setEditProductForm({ ...editProductForm, weight: e.target.value })}
                          placeholder="e.g. 1.8 kg (4.0 lbs)"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: DESCRIPTION & INCLUDES */}
                {editActiveTab === 'description' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold block">General Overview & Detailed Description</label>
                        <button
                          type="button"
                          onClick={handleAutoFormatSpecs}
                          className="text-amber-500 font-bold hover:underline text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Insert Auto Specs Template</span>
                        </button>
                      </div>
                      <textarea
                        rows={7}
                        value={editProductForm.description}
                        onChange={(e) => setEditProductForm({ ...editProductForm, description: e.target.value })}
                        placeholder="Comprehensive description of product features, condition, performance benchmark, and why the customer should buy..."
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-[11px] leading-relaxed"
                      />
                    </div>

                    {/* What's In The Box */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <span className="font-black text-slate-900 dark:text-white block">What's In The Box / Accessories Included:</span>
                      
                      <div className="flex flex-wrap gap-2">
                        {editProductForm.includes.map((item, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold rounded-xl flex items-center gap-1.5 text-[11px]"
                          >
                            <Check className="w-3 h-3 text-amber-500" />
                            <span>{item}</span>
                            <button
                              type="button"
                              onClick={() => setEditProductForm({
                                ...editProductForm,
                                includes: editProductForm.includes.filter((_, i) => i !== idx)
                              })}
                              className="text-slate-400 hover:text-red-500 ml-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editIncludeInput}
                          onChange={(e) => setEditIncludeInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && editIncludeInput.trim()) {
                              e.preventDefault();
                              setEditProductForm({
                                ...editProductForm,
                                includes: [...editProductForm.includes, editIncludeInput.trim()]
                              });
                              setEditIncludeInput('');
                            }
                          }}
                          placeholder="e.g. 130W USB-C Fast Charger, Velvet Sleeve, Warranty Card"
                          className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editIncludeInput.trim()) {
                              setEditProductForm({
                                ...editProductForm,
                                includes: [...editProductForm.includes, editIncludeInput.trim()]
                              });
                              setEditIncludeInput('');
                            }
                          }}
                          className="px-4 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl cursor-pointer"
                        >
                          Add Item
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 5: MEDIA & PHOTOS */}
                {editActiveTab === 'media' && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-black text-slate-900 dark:text-white">Product Photo Gallery ({editProductForm.images.length} images)</span>
                        <span className="text-[10px] text-slate-500">First image is automatically used as the main listing cover.</span>
                      </div>

                      {/* Photo Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {editProductForm.images.map((imgUrl, idx) => (
                          <div key={idx} className="relative group rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 aspect-square bg-slate-950">
                            <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                            {idx === 0 && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 bg-amber-500 text-slate-950 text-[9px] font-black uppercase rounded-md shadow-md">
                                Primary Cover
                              </span>
                            )}
                            <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                              {idx !== 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimaryEditImage(idx)}
                                  className="px-2 py-1 bg-amber-500 text-slate-950 rounded-lg text-[10px] font-bold w-full"
                                >
                                  Make Cover
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveEditImage(idx)}
                                className="px-2 py-1 bg-red-500 text-white rounded-lg text-[10px] font-bold w-full"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Upload and URL input */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                        <label className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 shrink-0">
                          {isUploadingEditImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          <span>Upload Local Photos</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => e.target.files && handleEditImageFilesUpload(e.target.files)}
                            className="hidden"
                          />
                        </label>

                        <div className="flex-1 flex gap-2">
                          <input
                            type="url"
                            value={editImageInputUrl}
                            onChange={(e) => setEditImageInputUrl(e.target.value)}
                            placeholder="Or paste direct image URL (https://...)"
                            className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={handleAddEditImageUrl}
                            className="px-4 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 font-bold rounded-xl cursor-pointer"
                          >
                            Add URL
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal Action Bar */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    Changes apply in real-time across the marketplace and your storefront.
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFullEditingProduct(null)}
                      className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingFullEdit}
                      className="px-7 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {savingFullEdit ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Save & Update Listing</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: MULTI-STORE CREATION / OPEN NEW STORE BRANCH                       */}
        {/* ========================================================================= */}
        {openStoreModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
              
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      Open New Store Branch / Brand
                    </h3>
                    <p className="text-xs text-slate-500">
                      Expand your marketplace operations with a separate branded store under your merchant account.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenStoreModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Form Body */}
              <form onSubmit={handleCreateNewStore} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
                <div>
                  <label className="font-bold block mb-1">Store / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={newStoreForm.storeName}
                    onChange={(e) => setNewStoreForm({ ...newStoreForm, storeName: e.target.value })}
                    placeholder="e.g. Apex Tech Karachi, Elite Gaming Lounge, Cyber Laptops"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-slate-900 dark:text-white text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1">Tagline / Slogan</label>
                    <input
                      type="text"
                      value={newStoreForm.tagline}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, tagline: e.target.value })}
                      placeholder="e.g. Pakistan's Premier Certified Hardware Partner"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">Hub City *</label>
                    <select
                      value={newStoreForm.city}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, city: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                    >
                      <option value="Karachi">Karachi</option>
                      <option value="Lahore">Lahore</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                      <option value="Peshawar">Peshawar</option>
                      <option value="Quetta">Quetta</option>
                      <option value="Sialkot">Sialkot</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1">Contact Phone</label>
                    <input
                      type="text"
                      value={newStoreForm.phone}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, phone: e.target.value })}
                      placeholder="e.g. +92 300 1234567"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">WhatsApp Support Number</label>
                    <input
                      type="text"
                      value={newStoreForm.whatsapp}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, whatsapp: e.target.value })}
                      placeholder="e.g. +92 300 1234567"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono"
                    />
                  </div>
                </div>

                {/* Preset Brand Logos */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="font-black text-slate-900 dark:text-white block">Choose Instant Store Logo / Avatar:</span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PRESET_STORE_LOGOS.map((lg, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setNewStoreForm({ ...newStoreForm, logoUrl: lg.url })}
                        className={`p-1.5 rounded-xl border-2 transition-all flex flex-col items-center gap-1 cursor-pointer ${
                          newStoreForm.logoUrl === lg.url
                            ? 'border-amber-500 bg-amber-500/10'
                            : 'border-slate-200 dark:border-slate-700 hover:border-amber-500/50'
                        }`}
                      >
                        <img src={lg.url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <span className="text-[9px] font-bold truncate max-w-full">{lg.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preset Store Banners */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="font-black text-slate-900 dark:text-white block">Choose Store Header Banner:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PRESET_STORE_BANNERS.map((bn, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setNewStoreForm({ ...newStoreForm, bannerUrl: bn.url })}
                        className={`p-1.5 rounded-xl border-2 transition-all flex flex-col gap-1 cursor-pointer ${
                          newStoreForm.bannerUrl === bn.url
                            ? 'border-amber-500 bg-amber-500/10'
                            : 'border-slate-200 dark:border-slate-700 hover:border-amber-500/50'
                        }`}
                      >
                        <img src={bn.url} alt="" className="w-full h-12 rounded-lg object-cover" />
                        <span className="text-[9px] font-bold truncate">{bn.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bank / Payout details for this branch */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <span className="font-black text-slate-900 dark:text-white block">Disbursement & Payout Account for this Store:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold block mb-1">Bank Name</label>
                      <select
                        value={newStoreForm.bankName}
                        onChange={(e) => setNewStoreForm({ ...newStoreForm, bankName: e.target.value })}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                      >
                        <option value="Meezan Bank">Meezan Bank</option>
                        <option value="Habib Bank Limited (HBL)">Habib Bank (HBL)</option>
                        <option value="United Bank Limited (UBL)">United Bank (UBL)</option>
                        <option value="Bank Alfalah">Bank Alfalah</option>
                        <option value="Standard Chartered">Standard Chartered</option>
                        <option value="EasyPaisa">EasyPaisa</option>
                        <option value="JazzCash">JazzCash</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold block mb-1">Account Title</label>
                      <input
                        type="text"
                        value={newStoreForm.bankTitle}
                        onChange={(e) => setNewStoreForm({ ...newStoreForm, bankTitle: e.target.value })}
                        placeholder="e.g. Muhammad Ali / Tech Enterprise"
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                      />
                    </div>

                    <div>
                      <label className="font-bold block mb-1">IBAN / Account Number</label>
                      <input
                        type="text"
                        value={newStoreForm.bankAccountNumber}
                        onChange={(e) => setNewStoreForm({ ...newStoreForm, bankAccountNumber: e.target.value })}
                        placeholder="e.g. PK00MEZN00012345678901"
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Action Bar */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setOpenStoreModalOpen(false)}
                    className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={openingStore}
                    className="px-7 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {openingStore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Storefront...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Launch Store Branch</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isPendingSeller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-fade-in font-sans">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-500/30 p-8 sm:p-12 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
            <Clock className="w-10 h-10 text-amber-500 animate-pulse" />
          </div>

          <div className="space-y-3 max-w-lg mx-auto">
            <span className="text-[10px] font-black uppercase tracking-wider px-3.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full border border-amber-500/20 inline-block">
              Application Under Review
            </span>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Your Application is Being Reviewed
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your registration application for <strong className="text-slate-900 dark:text-white font-bold">{existingApp?.storeName || 'Your Store'}</strong> has been safely recorded and is awaiting administrative approval.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-left max-w-xl mx-auto space-y-3">
            <div className="flex items-center justify-between text-xs font-bold border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-slate-500">Estimated Turnaround:</span>
              <span className="text-amber-500 font-bold">12 to 24 Business Hours</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Store Name</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.storeName || 'Registered Store'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Contact Email</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.email || user?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Phone / WhatsApp</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.phone || existingApp?.whatsapp || user?.phone || 'On file'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{existingApp?.city || 'Pakistan'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setActiveTab('seller-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>View Seller Portal Status</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Browse Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-12 animate-fade-in font-sans">
      
      {/* 1. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-950 via-slate-900 to-amber-950 border border-slate-800 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-16 -top-16 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 bottom-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
            <Store className="w-3.5 h-3.5" />
            <span>Zentor Multi-Vendor Partner Program</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Register Your Store on <span className="text-amber-500">Zentor Marketplace</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Expand your business nationwide. Sell across 14 legal consumer categories with zero listing fees, integrated Cash on Delivery (COD) across 150+ Pakistani cities, and guaranteed weekly payouts.
          </p>
        </div>

        {/* Metric Pillars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-8 border-t border-slate-800/80 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-amber-400 font-black text-lg sm:text-xl">0%</div>
            <div className="text-slate-300 font-bold mt-0.5">Listing & Setup Fee</div>
            <div className="text-[11px] text-slate-400">List unlimited products</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-emerald-400 font-black text-lg sm:text-xl">150+ Cities</div>
            <div className="text-slate-300 font-bold mt-0.5">Nationwide COD</div>
            <div className="text-[11px] text-slate-400">Integrated courier logistics</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-blue-400 font-black text-lg sm:text-xl">Weekly</div>
            <div className="text-slate-300 font-bold mt-0.5">Direct Payouts</div>
            <div className="text-[11px] text-slate-400">Bank, EasyPaisa, JazzCash</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
            <div className="text-purple-400 font-black text-lg sm:text-xl">24/7</div>
            <div className="text-slate-300 font-bold mt-0.5">Seller Portal</div>
            <div className="text-[11px] text-slate-400">Live order & inventory dashboard</div>
          </div>
        </div>
      </div>

      {/* 2. PROGRESS STEPPER */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
          
          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 1 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 1 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 1 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 1 ? <CheckCircle className="w-4 h-4" /> : '1'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Account & Owner</span>
            <span className="text-[10px] font-bold sm:hidden">Owner</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 2 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 2 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 2 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 2 ? <CheckCircle className="w-4 h-4" /> : '2'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Store & Categories</span>
            <span className="text-[10px] font-bold sm:hidden">Store</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 3 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 3 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : currentStep > 3 
                ? 'bg-emerald-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {currentStep > 3 ? <CheckCircle className="w-4 h-4" /> : '3'}
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Dispatch & Payouts</span>
            <span className="text-[10px] font-bold sm:hidden">Payouts</span>
          </div>

          <div className={`flex flex-col items-center gap-1.5 ${currentStep >= 4 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
              currentStep === 4 
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              4
            </div>
            <span className="text-[11px] font-bold hidden sm:inline">Review & Launch</span>
            <span className="text-[10px] font-bold sm:hidden">Launch</span>
          </div>

        </div>
      </div>

      {/* 3. MAIN REGISTRATION FORM */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-lg relative">
        
        {/* Existing Application Alerts */}
        {existingApp?.status === 'pending' && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-300 font-bold">
              <Clock className="w-5 h-5 shrink-0 text-amber-500 animate-pulse" />
              <span>You have a pending store application for "{existingApp.storeName}" currently under review.</span>
            </div>
            <button
              onClick={() => setActiveTab('seller-dashboard')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-xs transition-colors shrink-0"
            >
              View Review Status
            </button>
          </div>
        )}

        {existingApp?.status === 'rejected' && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-500/30 rounded-2xl flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2.5 text-red-700 dark:text-red-300 font-bold">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>Your previous application requires updates before approval:</span>
            </div>
            {existingApp.rejectionReason && (
              <p className="text-red-600 dark:text-red-400 pl-7 text-xs">
                "{existingApp.rejectionReason}"
              </p>
            )}
            <span className="text-[11px] text-slate-500 pl-7">
              Your previous details have been pre-filled below. Please revise the necessary fields and submit.
            </span>
          </div>
        )}

        {/* Error / Success Notifications */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-3">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleFinalSubmit} className="space-y-8 text-xs">
          
          {/* STEP 1: OWNER & ACCOUNT AUTH */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-500" />
                  <span>Step 1: Seller Account & Verification</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Enter your credentials to manage your store, receive order alerts, and access payout reports.
                </p>
              </div>

              {user ? (
                <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="font-black text-sm text-slate-900 dark:text-white">{user.name}</div>
                      <div className="text-slate-500 dark:text-slate-400">{user.email}</div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Logged In via Firebase Auth
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="text-xs font-bold text-amber-600 hover:text-amber-500 underline"
                  >
                    Switch Account
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 max-w-sm">
                    <button
                      type="button"
                      onClick={() => setAuthMode('new')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        authMode === 'new'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      New Seller Registration
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="flex-1 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
                    >
                      Already Have Account? Sign In
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Seller Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          placeholder="e.g. Muhammad Zulqarnain"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Business Email Address *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={accountEmail}
                          onChange={(e) => {
                            setAccountEmail(e.target.value);
                            setFormData(prev => ({ ...prev, email: e.target.value }));
                          }}
                          placeholder="seller@yourstore.pk"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Account Password (min. 6 characters) *
                      </label>
                      <div className="relative">
                        <input
                          type="password"
                          required
                          value={accountPassword}
                          onChange={(e) => setAccountPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        Mobile Phone / WhatsApp Number *
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          required
                          value={accountPhone}
                          onChange={(e) => {
                            setAccountPhone(e.target.value);
                            setFormData(prev => ({ ...prev, phone: e.target.value, whatsapp: e.target.value }));
                          }}
                          placeholder="0301 5973935"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 pl-9 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Store Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: STORE IDENTITY, BRANDING & CATEGORIES */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Store className="w-5 h-5 text-amber-500" />
                  <span>Step 2: Store Branding & Product Categories</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Define your unique store identity and select all categories in which you plan to list products.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Official Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    placeholder="e.g. Apex Tech & Trends, Lahore Mart"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  {formData.storeName && (
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      Store URL: <span className="text-amber-500 font-mono">zentor.pk/stores/{formData.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
                    </span>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Store Tagline / Catchphrase
                  </label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="e.g. 100% Genuine Tech, Direct Import & Fast Dispatch"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Store Story & Quality Commitment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell buyers about your products, quality inspection standards, warranties, and dispatch speed..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Logo & Banner Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Store Logo (Square 1:1)
                  </label>
                  <div className="flex items-center gap-3">
                    {formData.logoUrl ? (
                      <img
                        src={formData.logoUrl}
                        alt="Logo"
                        className="w-12 h-12 rounded-xl object-cover border border-amber-500"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold cursor-pointer transition-colors text-[11px]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                        />
                      </label>
                      <input
                        type="url"
                        value={formData.logoUrl}
                        onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                        placeholder="Or paste Logo URL"
                        className="w-full text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Store Cover Banner (Wide 16:9)
                  </label>
                  <div className="flex items-center gap-3">
                    {formData.bannerUrl ? (
                      <img
                        src={formData.bannerUrl}
                        alt="Banner"
                        className="w-20 h-12 rounded-xl object-cover border border-amber-500"
                      />
                    ) : (
                      <div className="w-20 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold cursor-pointer transition-colors text-[11px]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
                        />
                      </label>
                      <input
                        type="url"
                        value={formData.bannerUrl}
                        onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                        placeholder="Or paste Banner URL"
                        className="w-full text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Category Multi-Selector */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Select All Departments You Wish to Sell In * ({formData.departments.length} selected)
                  </label>
                  <span className="text-[11px] text-amber-500 font-bold">14 Departments Supported</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {displayCategories.map((cat) => {
                    const isSelected = formData.departments.includes(cat.name);
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => handleDepartmentToggle(cat.name)}
                        className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-300 font-black shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        {isSelected && <CheckCircle className="w-4 h-4 text-amber-500 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Dispatch & Payouts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DISPATCH WAREHOUSE & PAYOUT DETAILS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-500" />
                  <span>Step 3: Dispatch Warehouse & Bank Payout Details</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Specify where couriers will collect parcels and where your weekly sales revenue will be deposited.
                </p>
              </div>

              {/* Warehouse & Dispatch */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span>Courier Pickup Location & City</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Dispatch City *
                    </label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Lahore">Lahore</option>
                      <option value="Karachi">Karachi</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                      <option value="Peshawar">Peshawar</option>
                      <option value="Quetta">Quetta</option>
                      <option value="Sialkot">Sialkot</option>
                      <option value="Gujranwala">Gujranwala</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Other">Other City</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Business Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0301 5973935"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      WhatsApp Support Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      placeholder="+92 301 5973935"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Complete Physical Warehouse / Store Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Shop #45, Hafeez Center, Main Boulevard, Gulberg III, Lahore"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Earnings Payout & Bank Account */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span>Earnings Payout Accounts (Weekly Direct Transfer)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      placeholder="e.g. Meezan Bank, HBL, Bank Alfalah"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Account Title
                    </label>
                    <input
                      type="text"
                      value={formData.bankTitle}
                      onChange={(e) => setFormData({ ...formData, bankTitle: e.target.value })}
                      placeholder="e.g. Muhammad Zulqarnain"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Account Number / IBAN
                    </label>
                    <input
                      type="text"
                      value={formData.bankAccountNumber}
                      onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                      placeholder="PK00MEZN00000000000000"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      EasyPaisa Account Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.easyPaisaNumber}
                      onChange={(e) => setFormData({ ...formData, easyPaisaNumber: e.target.value })}
                      placeholder="0301 5973935"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      JazzCash Account Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.jazzCashNumber}
                      onChange={(e) => setFormData({ ...formData, jazzCashNumber: e.target.value })}
                      placeholder="0301 5973935"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Continue to Review & Policies</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW, POLICIES & LAUNCH */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-500" />
                  <span>Step 4: Store Policies & Marketplace Agreement</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Review your store policies, agree to Zentor seller guidelines, and launch your marketplace store.
                </p>
              </div>

              {/* Summary Overview Card */}
              <div className="p-4 sm:p-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Store logo" className="w-12 h-12 rounded-xl object-cover border border-amber-500" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-black text-sm text-slate-900 dark:text-white">{formData.storeName || 'Your Store Name'}</h4>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px]">{formData.city}, Pakistan • {formData.departments.length} Selected Categories</p>
                    </div>
                  </div>
                  <span className="bg-amber-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-[10px] uppercase">
                    Ready to Launch
                  </span>
                </div>
              </div>

              {/* Policies Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Return & Warranty Policy *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.returnPolicy}
                    onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Shipping & Dispatch SLA *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.shippingPolicy}
                    onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.acceptedTerms}
                  onChange={(e) => setFormData({ ...formData, acceptedTerms: e.target.checked })}
                  className="w-4 h-4 text-amber-500 rounded accent-amber-500 mt-0.5"
                />
                <div className="text-left leading-relaxed">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    I accept the Zentor Multi-Vendor Marketplace Terms & Seller Agreement *
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    I agree to list only genuine products as described, fulfill orders within 24-48 hours, honor checking warranties, and maintain high customer satisfaction standards.
                  </p>
                </div>
              </label>

              <div className="pt-4 flex justify-between items-center gap-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs px-5 py-3.5 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Registering & Launching Store...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Complete Registration & Open Store</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>

      {/* 4. SELLER ONBOARDING ADVANTAGES & FAQ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left: Seller Guarantees */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Why Top Brands & Retailers Sell on Zentor</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 font-bold shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Instant Verification & Product Publishing</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Upload products with custom specs, images, wholesale prices, and discounts in seconds.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 font-bold shrink-0">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Guaranteed Payouts with Zero Fraud Risk</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Automated invoice reconciliation and direct bank transfers keep your cash flow smooth.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 font-bold shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Dedicated Store Webpage & SEO</h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Every vendor receives an independent branded storefront (`/stores/your-store`) with custom logo and banner.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Seller FAQ Accordion */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="space-y-2 text-xs">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-3.5 text-left font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-amber-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3.5 pt-1 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
