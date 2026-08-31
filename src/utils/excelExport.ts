import * as XLSX from 'xlsx';
import { Order, Product, DailySalesReport } from '../types';

/**
 * Format Date to readable Pakistan Time (PKT) or local string
 */
function formatDateTime(isoString?: string): string {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('en-PK', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  } catch {
    return isoString;
  }
}

/**
 * Format phone numbers safely for Excel to prevent dropping leading zero (e.g. 0331...) or scientific notation
 */
function formatPhoneForExcel(phone?: string | number): string {
  if (!phone) return '';
  const str = String(phone).trim();
  // Ensure string format preserved in Excel
  return str;
}

/**
 * Calculate dynamic auto column widths for XLSX worksheet to prevent '###' or truncated text in Excel
 */
function autoFitColumns(ws: XLSX.WorkSheet, data: any[][]) {
  const colWidths: number[] = [];
  data.forEach(row => {
    row.forEach((val, colIdx) => {
      let cellText = '';
      if (val !== null && val !== undefined) {
        if (typeof val === 'object' && 'v' in val) {
          cellText = String(val.v || '');
        } else {
          cellText = String(val);
        }
      }
      // If contains newline, check max line length
      const maxLineLen = cellText.split('\n').reduce((max, line) => Math.max(max, line.length), 0);
      colWidths[colIdx] = Math.max(colWidths[colIdx] || 12, maxLineLen + 4);
    });
  });
  // Cap width between 14 and 75 chars
  ws['!cols'] = colWidths.map(w => ({ wch: Math.min(Math.max(w, 14), 75) }));
}

/**
 * Export Orders to Microsoft Excel (.xlsx) with multi-sheet workbook and crystal-clear column formatting
 */
