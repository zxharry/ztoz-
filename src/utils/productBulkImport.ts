import * as XLSX from 'xlsx';
import { Product } from '../types';

export type ProductCondition = 'Brand New' | 'Fresh Imported' | 'Box Packed' | 'Open Box' | 'Refurbished';

export function normalizeCondition(val: any): ProductCondition {
  const s = String(val || '').trim().toLowerCase();
  if (s.includes('fresh') || s.includes('import')) return 'Fresh Imported';
  if (s.includes('box pack') || s.includes('packed')) return 'Box Packed';
  if (s.includes('open')) return 'Open Box';
  if (s.includes('refurb') || s.includes('used') || s.includes('pre-owned')) return 'Refurbished';
  return 'Brand New';
}

export interface ParsedProductRow {
  rowIndex: number;
  selected: boolean;
  isValid: boolean;
  errors: string[];
  productData: Partial<Product>;
  raw: Record<string, any>;
}

export const SAMPLE_TEMPLATE_PRODUCTS: Partial<Product>[] = [
  {
    name: 'Dell XPS 13 9315 (Core i7 12th Gen, 16GB RAM, 512GB SSD)',
    brand: 'Dell',
    model: 'XPS 13 9315',
    category: 'Laptops',
    subCategory: 'Ultrabooks',
    condition: 'Brand New',
    price: 245000,
    marketPrice: 265000,
    stock: 8,
    sku: 'XPS-13-9315-SLV',
    warranty: '1 Year International + 7 Days Checking',
    processor: 'Intel Core i7-1250U',
    ram: '16GB LPDDR5',
    storage: '512GB PCIe NVMe SSD',
    generation: '12th Gen',
    displaySize: '13.4-inch FHD+ InfinityEdge',
    color: 'Platinum Silver',
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 3,
    wholesalePrice: 238000,
    description: 'Ultra-thin premium flagship laptop with stunning FHD+ 500-nit display and all-day battery life.',
    includes: ['Original 45W Type-C Charger', 'USB-C to USB-A Adapter', 'Warranty Card'],
    images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80']
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon Gen 10 (Core i7 12th Gen, 16GB, 1TB SSD)',
    brand: 'Lenovo',
    model: 'X1 Carbon Gen 10',
    category: 'Laptops',
    subCategory: 'Business & Office',
    condition: 'Refurbished',
    price: 195000,
    marketPrice: 220000,
    stock: 12,
    sku: 'TP-X1-C10-BLK',
    warranty: '3 Months Shop Replacement Warranty',
    processor: 'Intel Core i7-1260P',
    ram: '16GB LPDDR5',
    storage: '1TB M.2 NVMe SSD',
    generation: '12th Gen',
    displaySize: '14-inch WUXGA IPS Anti-glare',
    color: 'Deep Black',
    isFeatured: false,
    isWholesaleAvailable: true,
    wholesaleMinQty: 5,
    wholesalePrice: 188000,
    description: 'Legendary business ultrabook with carbon-fiber chassis, comfortable keyboard, and military-grade durability.',
    includes: ['Original Lenovo 65W Rapid Charger', 'Protective Sleeve'],
    images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80']
  },
  {
    name: 'HP Victus 15 Gaming (AMD Ryzen 5 7535HS, 16GB, 512GB SSD, RTX 2050 4GB)',
    brand: 'HP',
    model: 'Victus 15-fb1013dx',
    category: 'Laptops',
    subCategory: 'Gaming',
    condition: 'Brand New',
    price: 185000,
    marketPrice: 205000,
    stock: 6,
    sku: 'HP-VIC15-R5-2050',
    warranty: '1 Year Local Brand Warranty',
    processor: 'AMD Ryzen 5 7535HS (6 Cores / 12 Threads)',
    ram: '16GB DDR5 4800MHz',
    storage: '512GB NVMe SSD',
    generation: 'Ryzen 7000 Series',
    displaySize: '15.6-inch 144Hz FHD IPS',
    color: 'Mica Silver',
    isFeatured: true,
    isWholesaleAvailable: false,
    wholesaleMinQty: 1,
    wholesalePrice: 185000,
    description: 'High-performance budget gaming laptop with 144Hz high refresh rate screen and dedicated NVIDIA RTX graphics.',
    includes: ['Original 150W HP Smart AC Adapter', 'User Manual'],
    images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80']
  },
  {
    name: 'Apple MacBook Pro 14 M2 Pro (16GB Unified RAM, 512GB SSD)',
    brand: 'Apple',
    model: 'MacBook Pro 14 (2023)',
    category: 'Laptops',
    subCategory: 'MacBooks',
    condition: 'Open Box',
    price: 360000,
    marketPrice: 395000,
    stock: 4,
    sku: 'MBP-14-M2PRO-SG',
    warranty: 'AppleCare Active + 1 Month Store Warranty',
    processor: 'Apple M2 Pro (10-core CPU, 16-core GPU)',
    ram: '16GB Unified Memory',
    storage: '512GB Superfast SSD',
    generation: 'Apple Silicon',
    displaySize: '14.2-inch Liquid Retina XDR 120Hz ProMotion',
    color: 'Space Gray',
    isFeatured: true,
    isWholesaleAvailable: true,
    wholesaleMinQty: 2,
    wholesalePrice: 350000,
    description: 'Workstation grade performance with Liquid Retina XDR screen and exceptional battery life for creative professionals.',
    includes: ['Original 67W MagSafe 3 Power Adapter', 'Braided USB-C Cable', 'Original Box'],
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80']
  }
];

