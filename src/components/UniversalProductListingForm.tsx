import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Package,
  Layers,
  Sparkles,
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  MoveLeft,
  MoveRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  Save,
  HelpCircle,
  Tag,
  Truck,
  ShieldCheck,
  Search,
  Globe,
  Sliders,
  DollarSign,
  Boxes,
  Maximize2,
  RefreshCw,
  X,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { Product, ProductVariation, CustomAttribute, ProductPackageDimensions, ProductMedia } from '../types';
import { CATEGORY_CATALOG, getCategoryCatalogItem } from '../data/categoryCatalog';
import { RichTextEditorToolbar } from './RichTextEditorToolbar';
import { ProductPreviewModal } from './ProductPreviewModal';

interface UniversalProductListingFormProps {
  initialData?: Partial<Product> | null;
  onSave: (productData: any) => Promise<void> | void;
  onCancel?: () => void;
  isAdmin?: boolean;
  storeName?: string;
  isSaving?: boolean;
}

export const UniversalProductListingForm: React.FC<UniversalProductListingFormProps> = ({
  initialData,
  onSave,
  onCancel,
  isAdmin = false,
  storeName,
  isSaving = false
}) => {
  // 1. Basic Information
  const [name, setName] = useState(initialData?.name || '');
  const [category, setCategory] = useState(initialData?.category || 'Fashion & Clothing');
  const [subCategory, setSubCategory] = useState(initialData?.subCategory || '');
  const [brand, setBrand] = useState(initialData?.brand || '');
  const [model, setModel] = useState(initialData?.model || '');
  const [sku, setSku] = useState(initialData?.sku || '');

  // 2. Photos & Media
  const [images, setImages] = useState<string[]>(
    initialData?.images && initialData.images.length > 0
      ? initialData.images
      : []
  );
  const [urlInput, setUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState(initialData?.media?.videoUrl || '');
  const [image360Url, setImage360Url] = useState(initialData?.media?.image360Url || '');

  // 3. Pricing & Inventory
  const [price, setPrice] = useState<number | string>(initialData?.price ?? '');
  const [marketPrice, setMarketPrice] = useState<number | string>(initialData?.marketPrice ?? '');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>(
    initialData?.discountType || 'percentage'
  );
  const [discountValue, setDiscountValue] = useState<number | string>(
    initialData?.discountValue ?? ''
  );
  const [stock, setStock] = useState<number | string>(initialData?.stock ?? 1);
  const [lowStockThreshold, setLowStockThreshold] = useState<number | string>(
    initialData?.lowStockThreshold ?? 5
  );
  const [availability, setAvailability] = useState<string>(
    initialData?.availability || 'In Stock'
  );

  // 4. Condition
  const [condition, setCondition] = useState<string>(
    initialData?.condition || 'Brand New'
  );

  // 5. Dynamic Attributes
  const [attributes, setAttributes] = useState<Record<string, any>>(
    initialData?.attributes || {}
  );
  const [customAttributes, setCustomAttributes] = useState<CustomAttribute[]>(
    initialData?.customAttributes || []
  );
  const [newCustomName, setNewCustomName] = useState('');
  const [newCustomValue, setNewCustomValue] = useState('');

  // 6. Variations
  const [hasVariations, setHasVariations] = useState(
    !!(initialData?.variations && initialData.variations.length > 0)
  );
  const [variationOptionTypes, setVariationOptionTypes] = useState<string[]>(['Size', 'Color']);
  const [variationValues, setVariationValues] = useState<Record<string, string>>({
    Size: 'Small, Medium, Large',
    Color: 'Black, White'
  });
  const [variations, setVariations] = useState<ProductVariation[]>(
    initialData?.variations || []
  );

  // 7. Description
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription || ''
  );
  const [description, setDescription] = useState(
    initialData?.description || ''
  );
  const [showDescPreview, setShowDescPreview] = useState(false);

  // 8. Warranty & Returns
  const [warrantyType, setWarrantyType] = useState(
    initialData?.warrantyType || 'Seller Warranty'
  );
  const [warrantyPeriod, setWarrantyPeriod] = useState(
    initialData?.warrantyPeriod || initialData?.warranty || '7 Days Checking Warranty'
  );
  const [returnPolicy, setReturnPolicy] = useState(
    initialData?.returnPolicy || '7 Days'
  );
  const [returnConditions, setReturnConditions] = useState(
    initialData?.returnConditions || 'Item must be unused with original tags and packaging intact.'
  );

  // 9. Shipping
  const [shippingWeight, setShippingWeight] = useState(
    initialData?.shippingWeight || ''
  );
  const [pkgLength, setPkgLength] = useState<number | string>(
    initialData?.packageDimensions?.length ?? ''
  );
  const [pkgWidth, setPkgWidth] = useState<number | string>(
    initialData?.packageDimensions?.width ?? ''
  );
  const [pkgHeight, setPkgHeight] = useState<number | string>(
    initialData?.packageDimensions?.height ?? ''
  );
  const [shippingMethod, setShippingMethod] = useState<'Seller Delivery' | 'Marketplace Delivery' | 'Courier' | 'Pickup'>(
    initialData?.shippingMethod || 'Courier'
  );
  const [deliveryAvailability, setDeliveryAvailability] = useState(
    initialData?.deliveryAvailability || 'Nationwide'
  );
  const [freeShipping, setFreeShipping] = useState(
    !!initialData?.freeShipping
  );

  // 10. SEO & Marketplace
  const [searchKeywordsInput, setSearchKeywordsInput] = useState(
    (initialData?.searchKeywords || []).join(', ')
  );
  const [tagsInput, setTagsInput] = useState(
    (initialData?.tags || []).join(', ')
  );
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [isAutoSlug, setIsAutoSlug] = useState(!initialData?.slug);

  // 11. Seller Settings
  const [visibility, setVisibility] = useState<'Published' | 'Draft' | 'Hidden'>(
    initialData?.visibility || 'Published'
  );
  const [isFeatured, setIsFeatured] = useState(!!initialData?.isFeatured);
  const [allowReviews, setAllowReviews] = useState(
    initialData?.allowReviews !== false
  );
  const [allowQuestions, setAllowQuestions] = useState(
    initialData?.allowQuestions !== false
  );
  const [isWholesaleAvailable, setIsWholesaleAvailable] = useState(
    !!initialData?.isWholesaleAvailable
  );
  const [wholesaleMinQty, setWholesaleMinQty] = useState<number | string>(
    initialData?.wholesaleMinQty ?? 5
  );
  const [wholesalePrice, setWholesalePrice] = useState<number | string>(
    initialData?.wholesalePrice ?? ''
  );

  // 12. Modals & UI States
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch current category catalog data
  const currentCatDef = useMemo(() => {
    return getCategoryCatalogItem(category);
  }, [category]);

  // When category changes, reset subCategory if not in list
  useEffect(() => {
    if (currentCatDef.subcategories.length > 0) {
      if (!currentCatDef.subcategories.includes(subCategory)) {
        setSubCategory(currentCatDef.subcategories[0]);
      }
    } else {
      setSubCategory('');
    }

    // Also adjust condition if current condition is not allowed in new category
    if (!currentCatDef.allowedConditions.includes(condition)) {
      setCondition(currentCatDef.allowedConditions[0] || 'Brand New');
    }
  }, [category, currentCatDef]);

  // Auto-generate slug when name changes if auto-slug enabled
  useEffect(() => {
    if (isAutoSlug && name) {
      const generated = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(generated);
      if (!seoTitle) setSeoTitle(name);
    }
  }, [name, isAutoSlug]);

  // Calculate pricing & discount
  const numericPrice = Number(price) || 0;
  const numericMarketPrice = Number(marketPrice) || numericPrice;
  const calculatedSavings = useMemo(() => {
    if (discountType === 'percentage') {
      const pct = Number(discountValue) || 0;
      if (pct > 0 && numericPrice > 0) {
        const discAmt = (numericPrice * pct) / 100;
        return {
          finalPrice: Math.max(0, numericPrice - discAmt),
          discountAmount: discAmt,
          percentage: pct
        };
      }
    } else {
      const fix = Number(discountValue) || 0;
      if (fix > 0 && numericPrice > 0) {
        const pct = Math.round((fix / numericPrice) * 100);
        return {
          finalPrice: Math.max(0, numericPrice - fix),
          discountAmount: fix,
          percentage: pct
        };
      }
    }
    // If marketPrice is higher than price
    if (numericMarketPrice > numericPrice && numericPrice > 0) {
      const diff = numericMarketPrice - numericPrice;
      const pct = Math.round((diff / numericMarketPrice) * 100);
      return {
        finalPrice: numericPrice,
        discountAmount: diff,
        percentage: pct
      };
    }
    return {
      finalPrice: numericPrice,
      discountAmount: 0,
      percentage: 0
    };
  }, [numericPrice, numericMarketPrice, discountType, discountValue]);

  // Completion calculation
  const completionStats = useMemo(() => {
    let score = 0;
    const missing: string[] = [];

    if (name.trim()) score += 20;
    else missing.push('Product Title');

    if (category) score += 15;
    else missing.push('Category');

    if (subCategory) score += 10;
    else missing.push('Subcategory');

    if (numericPrice > 0) score += 15;
    else missing.push('Selling Price');

    if (Number(stock) >= 0) score += 10;
    else missing.push('Stock Quantity');

    if (condition) score += 10;
    else missing.push('Condition');

    if (images.length > 0) score += 20;
    else missing.push('At least 1 Product Photo');

    return { score, missing };
  }, [name, category, subCategory, numericPrice, stock, condition, images]);

  // Handle image uploads (File reader)
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newImgs: string[] = [];
    const maxFiles = Math.min(files.length, 12);

    Array.from(files).slice(0, maxFiles).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImages(prev => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Add image by URL
  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    const urls = urlInput
      .split(',')
      .map(u => u.trim())
      .filter(u => u.length > 5);
    setImages(prev => [...prev, ...urls]);
    setUrlInput('');
  };

  // Move image order
  const moveImage = (index: number, direction: 'left' | 'right') => {
    setImages(prev => {
      const arr = [...prev];
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= arr.length) return arr;
      const temp = arr[index];
      arr[index] = arr[targetIndex];
      arr[targetIndex] = temp;
      return arr;
    });
  };

  // Set as primary/cover image
  const setCoverImage = (index: number) => {
    setImages(prev => {
      const arr = [...prev];
      const [item] = arr.splice(index, 1);
      arr.unshift(item);
      return arr;
    });
  };

  // Delete image
  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Auto Generate SKU
  const generateSku = () => {
    const catCode = category.slice(0, 3).toUpperCase();
    const brandCode = (brand || 'ZTR').slice(0, 3).toUpperCase();
    const rand = Math.floor(1000 + Math.random() * 9000);
    setSku(`${catCode}-${brandCode}-${rand}`);
  };

  // Custom attribute handler
  const handleAddCustomAttribute = () => {
    if (!newCustomName.trim() || !newCustomValue.trim()) return;
    setCustomAttributes(prev => [
      ...prev,
      {
        id: 'cust-' + Date.now() + '-' + Math.floor(Math.random() * 100),
        name: newCustomName.trim(),
        value: newCustomValue.trim()
      }
    ]);
    setNewCustomName('');
    setNewCustomValue('');
  };

  const removeCustomAttribute = (id: string) => {
    setCustomAttributes(prev => prev.filter(a => a.id !== id));
  };

  // Variations generator
  const generateVariationsMatrix = () => {
    // Collect options from variationValues
    const keys = Object.keys(variationValues).filter(k => variationValues[k]?.trim());
    if (keys.length === 0) return;

    const parsedOptions: { key: string; values: string[] }[] = keys.map(k => ({
      key: k,
      values: variationValues[k]
        .split(',')
        .map(v => v.trim())
        .filter(Boolean)
    }));

    // Cartesian product
    const combinations: Record<string, string>[] = parsedOptions.reduce(
      (acc, curr) => {
        const next: Record<string, string>[] = [];
        acc.forEach(prevObj => {
          curr.values.forEach(val => {
            next.push({ ...prevObj, [curr.key]: val });
          });
        });
        return next;
      },
      [{}] as Record<string, string>[]
    );

    const newVars: ProductVariation[] = combinations.map((combo, idx) => {
      const varName = Object.entries(combo)
        .map(([k, v]) => `${v}`)
        .join(' / ');
      return {
        id: 'var-' + Date.now() + '-' + idx,
        name: varName,
        options: combo,
        price: numericPrice,
        stock: Math.max(1, Math.floor(Number(stock) / combinations.length) || 1),
        sku: `${sku || 'SKU'}-${varName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`
      };
    });

    setVariations(newVars);
  };

  // Build assembled Product payload
  const buildPayload = (forceVisibility?: 'Published' | 'Draft' | 'Hidden') => {
    const activeVisibility = forceVisibility || visibility;
    const finalSellingPrice = calculatedSavings.finalPrice || numericPrice;

    const payload: Partial<Product> = {
      name: name.trim(),
      category,
      subCategory,
      brand: brand.trim() || 'Generic',
      model: model.trim(),
      sku: sku.trim() || ('SKU-' + Date.now().toString().slice(-6)),
      condition,
      price: finalSellingPrice,
      marketPrice: numericMarketPrice > finalSellingPrice ? numericMarketPrice : finalSellingPrice,
      discountType,
      discountValue: Number(discountValue) || 0,
      stock: Math.max(0, Number(stock) || 0),
      lowStockThreshold: Number(lowStockThreshold) || 5,
      availability: availability as any,
      images: images.length > 0 ? images : [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
      ],
      media: {
        videoUrl: videoUrl.trim() || undefined,
        image360Url: image360Url.trim() || undefined
      },
      attributes,
      customAttributes,
      variations: hasVariations ? variations : [],
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      warrantyType: warrantyType as any,
      warrantyPeriod,
      warranty: warrantyPeriod,
      returnPolicy: returnPolicy as any,
      returnConditions: returnConditions.trim(),
      shippingWeight: shippingWeight.trim(),
      packageDimensions: {
        length: Number(pkgLength) || 0,
        width: Number(pkgWidth) || 0,
        height: Number(pkgHeight) || 0,
        unit: 'cm'
      },
      shippingMethod,
      deliveryAvailability,
      freeShipping,
      searchKeywords: searchKeywordsInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      tags: tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      seoTitle: seoTitle.trim() || name.trim(),
      seoDescription: seoDescription.trim() || shortDescription.trim(),
      slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      visibility: activeVisibility,
      isFeatured,
      allowReviews,
      allowQuestions,
      isWholesaleAvailable,
      wholesaleMinQty: Number(wholesaleMinQty) || 5,
      wholesalePrice: Number(wholesalePrice) || finalSellingPrice
    };

    return payload;
  };

  // Form submit & validation
  const handleSubmit = async (targetVisibility: 'Published' | 'Draft' = 'Published') => {
    const errors: Record<string, string> = {};

    if (!name.trim()) errors.name = 'Product title is required';
    if (!category) errors.category = 'Category is required';
    if (!subCategory) errors.subCategory = 'Subcategory is required';
    if (numericPrice <= 0) errors.price = 'Valid selling price (PKR) is required';
    if (Number(stock) < 0 || stock === '') errors.stock = 'Stock quantity is required';
    if (!condition) errors.condition = 'Product condition is required';
    if (images.length === 0 && targetVisibility === 'Published') {
      errors.images = 'At least 1 product image is required for publishing';
    }

    if (Object.keys(errors).length > 0 && targetVisibility === 'Published') {
      setValidationErrors(errors);
      // Scroll to top or error section
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors({});
    const payload = buildPayload(targetVisibility);
    await onSave(payload);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-32">
      
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Boxes className="w-3.5 h-3.5" /> Universal Catalog Engine
              </span>
              {storeName && (
                <span className="text-xs text-slate-500 font-bold">
                  Listing under: <strong className="text-slate-800 dark:text-slate-200">{storeName}</strong>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
              {initialData ? 'Edit Marketplace Listing' : 'Add New Product'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Create an optimized, dynamic listing for any department. Attributes, conditions, and variations automatically adapt to your product category.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSubmit('Draft')}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-black rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              className="px-4 py-2 text-xs font-black rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('Published')}
              disabled={isSaving}
              className="px-5 py-2 text-xs font-black rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>{isSaving ? 'Saving...' : 'Publish Product'}</span>
            </button>
          </div>
        </div>

        {/* Live Progress Bar & Checklist */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span>Listing Completeness:</span>
              <span className={`font-black ${completionStats.score === 100 ? 'text-emerald-500' : 'text-amber-500'}`}>
                {completionStats.score}%
              </span>
            </span>
            {completionStats.missing.length > 0 ? (
              <span className="text-slate-400 font-normal text-[11px] truncate max-w-md">
                Missing: {completionStats.missing.slice(0, 3).join(', ')}{completionStats.missing.length > 3 ? ` +${completionStats.missing.length - 3} more` : ''}
              </span>
            ) : (
              <span className="text-emerald-500 text-[11px] font-black flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Live Marketplace
              </span>
            )}
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                completionStats.score === 100 ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${completionStats.score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Validation Errors Notice */}
      {Object.keys(validationErrors).length > 0 && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="block font-black">Please complete all required fields before publishing:</strong>
            <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
              {Object.values(validationErrors).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: BASIC PRODUCT INFORMATION */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            1
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Basic Product Information
            </h2>
            <p className="text-xs text-slate-500">
              Core identity, department classification, and product catalog keys
            </p>
          </div>
        </div>

        {/* Product Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
              Product Title <span className="text-red-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono">{name.length}/150</span>
          </div>
          <input
            type="text"
            value={name}
            maxLength={150}
            onChange={(e) => {
              setName(e.target.value);
              if (validationErrors.name) {
                setValidationErrors(prev => ({ ...prev, name: '' }));
              }
            }}
            placeholder="e.g. Dell XPS 15 9530 Core i9 32GB RAM or Premium Pure Cotton Crewneck T-Shirt"
            className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none transition-colors ${
              validationErrors.name
                ? 'border-red-500 ring-1 ring-red-500'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          <p className="text-[11px] text-slate-400">
            Include key attributes like brand, model, material, or capacity in the title for better search discovery.
          </p>
        </div>

        {/* Category & Subcategory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Category / Department */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
              Category / Department <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                {CATEGORY_CATALOG.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <p className="text-[11px] text-slate-400 italic">
              {currentCatDef.description}
            </p>
          </div>

          {/* Subcategory */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
              Subcategory <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                {currentCatDef.subcategories.map((sub, idx) => (
                  <option key={idx} value={sub}>
                    {sub}
                  </option>
                ))}
                <option value="General">Other / General Subcategory</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <p className="text-[11px] text-slate-400">
              Dynamically filtered based on {category}.
            </p>
          </div>
        </div>

        {/* Brand, Model, SKU */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Brand */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Brand / Manufacturer
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Apple, Nike, L'Oreal, Generic"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Model / Product Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Model / Product Number
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. A2941, Series 9, NK-700"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* SKU */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                SKU / Seller ID
              </label>
              <button
                type="button"
                onClick={generateSku}
                className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" /> Auto-Gen
              </button>
            </div>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. FAS-NIK-4821"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-mono font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: PRODUCT PHOTOS & MEDIA */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
              2
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                Product Photos & Media
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-400 font-bold">
                  {images.length} Photos Attached
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                High-resolution imagery increases sales conversion by over 40%
              </p>
            </div>
          </div>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
            isDragging
              ? 'border-amber-500 bg-amber-500/10 scale-[1.01]'
              : 'border-slate-200 dark:border-slate-700 hover:border-amber-400 bg-slate-50/50 dark:bg-slate-800/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shadow-inner">
            <UploadCloud className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              Click to upload photos or drag & drop files here
            </p>
            <p className="text-xs text-slate-400">
              Recommended: <strong>1200 × 1200 px (1:1 Square)</strong> or minimum 800 × 800 px. Max 5MB each (JPG, PNG, WEBP).
            </p>
          </div>
        </div>

        {/* Paste URL Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder="Or paste direct image URL (e.g. https://... or comma-separated)"
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer shrink-0"
          >
            Add URL
          </button>
        </div>

        {/* Uploaded Gallery Grid */}
        {images.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 flex items-center justify-between">
              <span>Attached Images ({images.length})</span>
              <span className="text-[11px] text-amber-600 dark:text-amber-400">
                First photo is the Cover Image. Use arrows to reorder.
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-square rounded-2xl overflow-hidden border-2 bg-slate-100 dark:bg-slate-800 group shadow-sm flex flex-col items-center justify-center ${
                    idx === 0
                      ? 'border-amber-500 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <img src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-contain p-1" />

                  {/* Badges */}
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
                      Cover Image
                    </span>
                  )}

                  {/* Overlay Controls on Hover */}
                  <div className="absolute inset-0 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        title="View Fullsize"
                        onClick={() => setLightboxImage(img)}
                        className="p-1 bg-white/20 hover:bg-white/40 text-white rounded-md cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Image"
                        onClick={() => removeImage(idx)}
                        className="p-1 bg-red-600/80 hover:bg-red-600 text-white rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-1">
                      {idx > 0 && (
                        <button
                          type="button"
                          title="Move Left"
                          onClick={() => moveImage(idx, 'left')}
                          className="p-1 bg-white/20 hover:bg-white/40 text-white rounded-md cursor-pointer"
                        >
                          <MoveLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => setCoverImage(idx)}
                          className="px-2 py-1 bg-amber-500 text-slate-950 text-[10px] font-black rounded-md cursor-pointer"
                        >
                          Set Cover
                        </button>
                      )}
                      {idx < images.length - 1 && (
                        <button
                          type="button"
                          title="Move Right"
                          onClick={() => moveImage(idx, 'right')}
                          className="p-1 bg-white/20 hover:bg-white/40 text-white rounded-md cursor-pointer"
                        >
                          <MoveRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Video & 360 Spin Links */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Product Video URL (Optional)
            </label>
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="e.g. https://www.youtube.com/watch?v=... or MP4 link"
              className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              360° Interactive View URL (Optional)
            </label>
            <input
              type="text"
              value={image360Url}
              onChange={(e) => setImage360Url(e.target.value)}
              placeholder="e.g. Interactive 3D/360 spin viewer link"
              className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: PRICING & INVENTORY */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            3
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Pricing & Inventory
            </h2>
            <p className="text-xs text-slate-500">
              Set standard consumer pricing, discounts, stock levels, and alert thresholds
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {/* Selling Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
              Selling Price (PKR) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rs.
              </span>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (validationErrors.price) {
                    setValidationErrors(prev => ({ ...prev, price: '' }));
                  }
                }}
                placeholder="2500"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs sm:text-sm font-black focus:ring-2 focus:ring-amber-500 focus:outline-none ${
                  validationErrors.price
                    ? 'border-red-500 ring-1 ring-red-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
          </div>

          {/* Original Market Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Original / Market Price (PKR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rs.
              </span>
              <input
                type="number"
                min="0"
                value={marketPrice}
                onChange={(e) => setMarketPrice(e.target.value)}
                placeholder="3000"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Stock Quantity */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
              Stock Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => {
                setStock(e.target.value);
                if (validationErrors.stock) {
                  setValidationErrors(prev => ({ ...prev, stock: '' }));
                }
              }}
              placeholder="10"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-black focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Low Stock Threshold */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Low Stock Alert Limit
            </label>
            <input
              type="number"
              min="1"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              placeholder="5"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Discount Builder & Availability */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Discount Settings */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-amber-500" /> Apply Markdown / Promotion
              </span>
              <div className="flex items-center gap-2 text-xs">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="discountType"
                    checked={discountType === 'percentage'}
                    onChange={() => setDiscountType('percentage')}
                    className="text-amber-500 focus:ring-amber-500"
                  />
                  <span>Percentage (%)</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="discountType"
                    checked={discountType === 'fixed'}
                    onChange={() => setDiscountType('fixed')}
                    className="text-amber-500 focus:ring-amber-500"
                  />
                  <span>Fixed (PKR)</span>
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === 'percentage' ? 'e.g. 15% discount' : 'e.g. 500 PKR discount'}
                className="flex-1 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              {calculatedSavings.discountAmount > 0 && (
                <div className="px-3 py-1.5 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-black shrink-0">
                  Save Rs. {calculatedSavings.discountAmount.toLocaleString()} ({calculatedSavings.percentage}%)
                </div>
              )}
            </div>
          </div>

          {/* Availability Status */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Availability Status
            </label>
            <div className="flex flex-wrap gap-2">
              {['In Stock', 'Low Stock', 'Out of Stock', 'Pre-Order', 'Coming Soon'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAvailability(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    availability === st
                      ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 4: PRODUCT CONDITION (DYNAMICALLY FILTERED) */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            4
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Product Condition
            </h2>
            <p className="text-xs text-slate-500">
              Conditions are filtered to only show options applicable to <strong>{category}</strong>
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
            Select Physical Condition <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2.5">
            {currentCatDef.allowedConditions.map((cond) => (
              <button
                key={cond}
                type="button"
                onClick={() => setCondition(cond)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                  condition === cond
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md ring-2 ring-amber-500/20'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                }`}
              >
                {cond}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Buyers inspect condition ratings closely. Selecting an accurate condition prevents return disputes.
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 5: UNIVERSAL DYNAMIC ATTRIBUTES (CATEGORY-INDEPENDENT) */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
              5
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                Dynamic Product Attributes
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black">
                  {category}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Tailored specifications for this department. No hardcoded laptop fields!
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Attributes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentCatDef.attributes.map((attr) => {
            const val = attributes[attr.key] ?? '';
            return (
              <div key={attr.key} className="space-y-1.5">
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  {attr.label} {attr.required && <span className="text-red-500">*</span>}
                </label>

                {attr.type === 'select' && attr.options ? (
                  <div className="relative">
                    <select
                      value={val}
                      onChange={(e) =>
                        setAttributes(prev => ({ ...prev, [attr.key]: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
                    >
                      <option value="">{attr.placeholder || `Select ${attr.label}`}</option>
                      {attr.options.map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                ) : attr.type === 'number' ? (
                  <input
                    type="number"
                    value={val}
                    placeholder={attr.placeholder || `Enter ${attr.label}`}
                    onChange={(e) =>
                      setAttributes(prev => ({ ...prev, [attr.key]: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={val}
                    placeholder={attr.placeholder || `Enter ${attr.label}`}
                    onChange={(e) =>
                      setAttributes(prev => ({ ...prev, [attr.key]: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                )}

                {attr.helperText && (
                  <p className="text-[11px] text-slate-400">{attr.helperText}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Custom Attributes Section (Add Custom Attribute Option) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-500" />
              <span>Add Custom Attribute</span>
            </label>
            <span className="text-[11px] text-slate-400">
              Need a unique spec not listed above? Define it here.
            </span>
          </div>

          {/* Input row for custom attribute */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <input
              type="text"
              value={newCustomName}
              onChange={(e) => setNewCustomName(e.target.value)}
              placeholder="Attribute Name (e.g. Waterproof Rating, Thread Count, Edition)"
              className="flex-1 w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
            />
            <input
              type="text"
              value={newCustomValue}
              onChange={(e) => setNewCustomValue(e.target.value)}
              placeholder="Attribute Value (e.g. IP68, 600 TC, Limited Collector)"
              className="flex-1 w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
            />
            <button
              type="button"
              onClick={handleAddCustomAttribute}
              className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add Attribute
            </button>
          </div>

          {/* List of custom attributes */}
          {customAttributes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
              {customAttributes.map((attr) => (
                <div
                  key={attr.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-500 dark:text-slate-400 block text-[10px] uppercase">
                      {attr.name}
                    </span>
                    <span className="font-black text-slate-900 dark:text-white">
                      {attr.value}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomAttribute(attr.id)}
                    className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 6: VARIATIONS (SIZE, COLOR, ETC.) */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
              6
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                Product Variations & Options
                {variations.length > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-400 font-bold">
                    {variations.length} Variants Active
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500">
                For items with different sizes, colors, capacities, or styles
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={hasVariations}
              onChange={(e) => setHasVariations(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
          </label>
        </div>

        {hasVariations && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center justify-between">
                <span>Suggested Variations for {category}:</span>
                <span className="text-[11px] text-slate-400">Enter comma-separated options</span>
              </div>

              {/* Variation options inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {currentCatDef.suggestedVariations.map((vType) => (
                  <div key={vType} className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      {vType} Options:
                    </label>
                    <input
                      type="text"
                      value={variationValues[vType] || ''}
                      onChange={(e) =>
                        setVariationValues(prev => ({ ...prev, [vType]: e.target.value }))
                      }
                      placeholder={vType === 'Size' ? 'e.g. S, M, L, XL' : vType === 'Color' ? 'e.g. Black, White, Red' : 'e.g. 128GB, 256GB'}
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={generateVariationsMatrix}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-sm cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Generate Variations Matrix
                </button>
              </div>
            </div>

            {/* Variations Table */}
            {variations.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-black text-slate-700 dark:text-slate-300">
                  Configured Variations ({variations.length})
                </div>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-black text-[10px]">
                      <tr>
                        <th className="p-3">Variation</th>
                        <th className="p-3">Price (PKR)</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3">Variant SKU</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {variations.map((v, index) => (
                        <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-bold text-slate-900 dark:text-white">
                            {v.name}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={v.price ?? numericPrice}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setVariations(prev =>
                                  prev.map((item, i) =>
                                    i === index ? { ...item, price: val } : item
                                  )
                                );
                              }}
                              className="w-28 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black focus:ring-1 focus:ring-amber-500"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={v.stock ?? 1}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setVariations(prev =>
                                  prev.map((item, i) =>
                                    i === index ? { ...item, stock: val } : item
                                  )
                                );
                              }}
                              className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black focus:ring-1 focus:ring-amber-500"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="text"
                              value={v.sku || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setVariations(prev =>
                                  prev.map((item, i) =>
                                    i === index ? { ...item, sku: val } : item
                                  )
                                );
                              }}
                              className="w-32 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono focus:ring-1 focus:ring-amber-500"
                            />
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setVariations(prev => prev.filter((_, i) => i !== index))
                              }
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION 7: DESCRIPTION & CONTENT */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            7
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Product Description
            </h2>
            <p className="text-xs text-slate-500">
              Short snippet for product cards and detailed rich description with specs
            </p>
          </div>
        </div>

        {/* Short Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Short Description (Card Summary)
            </label>
            <span className="text-[11px] text-slate-400 font-mono">
              {shortDescription.length}/250
            </span>
          </div>
          <input
            type="text"
            value={shortDescription}
            maxLength={250}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="A quick 1-2 sentence hook highlighting key value, materials, and benefits"
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        {/* Detailed Description with Rich Toolbar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Detailed Product Description
            </label>
            <button
              type="button"
              onClick={() => setShowDescPreview(!showDescPreview)}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showDescPreview ? 'Switch to Editor' : 'Live Preview'}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-inner">
            <RichTextEditorToolbar
              value={description}
              onChange={setDescription}
              targetCategory={category}
            />
            {showDescPreview ? (
              <div className="p-4 bg-white dark:bg-slate-900 min-h-[160px] text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {description || <span className="text-slate-400 italic">No description entered yet.</span>}
              </div>
            ) : (
              <textarea
                rows={7}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`Describe the product thoroughly...\n- What makes this product unique\n- Material composition & grade\n- How to use or maintain\n- What's included in the box`}
                className="w-full p-4 bg-white dark:bg-slate-900 text-xs sm:text-sm font-sans focus:outline-none leading-relaxed"
              />
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 8: WARRANTY & RETURNS */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            8
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Warranty & Returns Policy
            </h2>
            <p className="text-xs text-slate-500">
              Clear return and warranty guarantees instill buyer trust
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Warranty Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Warranty Type
            </label>
            <div className="relative">
              <select
                value={warrantyType}
                onChange={(e) => setWarrantyType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="Seller Warranty">Seller Checking Warranty</option>
                <option value="Brand Warranty">Official Brand Warranty</option>
                <option value="International Warranty">International Warranty</option>
                <option value="No Warranty">No Warranty</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Warranty Period */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Warranty Period
            </label>
            <input
              type="text"
              value={warrantyPeriod}
              onChange={(e) => setWarrantyPeriod(e.target.value)}
              placeholder="e.g. 7 Days Checking or 1 Year"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Return Policy */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Return Window
            </label>
            <div className="relative">
              <select
                value={returnPolicy}
                onChange={(e) => setReturnPolicy(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="7 Days">7 Days Return Window</option>
                <option value="14 Days">14 Days Return Window</option>
                <option value="30 Days">30 Days Return Window</option>
                <option value="No Returns">No Returns Allowed</option>
                <option value="Custom">Custom Return Policy</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Return Conditions */}
        <div className="space-y-1.5">
          <label className="text-xs font-black text-slate-800 dark:text-slate-200">
            Return Terms & Conditions
          </label>
          <input
            type="text"
            value={returnConditions}
            onChange={(e) => setReturnConditions(e.target.value)}
            placeholder="e.g. Item must be in original sealed condition. Damaged packaging or missing accessories not accepted."
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 9: SHIPPING INFORMATION */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            9
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Shipping & Package Dimensions
            </h2>
            <p className="text-xs text-slate-500">
              Courier rates and volumetric weight calculations rely on accurate parcel specs
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Shipping Weight */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Shipping Weight
            </label>
            <input
              type="text"
              value={shippingWeight}
              onChange={(e) => setShippingWeight(e.target.value)}
              placeholder="e.g. 0.5 kg, 2.5 kg"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Length */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Length (cm)
            </label>
            <input
              type="number"
              min="0"
              value={pkgLength}
              onChange={(e) => setPkgLength(e.target.value)}
              placeholder="e.g. 30"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Width */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Width (cm)
            </label>
            <input
              type="number"
              min="0"
              value={pkgWidth}
              onChange={(e) => setPkgWidth(e.target.value)}
              placeholder="e.g. 20"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Height */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Height (cm)
            </label>
            <input
              type="number"
              min="0"
              value={pkgHeight}
              onChange={(e) => setPkgHeight(e.target.value)}
              placeholder="e.g. 10"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Shipping Method & Delivery Availability */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Shipping Method
            </label>
            <div className="relative">
              <select
                value={shippingMethod}
                onChange={(e) => setShippingMethod(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="Courier">Third-Party Courier (TCS / Trax / Leopards)</option>
                <option value="Seller Delivery">Seller Own Delivery Fleet</option>
                <option value="Marketplace Delivery">Zentor Express Fulfillment</option>
                <option value="Pickup">Customer Self-Pickup</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Delivery Coverage
            </label>
            <input
              type="text"
              value={deliveryAvailability}
              onChange={(e) => setDeliveryAvailability(e.target.value)}
              placeholder="e.g. Nationwide Pakistan or Major Cities"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Free Shipping Toggle */}
          <div className="pt-4 sm:pt-6 flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={freeShipping}
                onChange={(e) => setFreeShipping(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
            <span className="text-xs font-black text-slate-800 dark:text-slate-200">
              Offer Free Shipping (Boosts conversions)
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 10: SEO & MARKETPLACE URL */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            10
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              SEO & Marketplace Metadata
            </h2>
            <p className="text-xs text-slate-500">
              Optimize Google and marketplace internal search indexing
            </p>
          </div>
        </div>

        {/* URL Slug */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Product URL Slug
            </label>
            <button
              type="button"
              onClick={() => {
                setIsAutoSlug(true);
                const generated = name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)/g, '');
                setSlug(generated);
              }}
              className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              Reset to Auto
            </button>
          </div>
          <div className="flex items-center rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden text-xs">
            <span className="px-3 text-slate-400 font-mono select-none">
              https://zentor.pk/product/
            </span>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setIsAutoSlug(false);
                setSlug(e.target.value);
              }}
              placeholder="custom-product-url-slug"
              className="flex-1 py-2.5 pr-4 bg-transparent font-mono font-medium focus:outline-none"
            />
          </div>
        </div>

        {/* SEO Title & Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                SEO Meta Title
              </label>
              <span className="text-[11px] text-slate-400">{seoTitle.length}/70</span>
            </div>
            <input
              type="text"
              maxLength={70}
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="e.g. Buy Authentic [Product] Online in Pakistan"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                SEO Meta Description
              </label>
              <span className="text-[11px] text-slate-400">{seoDescription.length}/160</span>
            </div>
            <input
              type="text"
              maxLength={160}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Concise summary shown under Google search results..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Keywords & Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Search Keywords (Comma-separated)
            </label>
            <input
              type="text"
              value={searchKeywordsInput}
              onChange={(e) => setSearchKeywordsInput(e.target.value)}
              placeholder="e.g. laptop, gaming, dell, portable, core i7"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Marketplace Tags / Badges
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. Best Seller, Top Rated, Summer Sale, New"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 11: SELLER SETTINGS & VISIBILITY */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
            11
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Seller Publishing Settings
            </h2>
            <p className="text-xs text-slate-500">
              Visibility state, marketplace promotions, and community permissions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Visibility */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-800 dark:text-slate-200">
              Product Visibility
            </label>
            <div className="relative">
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black appearance-none focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="Published">Published (Live Online)</option>
                <option value="Draft">Draft (In Progress)</option>
                <option value="Hidden">Hidden (Unlisted)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Featured Toggle */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Featured on Homepage
            </span>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
            />
          </div>

          {/* Allow Reviews Toggle */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Allow Buyer Reviews
            </span>
            <input
              type="checkbox"
              checked={allowReviews}
              onChange={(e) => setAllowReviews(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
            />
          </div>

          {/* Allow Questions Toggle */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Allow Q&A Inquiries
            </span>
            <input
              type="checkbox"
              checked={allowQuestions}
              onChange={(e) => setAllowQuestions(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Wholesale Section */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-amber-500" /> B2B Wholesale Bulk Pricing
            </span>
            <input
              type="checkbox"
              checked={isWholesaleAvailable}
              onChange={(e) => setIsWholesaleAvailable(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
            />
          </div>

          {isWholesaleAvailable && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Minimum Wholesale Quantity
                </label>
                <input
                  type="number"
                  min="2"
                  value={wholesaleMinQty}
                  onChange={(e) => setWholesaleMinQty(e.target.value)}
                  placeholder="5"
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Wholesale Unit Price (PKR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={wholesalePrice}
                  onChange={(e) => setWholesalePrice(e.target.value)}
                  placeholder="e.g. 2100"
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FLOATING STICKY ACTION BOTTOM BAR */}
      {/* ========================================================================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-3.5 px-4 sm:px-8 shadow-2xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-xs shrink-0">
              {completionStats.score}%
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-black text-slate-900 dark:text-white">
                {name || 'New Listing'}
              </div>
              <div className="text-[11px] text-slate-500">
                {completionStats.missing.length === 0 ? (
                  <span className="text-emerald-500 font-bold">Ready to Publish</span>
                ) : (
                  <span>Missing: {completionStats.missing[0]}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSubmit('Draft')}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-black rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              className="px-4 py-2 text-xs font-black rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('Published')}
              disabled={isSaving}
              className="px-6 py-2 text-xs font-black rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>{isSaving ? 'Publishing...' : 'Publish Product'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh]">
            <img src={lightboxImage} alt="Enlarged" className="w-full h-full object-contain rounded-2xl" />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-3 -right-3 p-2 rounded-full bg-slate-800 text-white hover:bg-slate-700 cursor-pointer shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Realistic Product Preview Modal */}
      {showPreviewModal && (
        <ProductPreviewModal
          product={buildPayload()}
          onClose={() => setShowPreviewModal(false)}
          onPublish={() => {
            setShowPreviewModal(false);
            handleSubmit('Published');
          }}
          isPublishing={isSaving}
        />
      )}

    </div>
  );
};
