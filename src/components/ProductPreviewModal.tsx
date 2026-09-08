import React, { useState } from 'react';
import {
  X,
  Star,
  ShieldCheck,
  RotateCcw,
  Truck,
  CheckCircle2,
  Package,
  Layers,
  Sparkles,
  ChevronRight,
  Eye,
  Info
} from 'lucide-react';
import { Product } from '../types';

interface ProductPreviewModalProps {
  product: Partial<Product>;
  onClose: () => void;
  onPublish?: () => void;
  isPublishing?: boolean;
}

export const ProductPreviewModal: React.FC<ProductPreviewModalProps> = ({
  product,
  onClose,
  onPublish,
  isPublishing = false
}) => {
  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariationId, setSelectedVariationId] = useState<string | null>(
    product.variations && product.variations.length > 0 ? product.variations[0].id : null
  );

  const selectedVariation = product.variations?.find(v => v.id === selectedVariationId);
  const displayPrice = selectedVariation?.price || product.price || 0;
  const marketPrice = product.marketPrice || displayPrice;
  const discountAmount = marketPrice > displayPrice ? marketPrice - displayPrice : 0;
  const discountPercent = marketPrice > displayPrice ? Math.round((discountAmount / marketPrice) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl relative flex flex-col text-slate-900 dark:text-slate-100">
        
        {/* Preview Top Header Bar */}
        <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-6 py-3.5 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-black uppercase flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> Buyer Preview Mode
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">
              This is how your listing will appear to buyers across Pakistan
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onPublish && (
              <button
                type="button"
                onClick={onPublish}
                disabled={isPublishing}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isPublishing ? 'Publishing...' : 'Publish Product Now'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8 flex-1">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
            <span>Zentor Marketplace</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-amber-600 dark:text-amber-400">{product.category || 'General'}</span>
            {product.subCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>{product.subCategory}</span>
              </>
            )}
            {product.brand && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>{product.brand}</span>
              </>
            )}
          </div>

          {/* Primary Two-Column Product Presentation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* Gallery Column */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center justify-center group">
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={product.name || 'Product'}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
                {product.condition && (
                  <span className="absolute top-3 left-3 bg-slate-900/90 text-amber-400 text-[11px] font-black px-3 py-1 rounded-full border border-amber-500/30 backdrop-blur-sm">
                    {product.condition}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="absolute top-3 right-3 bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-md">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 p-1 bg-slate-100 dark:bg-slate-800 transition-all cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-amber-500 shadow-md ring-2 ring-amber-500/20'
                          : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}

              {/* Media links badge */}
              {product.media?.videoUrl && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-600 dark:text-amber-400 flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Video Presentation Included
                  </span>
                  <a
                    href={product.media.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-[11px] font-bold"
                  >
                    View Video
                  </a>
                </div>
              )}
            </div>

            {/* Product Meta Column */}
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                    {product.brand || 'Verified Brand'}
                  </span>
                  {product.model && (
                    <span className="text-xs text-slate-400 font-mono">
                      • Model: {product.model}
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-black leading-tight text-slate-900 dark:text-white">
                  {product.name || 'Untitled Product'}
                </h1>

                {/* Rating & reviews placeholder */}
                <div className="flex items-center gap-2 mt-2 text-xs">
                  <div className="flex items-center text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">5.0</span>
                  <span className="text-slate-400">(New Listing)</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Genuine
                  </span>
                </div>
              </div>

              {/* Price Display */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                    Rs. {displayPrice.toLocaleString()}
                  </span>
                  {marketPrice > displayPrice && (
                    <span className="text-sm line-through text-slate-400">
                      Rs. {marketPrice.toLocaleString()}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="text-xs font-black text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/40 px-2 py-0.5 rounded-md">
                      Save Rs. {discountAmount.toLocaleString()} ({discountPercent}% OFF)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs pt-1">
                  <span className={`font-black px-2.5 py-0.5 rounded-full ${
                    (product.stock || 0) > 0
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/10 text-red-600 border border-red-500/30'
                  }`}>
                    {product.availability || ((product.stock || 0) > 0 ? 'In Stock' : 'Out of Stock')}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {product.stock || 0} units available
                  </span>
                  {product.sku && (
                    <span className="text-slate-400 font-mono text-[11px] ml-auto">
                      SKU: {product.sku}
                    </span>
                  )}
                </div>
              </div>

              {/* Variations Selector if present */}
              {product.variations && product.variations.length > 0 && (
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                    Select Variation:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variations.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariationId(v.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          selectedVariationId === v.id
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {v.name}
                        {v.price ? ` — Rs. ${v.price.toLocaleString()}` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Short Description */}
              {product.shortDescription && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic border-l-2 border-amber-500 pl-3">
                  "{product.shortDescription}"
                </p>
              )}

              {/* Trust Badges: Warranty, Delivery, Return */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <div className="font-bold">{product.warrantyType || 'Warranty'}</div>
                    <div className="text-[11px] text-slate-500">{product.warrantyPeriod || product.warranty || 'Included'}</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <div className="font-bold">Returns</div>
                    <div className="text-[11px] text-slate-500">{product.returnPolicy || '7 Days Policy'}</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <div className="font-bold">{product.freeShipping ? 'Free Shipping' : 'Delivery'}</div>
                    <div className="text-[11px] text-slate-500">{product.deliveryAvailability || 'Nationwide'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Category Attributes & Specifications */}
          {((product.attributes && Object.keys(product.attributes).length > 0) ||
            (product.customAttributes && product.customAttributes.length > 0)) && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-black flex items-center gap-2 text-slate-900 dark:text-white">
                <Layers className="w-4 h-4 text-amber-500" />
                <span>Product Specifications & Details</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {product.attributes &&
                  Object.entries(product.attributes).map(([key, val]) => {
                    if (!val) return null;
                    return (
                      <div
                        key={key}
                        className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                        <span className="font-black text-slate-900 dark:text-white mt-0.5 block">
                          {String(val)}
                        </span>
                      </div>
                    );
                  })}

                {product.customAttributes &&
                  product.customAttributes.map((attr, i) => (
                    <div
                      key={i}
                      className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 text-xs"
                    >
                      <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400 block tracking-wider">
                        {attr.name}
                      </span>
                      <span className="font-black text-slate-900 dark:text-white mt-0.5 block">
                        {attr.value}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Detailed Description */}
          {product.description && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-black flex items-center gap-2 text-slate-900 dark:text-white">
                <Package className="w-4 h-4 text-amber-500" />
                <span>Detailed Description</span>
              </h3>
              <div className="p-5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line font-sans">
                {product.description}
              </div>
            </div>
          )}

          {/* Shipping & Return Details */}
          {(product.returnConditions || product.shippingWeight || product.packageDimensions) && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-500" /> Shipping & Return Policy Details
              </div>
              {product.returnConditions && (
                <p className="text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-700 dark:text-slate-300">Return Conditions:</strong> {product.returnConditions}
                </p>
              )}
              <div className="flex flex-wrap gap-4 text-slate-500 pt-1">
                {product.shippingWeight && (
                  <span>Weight: <strong>{product.shippingWeight}</strong></span>
                )}
                {product.packageDimensions && product.packageDimensions.length > 0 && (
                  <span>
                    Dimensions: <strong>{product.packageDimensions.length} × {product.packageDimensions.width} × {product.packageDimensions.height} cm</strong>
                  </span>
                )}
                {product.shippingMethod && (
                  <span>Method: <strong>{product.shippingMethod}</strong></span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Previewing: <strong className="text-slate-900 dark:text-white">{product.name || 'Draft Product'}</strong>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
            >
              Back to Editor
            </button>
            {onPublish && (
              <button
                type="button"
                onClick={onPublish}
                disabled={isPublishing}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50"
              >
                {isPublishing ? 'Publishing...' : 'Publish Product to Marketplace'}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