/**
 * Standard column headers for the export & import spreadsheet
 */
export const SPREADSHEET_COLUMNS = [
  { key: 'name', label: 'Product Name', required: true, example: 'Dell XPS 13 9315 12th Gen' },
  { key: 'category', label: 'Category', required: true, example: 'Laptops' },
  { key: 'brand', label: 'Brand', required: false, example: 'Dell' },
  { key: 'model', label: 'Model', required: false, example: 'XPS 13 9315' },
  { key: 'price', label: 'Price (PKR)', required: true, example: 245000 },
  { key: 'marketPrice', label: 'Market Price (PKR)', required: false, example: 265000 },
  { key: 'stock', label: 'Stock Quantity', required: false, example: 8 },
  { key: 'condition', label: 'Condition', required: false, example: 'Brand New' },
  { key: 'sku', label: 'SKU / Item Code', required: false, example: 'XPS-13-SLV' },
  { key: 'warranty', label: 'Warranty', required: false, example: '7 Days Checking' },
  { key: 'processor', label: 'Processor / CPU', required: false, example: 'Intel Core i7-1250U' },
  { key: 'ram', label: 'RAM / Memory', required: false, example: '16GB LPDDR5' },
  { key: 'storage', label: 'Storage (SSD/HDD)', required: false, example: '512GB SSD' },
  { key: 'generation', label: 'Generation', required: false, example: '12th Gen' },
  { key: 'displaySize', label: 'Display Size', required: false, example: '13.4 inch FHD+' },
  { key: 'color', label: 'Color', required: false, example: 'Platinum Silver' },
  { key: 'isFeatured', label: 'Featured (YES/NO)', required: false, example: 'YES' },
  { key: 'isWholesaleAvailable', label: 'Wholesale Available (YES/NO)', required: false, example: 'NO' },
  { key: 'wholesalePrice', label: 'Wholesale Price (PKR)', required: false, example: 235000 },
  { key: 'wholesaleMinQty', label: 'Wholesale Min Qty', required: false, example: 3 },
  { key: 'description', label: 'Description', required: false, example: 'High performance ultrabook in pristine condition.' },
  { key: 'images', label: 'Image URLs (comma separated)', required: false, example: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45' },
  { key: 'includes', label: 'Package Includes (comma separated)', required: false, example: 'Original Charger, Power Cable' }
];

/**
 * Normalizes string key into a canonical field name
 */
export function normalizeHeaderKey(rawKey: string): string {
  if (!rawKey) return '';
  const clean = String(rawKey).trim().toLowerCase().replace(/[^a-z0-9]/g, '');

  if (/^(productname|name|title|itemname|product)$/.test(clean)) return 'name';
  if (/^(category|dept|department|type|cat)$/.test(clean)) return 'category';
  if (/^(brand|make|manufacturer|company)$/.test(clean)) return 'brand';
  if (/^(model|modelnumber|series)$/.test(clean)) return 'model';
  if (/^(price|sellingprice|saleprice|pricepkr|pkr|unitprice)$/.test(clean)) return 'price';
  if (/^(marketprice|originalprice|regularprice|mrp|listprice)$/.test(clean)) return 'marketPrice';
  if (/^(stock|qty|quantity|inventory|count|available)$/.test(clean)) return 'stock';
  if (/^(condition|state|grade|status)$/.test(clean)) return 'condition';
  if (/^(sku|itemcode|barcode|productcode|code)$/.test(clean)) return 'sku';
  if (/^(warranty|guarantee|checkingwarranty)$/.test(clean)) return 'warranty';
  if (/^(processor|cpu|chipset)$/.test(clean)) return 'processor';
  if (/^(ram|memory)$/.test(clean)) return 'ram';
  if (/^(storage|ssd|hdd|disk|harddrive)$/.test(clean)) return 'storage';
  if (/^(generation|gen)$/.test(clean)) return 'generation';
  if (/^(displaysize|display|screensize|screen)$/.test(clean)) return 'displaySize';
  if (/^(color|colour)$/.test(clean)) return 'color';
  if (/^(featured|isfeatured)$/.test(clean)) return 'isFeatured';
  if (/^(wholesale|iswholesale|iswholesaleavailable|wholesaleavailable)$/.test(clean)) return 'isWholesaleAvailable';
  if (/^(wholesaleprice|wholesalerate)$/.test(clean)) return 'wholesalePrice';
  if (/^(wholesaleminqty|wholesaleqty|minwholesaleqty)$/.test(clean)) return 'wholesaleMinQty';
  if (/^(description|details|specs|specification|notes)$/.test(clean)) return 'description';
  if (/^(images|image|imageurl|photo|photos|imageurls)$/.test(clean)) return 'images';
  if (/^(includes|packageincludes|accessories|inbox)$/.test(clean)) return 'includes';

  return rawKey;
}

/**
 * Parses an array of raw objects into validated ParsedProductRow
 */
export function validateAndTransformRows(rawRows: Record<string, any>[]): ParsedProductRow[] {
  return rawRows.map((raw, idx) => {
    const normalized: Record<string, any> = {};

    Object.keys(raw).forEach(k => {
      const canonicalKey = normalizeHeaderKey(k);
      normalized[canonicalKey] = raw[k];
    });

    const errors: string[] = [];

    // Validation: Product Name
    const name = String(normalized.name || '').trim();
    if (!name) {
      errors.push('Product Name is required.');
    }

    // Validation: Category
    const category = String(normalized.category || 'Laptops').trim();

    // Validation: Price
    const rawPrice = normalized.price;
    const cleanPriceStr = typeof rawPrice === 'string' ? rawPrice.replace(/[^0-9.]/g, '') : rawPrice;
    const price = Number(cleanPriceStr);
    if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(price) || price <= 0) {
      errors.push('Valid Price (PKR greater than 0) is required.');
    }

    // Market Price
    const rawMarket = normalized.marketPrice;
    const cleanMarketStr = typeof rawMarket === 'string' ? rawMarket.replace(/[^0-9.]/g, '') : rawMarket;
    const marketPrice = Number(cleanMarketStr) > 0 ? Number(cleanMarketStr) : (price > 0 ? price : 0);

    // Stock
    const rawStock = normalized.stock;
    const cleanStockStr = typeof rawStock === 'string' ? rawStock.replace(/[^0-9]/g, '') : rawStock;
    const stock = Number(cleanStockStr) >= 0 ? Number(cleanStockStr) : 5;

    // Wholesale Price & Min Qty
    const rawWholesale = normalized.wholesalePrice;
    const wholesalePrice = Number(rawWholesale) > 0 ? Number(rawWholesale) : price;
    const wholesaleMinQty = Number(normalized.wholesaleMinQty) > 0 ? Number(normalized.wholesaleMinQty) : 3;

    // Condition
    const condition = normalizeCondition(normalized.condition);

    // Images
    let images: string[] = [];
    if (Array.isArray(normalized.images)) {
      images = normalized.images.filter(Boolean);
    } else if (typeof normalized.images === 'string' && normalized.images.trim()) {
      images = normalized.images.split(/[,|]/).map((u: string) => u.trim()).filter(Boolean);
    }
    if (images.length === 0) {
      images = ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80'];
    }

    // Includes
    let includes: string[] = ['Standard Packaging'];
    if (Array.isArray(normalized.includes)) {
      includes = normalized.includes.filter(Boolean);
    } else if (typeof normalized.includes === 'string' && normalized.includes.trim()) {
      includes = normalized.includes.split(/[,|]/).map((u: string) => u.trim()).filter(Boolean);
    }

    // Booleans
    const isFeatured = String(normalized.isFeatured).toLowerCase().includes('y') || 
                       String(normalized.isFeatured).toLowerCase() === 'true' || 
                       normalized.isFeatured === true;

    const isWholesaleAvailable = String(normalized.isWholesaleAvailable).toLowerCase().includes('y') || 
                                String(normalized.isWholesaleAvailable).toLowerCase() === 'true' || 
                                normalized.isWholesaleAvailable === true;

    const productData: Partial<Product> = {
      name,
      brand: String(normalized.brand || 'Generic').trim(),
      model: String(normalized.model || '').trim(),
      category,
      subCategory: String(normalized.subCategory || 'General').trim(),
      condition,
      price: price || 0,
      marketPrice,
      stock,
      sku: String(normalized.sku || `SKU-${Date.now().toString().slice(-6)}-${idx + 1}`).trim(),
      warranty: String(normalized.warranty || '7 Days Checking Warranty').trim(),
      processor: String(normalized.processor || '').trim(),
      ram: String(normalized.ram || '').trim(),
      storage: String(normalized.storage || '').trim(),
      generation: String(normalized.generation || '').trim(),
      displaySize: String(normalized.displaySize || '').trim(),
      color: String(normalized.color || 'Space Gray').trim(),
      isFeatured,
      isWholesaleAvailable,
      wholesalePrice,
      wholesaleMinQty,
      description: String(normalized.description || `${name} in ${condition} condition.`).trim(),
      includes,
      images,
      rating: 5.0,
      reviewCount: 0
    };

    return {
      rowIndex: idx + 1,
      selected: errors.length === 0,
      isValid: errors.length === 0,
      errors,
      productData,
      raw
    };
  });
}

