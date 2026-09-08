import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  FileText,
  Loader2,
  Check,
  RefreshCw,
  Info,
  Package,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Product } from '../types';
import {
  ParsedProductRow,
  parseSpreadsheetData,
  downloadExcelTemplate,
  downloadCsvTemplate,
  exportProductsToExcel
} from '../utils/productBulkImport';

interface BulkProductUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductsImported: (importedProducts: Product[]) => void;
  token: string | null;
  storeId?: string;
  storeName?: string;
  currentProducts?: Product[];
}

export const BulkProductUploadModal: React.FC<BulkProductUploadModalProps> = ({
  isOpen,
  onClose,
  onProductsImported,
  token,
  storeId,
  storeName = 'My Store',
  currentProducts = []
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedProductRow[]>([]);
  const [filterView, setFilterView] = useState<'all' | 'valid' | 'invalid'>('all');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = async (file: File) => {
    const validExts = ['.xlsx', '.xls', '.csv'];
    const fileNameLower = file.name.toLowerCase();
    const isValidExtension = validExts.some(ext => fileNameLower.endsWith(ext));

    if (!isValidExtension) {
      setStatusMessage({
        text: 'Unsupported file format. Please upload an Excel spreadsheet (.xlsx, .xls) or a CSV file (.csv).',
        isError: true
      });
      return;
    }

    setSelectedFile(file);
    setIsProcessingFile(true);
    setStatusMessage(null);

    try {
      const buffer = await file.arrayBuffer();
      const rows = parseSpreadsheetData(buffer);

      if (rows.length === 0) {
        setStatusMessage({
          text: 'The uploaded file contains no recognizable data rows. Please ensure row 1 contains column headers.',
          isError: true
        });
        setParsedRows([]);
      } else {
        setParsedRows(rows);
        const validCount = rows.filter(r => r.isValid).length;
        const invalidCount = rows.length - validCount;
        setStatusMessage({
          text: `Loaded ${rows.length} rows from "${file.name}". ${validCount} ready for import${invalidCount > 0 ? `, ${invalidCount} with validation issues` : ''}.`,
          isError: false
        });
      }
    } catch (err: any) {
      console.error('File parsing error:', err);
      setStatusMessage({
        text: `Error reading file: ${err.message || 'Corrupted or unreadable spreadsheet'}. Try saving as standard .xlsx or .csv.`,
        isError: true
      });
      setParsedRows([]);
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setParsedRows([]);
    setStatusMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleSelectRow = (index: number) => {
    setParsedRows(prev =>
      prev.map((row, i) => (i === index ? { ...row, selected: !row.selected } : row))
    );
  };

  const toggleSelectAll = () => {
    const validRows = parsedRows.filter(r => r.isValid);
    const areAllValidSelected = validRows.every(r => r.selected);
    setParsedRows(prev =>
      prev.map(row => (row.isValid ? { ...row, selected: !areAllValidSelected } : row))
    );
  };

  const removeRow = (index: number) => {
    setParsedRows(prev => prev.filter((_, i) => i !== index));
  };

  const validRows = parsedRows.filter(r => r.isValid);
  const invalidRows = parsedRows.filter(r => !r.isValid);
  const selectedRows = parsedRows.filter(r => r.selected && r.isValid);

  const displayedRows = parsedRows.filter(r => {
    if (filterView === 'valid') return r.isValid;
    if (filterView === 'invalid') return !r.isValid;
    return true;
  });

  const totalEstimatedValue = selectedRows.reduce(
    (sum, r) => sum + (Number(r.productData.price) || 0) * (Number(r.productData.stock) || 1),
    0
  );

  const handleCommitImport = async () => {
    if (selectedRows.length === 0) {
      setStatusMessage({ text: 'Please select at least 1 valid product row to import.', isError: true });
      return;
    }

    if (!token) {
      setStatusMessage({ text: 'Authentication session expired. Please log in again.', isError: true });
      return;
    }

    setIsUploading(true);
    setStatusMessage({ text: `Submitting ${selectedRows.length} products to store catalog...`, isError: false });

    try {
      const payloadProducts = selectedRows.map(r => r.productData);

      const response = await fetch('/api/seller/products/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-store-id': storeId || ''
        },
        body: JSON.stringify({ products: payloadProducts })
      });

      const data = await response.json();

      if (data.success) {
        onProductsImported(data.importedProducts || []);
        setStatusMessage({
          text: `🎉 Successfully imported ${data.count || selectedRows.length} products into your store!`,
          isError: false
        });
        setTimeout(() => {
          onClose();
          handleReset();
        }, 1500);
      } else {
        setStatusMessage({
          text: data.message || 'Import failed on server. Check errors below.',
          isError: true
        });
      }
    } catch (err: any) {
      console.error('Bulk upload submission error:', err);
      setStatusMessage({
        text: err.message || 'Network error while submitting products to server.',
        isError: true
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-5xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 shadow-inner shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Bulk Product Upload
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  CSV & Excel Supported
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload your wholesale or retail inventory in seconds using Excel (.xlsx, .xls) or CSV format.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-40"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          {/* Step 1: Download Templates Banner */}
          <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Don't have a formatted spreadsheet yet?
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Download our pre-filled template containing specimen laptops, specifications, prices, and instructions.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={downloadExcelTemplate}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                title="Download Excel spreadsheet template (.xlsx)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Excel (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={downloadCsvTemplate}
                className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Download plain CSV template (.csv)"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download CSV (.csv)</span>
              </button>

              {currentProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportProductsToExcel(currentProducts, storeName)}
                  className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Export your current inventory to Excel for bulk edits"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Export Existing ({currentProducts.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Step 2: File Dropzone / Selected File Banner */}
          {!selectedFile ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-amber-500 bg-amber-500/10 scale-[1.01]'
                  : 'border-slate-300 dark:border-slate-700 hover:border-amber-500/60 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-4 border border-amber-500/20 shadow-inner">
                {isProcessingFile ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : (
                  <Upload className="w-7 h-7" />
                )}
              </div>

              <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1">
                {isProcessingFile ? 'Analyzing spreadsheet rows...' : 'Drag & drop your inventory file here, or browse'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-4">
                Accepts Microsoft Excel (<strong>.xlsx</strong>, <strong>.xls</strong>) or Comma-Separated Values (<strong>.csv</strong>). Up to 500 products per batch.
              </p>

              <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-xs transition-all">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Select Spreadsheet File</span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {selectedFile.name}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    File successfully read. Review preview items below before committing.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Replace File</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 text-red-600 hover:bg-red-500/10 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          )}

          {/* Status / Alert Banner */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2.5 ${
                statusMessage.isError
                  ? 'bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400'
                  : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {statusMessage.isError ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Step 3: Parsed Data Summary & Interactive Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-4">
              
              {/* Summary Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Parsed</span>
                  <span className="text-lg font-black text-slate-900 dark:text-white">{parsedRows.length} Rows</span>
                </div>

                <div className="bg-emerald-500/10 p-3 rounded-2xl border border-emerald-500/20">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Ready to Import</span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{validRows.length} Valid</span>
                </div>

                <div className="bg-amber-500/10 p-3 rounded-2xl border border-amber-500/20">
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">Selected Items</span>
                  <span className="text-lg font-black text-amber-600 dark:text-amber-400">{selectedRows.length} Marked</span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Batch Stock Value</span>
                  <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate block">
                    PKR {totalEstimatedValue.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Table Toolbar / Filters */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterView('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterView === 'all'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                        : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    All ({parsedRows.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setFilterView('valid')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterView === 'valid'
                        ? 'bg-emerald-600 text-white'
                        : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                    }`}
                  >
                    Valid Only ({validRows.length})
                  </button>

                  {invalidRows.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilterView('invalid')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        filterView === 'invalid'
                          ? 'bg-red-600 text-white'
                          : 'text-red-500 hover:bg-red-500/10'
                      }`}
                    >
                      Has Issues ({invalidRows.length})
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    {validRows.every(r => r.selected) ? 'Deselect All' : 'Select All Valid'}
                  </button>
                </div>
              </div>

              {/* Data Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="max-h-72 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <tr>
                        <th className="p-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={validRows.length > 0 && validRows.every(r => r.selected)}
                            onChange={toggleSelectAll}
                            className="rounded accent-amber-500 cursor-pointer"
                          />
                        </th>
                        <th className="p-3 w-16 text-center">Status</th>
                        <th className="p-3">Product Details</th>
                        <th className="p-3">Category / Spec</th>
                        <th className="p-3">Condition</th>
                        <th className="p-3">Price (PKR)</th>
                        <th className="p-3 text-center">Stock</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3 w-10 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {displayedRows.map((row, idx) => {
                        const originalIndex = parsedRows.findIndex(r => r.rowIndex === row.rowIndex);
                        return (
                          <tr
                            key={row.rowIndex}
                            className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                              !row.isValid ? 'bg-red-500/5' : row.selected ? 'bg-amber-500/5' : ''
                            }`}
                          >
                            <td className="p-3 text-center">
                              <input
                                type="checkbox"
                                disabled={!row.isValid}
                                checked={row.selected}
                                onChange={() => toggleSelectRow(originalIndex)}
                                className="rounded accent-amber-500 cursor-pointer disabled:opacity-30"
                              />
                            </td>

                            <td className="p-3 text-center">
                              {row.isValid ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                  <Check className="w-2.5 h-2.5" />
                                  <span>Ready</span>
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-500 border border-red-500/20 cursor-help"
                                  title={row.errors.join(', ')}
                                >
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  <span>Error</span>
                                </span>
                              )}
                            </td>

                            <td className="p-3">
                              <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                                {row.productData.name || <span className="text-red-500 italic">(Missing Title)</span>}
                              </div>
                              <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                <span className="font-medium text-amber-500">{row.productData.brand || 'Generic'}</span>
                                {row.productData.model && <span>• {row.productData.model}</span>}
                              </div>
                              {!row.isValid && row.errors.length > 0 && (
                                <div className="text-[10px] text-red-500 font-semibold mt-0.5">
                                  ⚠️ {row.errors.join(' | ')}
                                </div>
                              )}
                            </td>

                            <td className="p-3 whitespace-nowrap">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {row.productData.category}
                              </span>
                              <div className="text-[10px] text-slate-400">
                                {row.productData.processor || row.productData.ram ? (
                                  <span>{[row.productData.processor, row.productData.ram].filter(Boolean).join(' • ')}</span>
                                ) : (
                                  <span>General</span>
                                )}
                              </div>
                            </td>

                            <td className="p-3 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                {row.productData.condition}
                              </span>
                            </td>

                            <td className="p-3 whitespace-nowrap font-black text-slate-900 dark:text-white">
                              {row.productData.price ? (
                                <>PKR {row.productData.price.toLocaleString()}</>
                              ) : (
                                <span className="text-red-500 italic">Invalid</span>
                              )}
                            </td>

                            <td className="p-3 text-center font-bold text-slate-700 dark:text-slate-300">
                              {row.productData.stock}
                            </td>

                            <td className="p-3 text-slate-500 font-mono text-[10px] truncate max-w-[100px]">
                              {row.productData.sku}
                            </td>

                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => removeRow(originalIndex)}
                                className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                                title="Remove row from this import batch"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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
        </div>

        {/* Modal Footer */}
        <div className="p-5 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {parsedRows.length > 0 ? (
              <span>
                <strong>{selectedRows.length}</strong> of <strong>{validRows.length}</strong> valid items selected for import
              </span>
            ) : (
              <span>Ready to upload Excel (.xlsx) or CSV</span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-all cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleCommitImport}
              disabled={isUploading || selectedRows.length === 0}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Importing Products...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Import {selectedRows.length} Products</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