export function exportOrdersToExcel(orders: Order[], storeName: string = 'Zentor Marketplace'): boolean {
  try {
    const wb = XLSX.utils.book_new();

    // -------------------------------------------------------------
    // SHEET 1: All Orders Master
    // -------------------------------------------------------------
    const ordersHeaders = [
      'Order ID',
      'Order Date (PKT)',
      'Customer Name',
      'Mobile Number',
      'WhatsApp Number',
      'Customer Email',
      'Destination City',
      'Delivery Address',
      'Customer Notes',
      'Items Count',
      'Ordered Products List',
      'Subtotal (PKR)',
      'Delivery Fee (PKR)',
      'Discount (PKR)',
      'Grand Total (PKR)',
      'Payment Method',
      'Payment Status',
      'Order Status',
      'Courier Partner',
      'Tracking Number'
    ];

    const ordersRows = (orders || []).map(o => {
      const cust = o.customer || ({} as any);
      const items = o.items || [];
      const itemsSummary = items
        .map((i, idx) => `${idx + 1}. ${i.name || 'Product'} (Qty: ${i.quantity || 1}) - PKR ${((Number(i.price) || 0) * (i.quantity || 1)).toLocaleString()}`)
        .join('\r\n');

      return [
        { t: 's', v: o.orderId || '' },
        { t: 's', v: formatDateTime(o.createdAt) },
        { t: 's', v: cust.fullName || 'Guest Customer' },
        { t: 's', v: formatPhoneForExcel(cust.mobile) },
        { t: 's', v: formatPhoneForExcel(cust.whatsapp || cust.mobile) },
        { t: 's', v: cust.email || '' },
        { t: 's', v: cust.city || '' },
        { t: 's', v: cust.address || '' },
        { t: 's', v: cust.notes || '' },
        { t: 'n', v: items.length },
        { t: 's', v: itemsSummary },
        { t: 'n', v: Number(o.subtotal) || Number(o.grandTotal) || 0, z: '#,##0' },
        { t: 'n', v: Number(o.shippingFee) || 0, z: '#,##0' },
        { t: 'n', v: Number(o.discount) || 0, z: '#,##0' },
        { t: 'n', v: Number(o.grandTotal) || 0, z: '#,##0' },
        { t: 's', v: (o.paymentMethod || 'COD').toUpperCase() },
        { t: 's', v: o.paymentStatus || 'Pending' },
        { t: 's', v: o.orderStatus || 'Received' },
        { t: 's', v: o.courierName || 'TCS Express Logistics' },
        { t: 's', v: o.trackingNumber || 'Pending Courier Scan' }
      ];
    });

    const wsOrders = XLSX.utils.aoa_to_sheet([ordersHeaders, ...ordersRows]);
    autoFitColumns(wsOrders, [ordersHeaders, ...ordersRows]);
    XLSX.utils.book_append_sheet(wb, wsOrders, 'Orders Master');

    // -------------------------------------------------------------
    // SHEET 2: Itemized Sales Breakdown (Each product sold on a line)
    // -------------------------------------------------------------
    const itemHeaders = [
      'Order ID',
      'Order Date (PKT)',
      'Customer Name',
      'Customer Mobile',
      'Destination City',
      'Product Name',
      'Specifications / Model',
      'Store / Vendor Name',
      'Unit Price (PKR)',
      'Quantity Ordered',
      'Line Item Total (PKR)',
      'Payment Method',
      'Payment Status',
      'Order Status'
    ];

    const itemRows: any[][] = [];
    (orders || []).forEach(o => {
      const cust = o.customer || ({} as any);
      (o.items || []).forEach(item => {
        const qty = item.quantity || 1;
        const price = Number(item.price) || 0;
        itemRows.push([
          { t: 's', v: o.orderId || '' },
          { t: 's', v: formatDateTime(o.createdAt) },
          { t: 's', v: cust.fullName || 'Guest Customer' },
          { t: 's', v: formatPhoneForExcel(cust.mobile) },
          { t: 's', v: cust.city || '' },
          { t: 's', v: item.name || 'Product' },
          { t: 's', v: item.specs || 'Standard' },
          { t: 's', v: item.storeName || 'Zentor Official Store' },
          { t: 'n', v: price, z: '#,##0' },
          { t: 'n', v: qty },
          { t: 'n', v: price * qty, z: '#,##0' },
          { t: 's', v: (o.paymentMethod || 'COD').toUpperCase() },
          { t: 's', v: o.paymentStatus || 'Pending' },
          { t: 's', v: o.orderStatus || 'Received' }
        ]);
      });
    });

    const wsItems = XLSX.utils.aoa_to_sheet([itemHeaders, ...itemRows]);
    autoFitColumns(wsItems, [itemHeaders, ...itemRows]);
    XLSX.utils.book_append_sheet(wb, wsItems, 'Itemized Breakdown');

    // -------------------------------------------------------------
    // SHEET 3: Financial & Metrics Summary
    // -------------------------------------------------------------
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.grandTotal) || 0), 0);
    const deliveredRevenue = orders
      .filter(o => o.orderStatus === 'Delivered')
      .reduce((sum, o) => sum + (Number(o.grandTotal) || 0), 0);
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    // Status counts
    const statusCounts: Record<string, number> = {};
    const paymentCounts: Record<string, number> = {};
    const cityCounts: Record<string, number> = {};

    orders.forEach(o => {
      const st = o.orderStatus || 'Received';
      statusCounts[st] = (statusCounts[st] || 0) + 1;

      const pm = (o.paymentMethod || 'cod').toUpperCase();
      paymentCounts[pm] = (paymentCounts[pm] || 0) + 1;

      const city = o.customer?.city || 'Unknown';
      cityCounts[city] = (cityCounts[city] || 0) + 1;
    });

    const summaryRows: any[][] = [
      [{ t: 's', v: `${storeName.toUpperCase()} SALES & FINANCIAL PERFORMANCE REPORT` }],
      [{ t: 's', v: 'Generated On' }, { t: 's', v: formatDateTime(new Date().toISOString()) }],
      [{ t: 's', v: 'Marketplace Store' }, { t: 's', v: storeName }],
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'KEY EXECUTIVE METRICS' }, { t: 's', v: 'VALUE' }],
      [{ t: 's', v: 'Total Orders Placed' }, { t: 'n', v: totalOrders }],
      [{ t: 's', v: 'Gross Sales Revenue (PKR)' }, { t: 'n', v: totalRevenue, z: '#,##0' }],
      [{ t: 's', v: 'Delivered Order Revenue (PKR)' }, { t: 'n', v: deliveredRevenue, z: '#,##0' }],
      [{ t: 's', v: 'Average Order Value - AOV (PKR)' }, { t: 'n', v: avgOrderValue, z: '#,##0' }],
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'ORDERS BY FULFILLMENT STATUS' }, { t: 's', v: 'ORDER COUNT' }],
      ...Object.entries(statusCounts).map(([status, count]) => [{ t: 's', v: status }, { t: 'n', v: count }]),
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'ORDERS BY PAYMENT METHOD' }, { t: 's', v: 'ORDER COUNT' }],
      ...Object.entries(paymentCounts).map(([method, count]) => [{ t: 's', v: method }, { t: 'n', v: count }]),
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'TOP DESTINATION CITIES' }, { t: 's', v: 'ORDER COUNT' }],
      ...Object.entries(cityCounts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([city, count]) => [{ t: 's', v: city }, { t: 'n', v: count }])
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
    autoFitColumns(wsSummary, summaryRows);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Sales Summary');

    // Download .xlsx file with clean date
    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Zentor_Orders_Sales_Export_${dateStr}.xlsx`);
    return true;
  } catch (err) {
    console.error('Error generating Excel orders export:', err);
    return false;
  }
}

/**
 * Export Products & Inventory to Microsoft Excel (.xlsx)
 */
export function exportProductsToExcel(products: Product[], storeName: string = 'Zentor Marketplace'): boolean {
  try {
    const wb = XLSX.utils.book_new();

    const headers = [
      'Product ID',
      'SKU',
      'Product Title',
      'Brand',
      'Category',
      'SubCategory',
      'Selling Price (PKR)',
      'Market Price (PKR)',
      'Discount Margin (PKR)',
      'In-Stock Units',
      'Inventory Valuation (PKR)',
      'Condition',
      'Warranty',
      'Vendor / Store',
      'Rating',
      'Featured / Flash Sale',
      'Processor / Spec 1',
      'RAM / Spec 2',
      'Storage / Spec 3',
      'Display / Spec 4',
      'Graphics / Spec 5'
    ];

    const rows = (products || []).map(p => {
      const price = Number(p.price) || 0;
      const marketPrice = Number(p.marketPrice) || price;
      const stock = Number(p.stock) || 0;
      const margin = Math.max(0, marketPrice - price);
      const inventoryVal = price * stock;

      return [
        { t: 's', v: p.id || '' },
        { t: 's', v: p.sku || p.id || '' },
        { t: 's', v: p.name || '' },
        { t: 's', v: p.brand || '' },
        { t: 's', v: p.category || 'General' },
        { t: 's', v: p.subCategory || '' },
        { t: 'n', v: price, z: '#,##0' },
        { t: 'n', v: marketPrice, z: '#,##0' },
        { t: 'n', v: margin, z: '#,##0' },
        { t: 'n', v: stock },
        { t: 'n', v: inventoryVal, z: '#,##0' },
        { t: 's', v: p.condition || 'Brand New' },
        { t: 's', v: p.warranty || '7 Days Replacement' },
        { t: 's', v: p.storeName || 'Zentor Official Store' },
        { t: 'n', v: Number(p.rating) || 5.0 },
        { t: 's', v: p.isFeatured || p.flashSale || p.isDealOfTheDay ? 'YES' : 'NO' },
        { t: 's', v: p.processor || p.generation || '' },
        { t: 's', v: p.ram || '' },
        { t: 's', v: p.storage || '' },
        { t: 's', v: p.displaySize || p.resolution || '' },
        { t: 's', v: p.graphics || '' }
      ];
    });

    const wsProducts = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    autoFitColumns(wsProducts, [headers, ...rows]);
    XLSX.utils.book_append_sheet(wb, wsProducts, 'Products Catalog');

    // Sheet 2: Inventory Audit
    const totalSKUs = products.length;
    const totalUnits = products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);
    const totalValuation = products.reduce((acc, p) => acc + ((Number(p.price) || 0) * (Number(p.stock) || 0)), 0);
    const outOfStock = products.filter(p => (Number(p.stock) || 0) <= 0);
    const lowStock = products.filter(p => (Number(p.stock) || 0) > 0 && (Number(p.stock) || 0) <= 3);

    const auditRows: any[][] = [
      [{ t: 's', v: `${storeName.toUpperCase()} INVENTORY AUDIT & STOCK VALUATION` }],
      [{ t: 's', v: 'Store Name' }, { t: 's', v: storeName }],
      [{ t: 's', v: 'Generated On' }, { t: 's', v: formatDateTime(new Date().toISOString()) }],
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'INVENTORY KPI SUMMARY' }, { t: 's', v: 'VALUE' }],
      [{ t: 's', v: 'Total Active SKUs' }, { t: 'n', v: totalSKUs }],
      [{ t: 's', v: 'Total Units In Stock' }, { t: 'n', v: totalUnits }],
      [{ t: 's', v: 'Total Inventory Value (PKR)' }, { t: 'n', v: totalValuation, z: '#,##0' }],
      [{ t: 's', v: 'Out of Stock SKUs' }, { t: 'n', v: outOfStock.length }],
      [{ t: 's', v: 'Low Stock Alert SKUs (<= 3 Units)' }, { t: 'n', v: lowStock.length }],
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'LOW STOCK & REORDER ALERTS' }, { t: 's', v: 'SKU' }, { t: 's', v: 'REMAINING STOCK' }, { t: 's', v: 'UNIT PRICE (PKR)' }],
      ...lowStock.map(p => [
        { t: 's', v: p.name },
        { t: 's', v: p.sku || p.id },
        { t: 'n', v: p.stock },
        { t: 'n', v: Number(p.price) || 0, z: '#,##0' }
      ]),
      [{ t: 's', v: '' }],
      [{ t: 's', v: 'OUT OF STOCK PRODUCTS (NEEDS RESTOCK)' }, { t: 's', v: 'SKU' }, { t: 's', v: 'REMAINING STOCK' }, { t: 's', v: 'UNIT PRICE (PKR)' }],
      ...outOfStock.map(p => [
        { t: 's', v: p.name },
        { t: 's', v: p.sku || p.id },
        { t: 'n', v: p.stock },
        { t: 'n', v: Number(p.price) || 0, z: '#,##0' }
      ])
    ];

    const wsAudit = XLSX.utils.aoa_to_sheet(auditRows);
    autoFitColumns(wsAudit, auditRows);
    XLSX.utils.book_append_sheet(wb, wsAudit, 'Inventory Valuation');

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Zentor_Products_Catalog_Export_${dateStr}.xlsx`);
    return true;
  } catch (err) {
    console.error('Error generating Excel products export:', err);
    return false;
  }
}