/**
 * Parses an Excel or CSV file buffer/arrayBuffer using SheetJS (xlsx)
 */
export function parseSpreadsheetData(data: ArrayBuffer | string): ParsedProductRow[] {
  const workbook = typeof data === 'string'
    ? XLSX.read(data, { type: 'string' })
    : XLSX.read(new Uint8Array(data), { type: 'array' });

  // Get the first sheet
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return [];
  }

  const worksheet = workbook.Sheets[firstSheetName];
  // Parse rows as raw JSON objects
  const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
    defval: '',
    raw: false // treat strings and numbers cleanly
  });

  return validateAndTransformRows(rawJson);
}

/**
 * Generates and downloads the Official Zentor Inventory Import Template in .xlsx format
 */
export function downloadExcelTemplate() {
  const rows = SAMPLE_TEMPLATE_PRODUCTS.map(p => ({
    'Product Name': p.name,
    'Category': p.category,
    'Brand': p.brand,
    'Model': p.model,
    'Price (PKR)': p.price,
    'Market Price (PKR)': p.marketPrice,
    'Stock Quantity': p.stock,
    'Condition': p.condition,
    'SKU / Item Code': p.sku,
    'Warranty': p.warranty,
    'Processor / CPU': p.processor,
    'RAM / Memory': p.ram,
    'Storage (SSD/HDD)': p.storage,
    'Generation': p.generation,
    'Display Size': p.displaySize,
    'Color': p.color,
    'Featured (YES/NO)': p.isFeatured ? 'YES' : 'NO',
    'Wholesale Available (YES/NO)': p.isWholesaleAvailable ? 'YES' : 'NO',
    'Wholesale Price (PKR)': p.wholesalePrice,
    'Wholesale Min Qty': p.wholesaleMinQty,
    'Description': p.description,
    'Image URLs (comma separated)': Array.isArray(p.images) ? p.images.join(', ') : '',
    'Package Includes (comma separated)': Array.isArray(p.includes) ? p.includes.join(', ') : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Auto-size columns
  const colKeys = Object.keys(rows[0] || {});
  worksheet['!cols'] = colKeys.map(k => ({
    wch: Math.min(Math.max(k.length + 4, 16), 55)
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Zentor Inventory Template');

  XLSX.writeFile(workbook, 'Zentor_Seller_Inventory_Template.xlsx');
}

/**
 * Generates and downloads the Inventory Import Template in .csv format
 */
export function downloadCsvTemplate() {
  const rows = SAMPLE_TEMPLATE_PRODUCTS.map(p => ({
    'Product Name': p.name,
    'Category': p.category,
    'Brand': p.brand,
    'Model': p.model,
    'Price (PKR)': p.price,
    'Market Price (PKR)': p.marketPrice,
    'Stock Quantity': p.stock,
    'Condition': p.condition,
    'SKU / Item Code': p.sku,
    'Warranty': p.warranty,
    'Processor / CPU': p.processor,
    'RAM / Memory': p.ram,
    'Storage (SSD/HDD)': p.storage,
    'Generation': p.generation,
    'Display Size': p.displaySize,
    'Color': p.color,
    'Featured (YES/NO)': p.isFeatured ? 'YES' : 'NO',
    'Wholesale Available (YES/NO)': p.isWholesaleAvailable ? 'YES' : 'NO',
    'Wholesale Price (PKR)': p.wholesalePrice,
    'Wholesale Min Qty': p.wholesaleMinQty,
    'Description': p.description,
    'Image URLs (comma separated)': Array.isArray(p.images) ? p.images.join(';') : '',
    'Package Includes (comma separated)': Array.isArray(p.includes) ? p.includes.join(';') : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvContent = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'Zentor_Seller_Inventory_Template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports current store products as an Excel spreadsheet for easy backups or bulk editing
 */
export function exportProductsToExcel(products: Product[], storeName: string = 'Store') {
  const rows = products.map(p => ({
    'Product ID': p.id,
    'Product Name': p.name,
    'Category': p.category,
    'Brand': p.brand || '',
    'Model': p.model || '',
    'Price (PKR)': p.price || 0,
    'Market Price (PKR)': p.marketPrice || p.price || 0,
    'Stock Quantity': p.stock || 0,
    'Condition': p.condition || 'Brand New',
    'SKU / Item Code': p.sku || '',
    'Warranty': p.warranty || '',
    'Processor / CPU': p.processor || '',
    'RAM / Memory': p.ram || '',
    'Storage (SSD/HDD)': p.storage || '',
    'Generation': p.generation || '',
    'Display Size': p.displaySize || '',
    'Color': p.color || '',
    'Featured (YES/NO)': p.isFeatured ? 'YES' : 'NO',
    'Wholesale Available (YES/NO)': p.isWholesaleAvailable ? 'YES' : 'NO',
    'Wholesale Price (PKR)': p.wholesalePrice || p.price || 0,
    'Wholesale Min Qty': p.wholesaleMinQty || 1,
    'Description': p.description || '',
    'Image URLs (comma separated)': Array.isArray(p.images) ? p.images.join(', ') : '',
    'Package Includes (comma separated)': Array.isArray(p.includes) ? p.includes.join(', ') : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const colKeys = Object.keys(rows[0] || {});
  worksheet['!cols'] = colKeys.map(k => ({
    wch: Math.min(Math.max(k.length + 4, 16), 55)
  }));

  const workbook = XLSX.utils.book_new();
  const safeTitle = storeName.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 25);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');

  XLSX.writeFile(workbook, `${safeTitle}_Inventory_Export.xlsx`);
}
