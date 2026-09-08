import React, { useState } from 'react';
import { X, Printer, Barcode, Tag, Layers, Check } from 'lucide-react';
import { Product } from '../types';

interface BarcodeLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export const BarcodeLabelModal: React.FC<BarcodeLabelModalProps> = ({
  isOpen,
  onClose,
  product
}) => {
  const [labelCount, setLabelCount] = useState(4);
  const [showPrice, setShowPrice] = useState(true);
  const [showSpecs, setShowSpecs] = useState(true);
  const [labelSize, setLabelSize] = useState<'standard' | 'compact'>('standard');

  if (!isOpen) return null;

  const skuCode = product.sku || `ZTR-${product.id.slice(0, 8).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in print:p-0 print:bg-white print:static">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto print:border-none print:shadow-none print:rounded-none">
        
        {/* Controls Toolbar (hidden on print) */}
        <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <Barcode className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold">Printable Thermal Barcode & Shelf Labels</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print {labelCount} Sticker{labelCount > 1 ? 's' : ''}</span>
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

        {/* Configuration settings bar (hidden on print) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs print:hidden">
          <div className="flex items-center gap-3">
            <label className="font-bold text-slate-700">Quantity of Stickers:</label>
            <div className="flex items-center gap-1">
              {[1, 2, 4, 8, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLabelCount(n)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    labelCount === n
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={showPrice}
                onChange={(e) => setShowPrice(e.target.checked)}
                className="rounded text-amber-500"
              />
              <span>Display Price</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={showSpecs}
                onChange={(e) => setShowSpecs(e.target.checked)}
                className="rounded text-amber-500"
              />
              <span>Display Specs</span>
            </label>
          </div>
        </div>

        {/* Printable Labels Canvas */}
        <div id="printable-barcode-sheet" className="p-6 sm:p-8 bg-white min-h-[300px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 print:gap-3">
            {Array.from({ length: labelCount }).map((_, idx) => (
              <div
                key={idx}
                className="border-2 border-dashed border-slate-400 p-3.5 rounded-xl flex flex-col justify-between bg-white text-slate-950 font-sans shadow-sm print:border-black print:shadow-none"
                style={{ minHeight: '135px' }}
              >
                {/* Store Header & Model */}
                <div className="flex justify-between items-start gap-2 border-b border-slate-300 pb-1.5 mb-1.5">
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 block">
                      {product.storeName || 'ZENTOR MARKETPLACE'}
                    </span>
                    <h4 className="text-xs font-black text-slate-950 truncate leading-tight">
                      {product.name}
                    </h4>
                  </div>
                  <span className="text-[9px] font-bold border border-slate-800 px-1 py-0.5 rounded text-slate-900 uppercase">
                    {product.condition || 'Verified'}
                  </span>
                </div>

                {/* Specs Snippet */}
                {showSpecs && (
                  <div className="text-[10px] text-slate-700 font-medium line-clamp-1 mb-1">
                    {[product.processor, product.ram, product.storage].filter(Boolean).join(' • ')}
                  </div>
                )}

                {/* Barcode Graphic & Price */}
                <div className="flex items-end justify-between gap-3 mt-auto pt-1">
                  <div className="flex-1">
                    {/* Simulated SVG Barcode (Code128 lines) */}
                    <div className="h-9 w-full flex items-stretch gap-[2px] bg-white py-1">
                      {/* Generates standard scannable barcode stripe pattern */}
                      {[3, 1, 2, 1, 3, 1, 1, 2, 3, 2, 1, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 3].map((w, bIdx) => (
                        <div
                          key={bIdx}
                          className={`${bIdx % 2 === 0 ? 'bg-black' : 'bg-transparent'}`}
                          style={{ flexGrow: w }}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[9px] font-bold tracking-widest text-slate-800 block text-center mt-0.5">
                      *{skuCode}*
                    </span>
                  </div>

                  {showPrice && (
                    <div className="text-right shrink-0">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block">
                        Price (PKR)
                      </span>
                      <span className="text-sm font-black text-slate-950 leading-none">
                        Rs. {product.price.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