/**
 * Export Daily Sales Reports to Microsoft Excel (.xlsx)
 */
export function exportDailyReportsToExcel(reports: DailySalesReport[], storeName: string = 'Zentor Marketplace'): boolean {
  try {
    const wb = XLSX.utils.book_new();

    const headers = [
      'Report ID',
      'Report Date',
      'Recipient Email',
      'Total Catalog SKUs',
      'Total Stock Units',
      'Total Inventory Value (PKR)',
      'Total Orders Placed',
      'Today Sales Revenue (PKR)',
      'Low Stock Items Count',
      'Low Stock Items List'
    ];

    const rows = (reports || []).map(r => {
      const lowStockList = (r.lowStockProducts || []).map((p: any) => `${p.name || 'Product'} (Stock: ${p.stock || 0})`).join('; ');
      return [
        { t: 's', v: r.id || '' },
        { t: 's', v: r.date || '' },
        { t: 's', v: r.recipientEmail || '' },
        { t: 'n', v: r.totalProducts || 0 },
        { t: 'n', v: r.totalStockUnits || 0 },
        { t: 'n', v: r.totalInventoryValue || 0, z: '#,##0' },
        { t: 'n', v: r.totalOrders || 0 },
        { t: 'n', v: r.todaySales || 0, z: '#,##0' },
        { t: 'n', v: (r.lowStockProducts || []).length },
        { t: 's', v: lowStockList }
      ];
    });

    const wsReports = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    autoFitColumns(wsReports, [headers, ...rows]);
    XLSX.utils.book_append_sheet(wb, wsReports, 'Daily Reports Archive');

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Zentor_Daily_Sales_Reports_${dateStr}.xlsx`);
    return true;
  } catch (err) {
    console.error('Error generating Excel reports export:', err);
    return false;
  }
}

/**
 * Export clean Excel-compatible CSV with UTF-8 BOM (\uFEFF) and text-safe phone numbers
 */
export function exportToExcelCompatibleCSV(
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  // \uFEFF is the UTF-8 Byte Order Mark (BOM) essential for Microsoft Excel to recognize UTF-8 encoding
  const BOM = '\uFEFF';

  const escapeCSVCell = (val: any): string => {
    if (val === null || val === undefined) return '""';
    const str = String(val);
    // Replace all internal quotes with double quotes
    const escaped = str.replace(/"/g, '""');
    // If it looks like a numeric phone number starting with 0, prefix with tab so Excel keeps leading zero and doesn't convert to scientific notation
    if (/^0[0-9]{9,}$/.test(str)) {
      return `"\t${escaped}"`;
    }
    return `"${escaped}"`;
  };

  const csvContent = BOM + [
    headers.map(h => escapeCSVCell(h)).join(','),
    ...rows.map(row => row.map(cell => escapeCSVCell(cell)).join(','))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
