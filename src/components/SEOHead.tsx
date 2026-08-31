import React, { useEffect } from 'react';
import { Product, StoreSettings } from '../types';

interface SEOHeadProps {
  pageTitle?: string;
  description?: string;
  laptop?: Product;
  selectedProduct?: Product | null;
  storeSettings?: StoreSettings;
  activeTab?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ 
  pageTitle, 
  description, 
  laptop, 
  selectedProduct,
  storeSettings,
  activeTab 
}) => {
  const currentProduct = selectedProduct || laptop;

  useEffect(() => {
    const storeName = storeSettings?.storeName || "Zentor";
    const baseTitle = `${storeName} - Pakistan's Premier All-Category Mega Marketplace & Wholesale Hub`;
    
    let tabTitle = "";
    if (activeTab === 'shop') tabTitle = "Shop All Categories & Deals";
    else if (activeTab === 'categories') tabTitle = "Browse Categories & Collections";
    else if (activeTab === 'cart') tabTitle = "Shopping Cart & Checkout";
    else if (activeTab === 'wholesale') tabTitle = "B2B Wholesale & Bulk Supply";
    else if (activeTab === 'become-seller') tabTitle = "Sell on Zentor - Open Your Store";
    else if (activeTab === 'track-order') tabTitle = "Live Order Courier Tracking";
    else if (activeTab === 'contact') tabTitle = "Customer Support & Inquiries";
    else if (activeTab === 'account') tabTitle = "My Account & Orders";
    else if (activeTab === 'product-detail' && currentProduct) {
      tabTitle = `${currentProduct.name} - PKR ${currentProduct.price.toLocaleString()}`;
    }

    const titleText = pageTitle 
      ? `${pageTitle} | ${storeName} Pakistan` 
      : tabTitle 
        ? `${tabTitle} | ${storeName}` 
        : baseTitle;
        
    document.title = titleText;

    const metaDescription = description || (currentProduct
      ? `Buy ${currentProduct.name} (${currentProduct.brand}) online at Zentor for Rs. ${currentProduct.price.toLocaleString()}. 100% verified quality with checking warranty and Cash on Delivery across Pakistan.`
      : storeSettings?.tagline 
        ? `${storeName} - ${storeSettings.tagline}. Discover electronics, fashion, tech, home goods, and wholesale lots with fast nationwide delivery.`
        : "Zentor - Pakistan's premier all-category multi-vendor mega marketplace. Shop verified electronics, laptops, smartphones, fashion, lifestyle goods, and wholesale lots with nationwide Cash on Delivery.");

    // Update Meta description tag
    let metaDescTag = document.querySelector('meta[name="description"]');
    if (!metaDescTag) {
      metaDescTag = document.createElement('meta');
      metaDescTag.setAttribute('name', 'description');
      document.head.appendChild(metaDescTag);
    }
    metaDescTag.setAttribute('content', metaDescription);

    // Update Open Graph tags
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', titleText);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', metaDescription);

    // Schema JSON-LD Injection for Publication and Offers
    const schemaData = currentProduct ? {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": currentProduct.name,
      "image": Array.isArray(currentProduct.images) ? currentProduct.images : [currentProduct.imageUrl || currentProduct.images],
      "description": currentProduct.description || `${currentProduct.name} available on Zentor Marketplace`,
      "sku": currentProduct.sku || `ZNT-${currentProduct.id}`,
      "category": currentProduct.category,
      "brand": {
        "@type": "Brand",
        "name": currentProduct.brand || "Zentor Verified"
      },
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "PKR",
        "price": currentProduct.price,
        "priceValidUntil": new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        "itemCondition": currentProduct.condition?.toLowerCase().includes('brand new') 
          ? "https://schema.org/NewCondition" 
          : "https://schema.org/RefurbishedCondition",
        "availability": (currentProduct.stock && currentProduct.stock > 0) || currentProduct.inStock 
          ? "https://schema.org/InStock" 
          : "https://schema.org/OutOfStock",
        "seller": {
          "@type": "Organization",
          "name": currentProduct.sellerName || "Zentor Mega Marketplace",
          "url": window.location.origin
        }
      }
    } : {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      "name": "Zentor Mega Marketplace",
      "alternateName": "Zentor Pakistan",
      "url": window.location.origin,
      "logo": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed",
      "description": "Zentor - Pakistan's Premier All-Category Multi-Vendor Mega Marketplace with automated order confirmation, verified vendor network, and nationwide delivery.",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": storeSettings?.contactPhone || "+923319060667",
        "contactType": "customer service",
        "areaServed": "PK",
        "availableLanguage": ["en", "ur"]
      }
    };

    let scriptTag = document.getElementById('json-ld-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'json-ld-schema';
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(schemaData);
  }, [pageTitle, description, laptop, selectedProduct, storeSettings, activeTab]);

  return null;
};
