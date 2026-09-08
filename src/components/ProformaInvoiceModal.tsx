import React from 'react';
import { X, Printer, Download, Building2, ShieldCheck, Check, Phone, Mail, MapPin } from 'lucide-react';
import { Product, StoreSettings } from '../types';

interface ProformaInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  quantity?: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerCompany?: string;
  storeSettings?: StoreSettings;
  selectedUpgradesPrice?: number;
  customNotes?: string;
}

export const ProformaInvoiceModal: React.FC<ProformaInvoiceModalProps> = ({
  isOpen,
  onClose,
  product,
  quantity = 1,
  customerName = 'Valued Corporate Client',
  customerPhone = '0300-XXXXXXX',
  customerEmail = 'corporate@client.pk',
  customerCompany = 'Corporate / Institutional Buyer',
  storeSettings,
  selectedUpgradesPrice = 0,
  customNotes
}) => {
  if (!isOpen) return null;

  const invoiceNumber = `PI-${Date.now().toString().slice(-6)}`;
  const invoiceDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const validUntil = new Date(Date.now() + 7 * 86400000).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const unitPrice = (product.price || 0) + selectedUpgradesPrice;
  const subtotal = unitPrice * quantity;
  const deliveryFee = quantity >= 3 ? 0 : 500;
  const grandTotal = subtotal + deliveryFee;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in print:p-0 print:bg-white print:static">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto print:border-none print:shadow-none print:rounded-none">
        
        {/* Modal Toolbar (Hidden during print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold">Official Proforma Invoice / Quotation</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div id="printable-proforma-invoice" className="p-8 sm:p-12 text-slate-900 bg-white space-y-6">
          
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-6 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-slate-950 tracking-tight">ZENTOR</span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                  Marketplace
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pakistan's Verified Electronics & B2B Computer Hub
              </p>
              <p className="text-[11px] text-slate-400">
                NTN: 829104-5 • STRN Registered • Hafeez Centre & Techno City Network
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xl font-black text-slate-800 block">PROFORMA INVOICE</span>
              <span className="font-mono text-xs font-bold text-amber-600 block">#{invoiceNumber}</span>
              <span className="text-xs text-slate-500 block mt-1">Date: {invoiceDate}</span>
              <span className="text-[11px] text-red-600 font-semibold block">Valid Until: {validUntil}</span>
            </div>
          </div>

          {/* Parties Grid */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                Issued By (Seller)
              </span>
              <strong className="text-slate-900 font-black text-sm block">
                {product.storeName || 'Zentor Official Hub'}
              </strong>
              <p className="text-slate-600">Merchant Partner ID: {product.sellerId || 'ZTR-OFFICIAL'}</p>
              <p className="text-slate-600">Contact: {storeSettings?.contactPhone || '0301-5973935'}</p>
              <p className="text-slate-600">Email: sales@zentor.pk</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                Quotation For (Buyer)
              </span>
              <strong className="text-slate-900 font-black text-sm block">
                {customerName}
              </strong>
              {customerCompany && <p className="text-slate-600">{customerCompany}</p>}
              <p className="text-slate-600">Phone: {customerPhone}</p>
              <p className="text-slate-600">Email: {customerEmail}</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-[11px] font-bold text-slate-700">
                <tr>
                  <th className="p-3">Description / Item</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Specs / Warranty</th>
                  <th className="p-3 text-right">Unit Price (PKR)</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Total (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3">
                    <strong className="font-bold text-slate-900 block">{product.name}</strong>
                    <span className="text-[10px] text-slate-500">Condition: {product.condition || 'Brand New'}</span>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-slate-600">
                    {product.sku || 'SKU-STANDARD'}
                  </td>
                  <td className="p-3 text-slate-600">
                    <div>{[product.processor, product.ram, product.storage].filter(Boolean).join(' • ')}</div>
                    <div className="text-[10px] text-emerald-700 font-semibold">{product.warranty || '7 Days Checking'}</div>
                  </td>
                  <td className="p-3 text-right font-bold text-slate-800">
                    PKR {unitPrice.toLocaleString()}
                  </td>
                  <td className="p-3 text-center font-bold text-slate-900">
                    {quantity}
                  </td>
                  <td className="p-3 text-right font-black text-slate-950">
                    PKR {subtotal.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals and Bank Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-xs space-y-1.5">
              <span className="font-bold text-slate-800 block">Bank Wire / Electronic Transfer Details:</span>
              <p className="text-slate-600"><strong>Bank Name:</strong> {storeSettings?.bankName || 'Meezan Bank Ltd'}</p>
              <p className="text-slate-600"><strong>Account Title:</strong> {storeSettings?.bankAccountTitle || 'ZENTOR MARKETPLACE PK'}</p>
              <p className="text-slate-600"><strong>Account Number:</strong> {storeSettings?.bankAccountNumber || '02010108928374'}</p>
              <p className="text-slate-600"><strong>EasyPaisa / JazzCash:</strong> {storeSettings?.easyPaisaNumber || '0301-5973935'}</p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-bold text-slate-900">PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Secured Nationwide Shipping:</span>
                <span className="font-bold text-slate-900">
                  {deliveryFee === 0 ? 'FREE (Wholesale Special)' : `PKR ${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-950 border-t pt-2">
                <span>Grand Total:</span>
                <span className="text-amber-600">PKR {grandTotal.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-slate-400 text-right">
                All prices inclusive of standard checks. No hidden charges.
              </p>
            </div>
          </div>

          {/* Terms & Stamp */}
          <div className="pt-6 border-t flex flex-col sm:flex-row items-end justify-between gap-6 text-[11px] text-slate-500">
            <div className="space-y-1 max-w-sm">
              <span className="font-bold text-slate-700 block">Commercial Terms & Warranty:</span>
              <p>• Goods are subject to prior sale. Price quoted is valid for 7 days.</p>
              <p>• Verification warranty starts upon recipient parcel delivery acknowledgment.</p>
              <p>• Orders confirmed upon bank payment slip or COD deposit.</p>
            </div>

            <div className="text-center sm:text-right space-y-2">
              <div className="w-32 h-14 border-b-2 border-slate-400 mx-auto sm:ml-auto flex items-end justify-center">
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest pb-1">
                  [Verified Seal]
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-700 block">
                Authorized Commercial Signatory
              </span>
              <span className="text-[9px] text-slate-400 block">
                Zentor Financial Operations PK
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
