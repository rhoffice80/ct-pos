import React from 'react';
import { useApp } from '../context/AppContext';
import { Order, Branch } from '../types';
import { t } from '../translations';
import { Printer, X, Tag, Sparkles, Receipt, CheckCircle } from 'lucide-react';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, onClose }) => {
  const { language, branches, taxSettings, activeBranding, formatPrice } = useApp();

  // Prevent background page from scrolling while modal is open
  React.useEffect(() => {
    if (order) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [order]);

  if (!order) return null;

  const branch: Branch | undefined = branches.find((b) => b.id === order.branchId);

  const handlePrint = () => {
    window.print();
  };

  const handlePrintAndClose = () => {
    window.print();
    onClose();
  };

  const companyNameEn = activeBranding?.companyNameEn || branch?.nameEn || 'ROYAL LAUNDRY';
  const companyNameAr = activeBranding?.companyNameAr || branch?.nameAr || 'مغسلة رويال';
  const logoUrl = activeBranding?.logoUrl;
  const crNumber = activeBranding?.crNumber || branch?.taxNumber;
  const vatNumber = activeBranding?.vatNumber || branch?.taxNumber || taxSettings.vatNumber || 'OM1100223344';
  const phone = activeBranding?.phone || branch?.phone || '+968 9123 4567';
  const address = activeBranding?.address || (language === 'ar' ? branch?.addressAr : branch?.addressEn);
  const receiptHeader = activeBranding?.receiptHeader;
  const receiptFooter = activeBranding?.receiptFooter;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:block print:inset-auto print:z-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl h-auto max-h-[95vh] flex flex-col my-auto print:shadow-none print:m-0 print:w-auto print:max-w-none print:max-h-none print:rounded-none print:border-none print:bg-white print:block print:overflow-visible">
        
        {/* Sticky Header (Hidden in Print) */}
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-950 text-white print:hidden border-b border-slate-800 z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
              <Printer className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base">{t(language, 'viewReceipt')}</h3>
                <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30">
                  57mm × 140mm EPOS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">{order.receiptNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={handlePrintAndClose}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(language, 'printAndClose')}</span>
              <span className="sm:hidden">Print</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-xl transition-all border border-slate-700 active:scale-95 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{t(language, 'printReceipt')}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              title={t(language, 'closeModal')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Receipt Content Area */}
        <div id="printable-receipt" className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-slate-900/60 flex flex-col items-center gap-6 print:p-0 print:bg-white print:overflow-visible print:h-auto print:max-h-none print:block min-h-0">
          
          {/* SECTION 1: CLIENT RECEIPT (57mm x 140mm Thermal Receipt Page) */}
          <div className="thermal-receipt-page w-[57mm] min-h-[140mm] bg-white text-black p-[2.5mm] shadow-lg rounded-sm text-[9px] leading-[1.25] font-sans flex flex-col justify-between border border-slate-200 print:shadow-none print:rounded-none print:border-none print:p-[2mm]">
            <div>
              {/* Header */}
              <div className="text-center space-y-0.5 pb-2 border-b border-dashed border-black">
                {logoUrl && (
                  <div className="w-10 h-10 mx-auto mb-1 flex items-center justify-center overflow-hidden">
                    <img
                      src={logoUrl}
                      alt="Logo"
                      className="max-w-full max-h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                
                <h2 className="text-[11px] font-black uppercase tracking-tight text-black leading-tight">
                  {companyNameEn}
                </h2>
                {companyNameAr && (
                  <div className="text-[10px] font-bold text-black leading-tight">
                    {companyNameAr}
                  </div>
                )}

                {receiptHeader && (
                  <div className="text-[8px] font-bold text-black border border-black px-1 py-0.5 my-0.5 inline-block">
                    {receiptHeader}
                  </div>
                )}

                {address && (
                  <p className="text-[8px] text-slate-700 leading-tight">
                    {address}
                  </p>
                )}
                {phone && <p className="text-[8px] text-slate-700 font-mono">Tel: {phone}</p>}
                
                <div className="text-[7.5px] font-mono text-slate-700 pt-0.5 space-y-0.2">
                  {crNumber && <div>CR: <strong className="text-black">{crNumber}</strong></div>}
                  {vatNumber && <div>{t(language, 'vatNumber')}: <strong className="text-black">{vatNumber}</strong></div>}
                </div>

                <div className="pt-1 text-[9px] font-black text-black uppercase tracking-wide">
                  --- {t(language, 'taxInvoice')} ---
                </div>
              </div>

              {/* Order Meta */}
              <div className="py-1.5 border-b border-dashed border-black text-[8px] space-y-0.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'receiptNumber')}:</span>
                  <strong className="text-black font-bold">{order.receiptNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'date')}:</span>
                  <span className="text-black">{order.createdAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'readyDate')}:</span>
                  <strong className="text-black">{order.readyByTime}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'clientName')}:</span>
                  <strong className="text-black truncate max-w-[28mm]">{order.clientName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'clientPhone')}:</span>
                  <strong className="text-black" dir="ltr">{order.clientPhone}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{t(language, 'cashierName')}:</span>
                  <span className="text-black truncate max-w-[28mm]">{order.cashierName}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="py-1.5 border-b border-dashed border-black">
                <div className="flex justify-between font-bold text-[8px] text-black border-b border-black pb-0.5 mb-1">
                  <span>{t(language, 'itemCatalogTitle')}</span>
                  <span>{t(language, 'totalAmount')}</span>
                </div>
                <div className="space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={item.id} className="text-[8px] leading-tight">
                      <div className="flex justify-between items-start font-medium text-black">
                        <span className="font-bold flex-1 pr-1 truncate">
                          {idx + 1}. {item.nameAr || item.nameEn}
                        </span>
                        <span className="font-mono font-bold whitespace-nowrap">
                          {formatPrice(item.totalPrice)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[7.5px] text-slate-600">
                        <span>
                          {item.serviceType === 'wash_iron'
                            ? t(language, 'serviceWashIron')
                            : item.serviceType === 'dry_clean'
                            ? t(language, 'serviceDryClean')
                            : item.serviceType === 'iron_only'
                            ? t(language, 'serviceIronOnly')
                            : item.serviceType === 'urgent_wash'
                            ? t(language, 'serviceUrgentWash')
                            : t(language, 'serviceUrgentIron')}
                        </span>
                        <span className="font-mono">
                          {item.quantity} × {formatPrice(item.unitPrice)}
                        </span>
                      </div>
                      {item.pricingType === 'per_size' && item.length && item.width && (
                        <div className="text-[7px] font-mono text-slate-700">
                          📐 {item.length}m × {item.width}m = {item.area?.toFixed(2)} m²
                        </div>
                      )}
                      {item.notes && (
                        <div className="text-[7px] text-slate-600 italic">
                          * {item.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Totals */}
              <div className="py-1.5 space-y-0.5 text-[8.5px] font-mono">
                <div className="flex justify-between text-slate-700">
                  <span>{t(language, 'subtotal')}:</span>
                  <span className="text-black">{formatPrice(order.subtotal)}</span>
                </div>

                {(order.discountAmount ?? 0) > 0 && (
                  <div className="space-y-0.2 text-slate-800 font-medium">
                    <div className="flex justify-between">
                      <span>{t(language, 'discount')}:</span>
                      <span>-{formatPrice(order.discountAmount)}</span>
                    </div>
                    {order.appliedPromoCode && (
                      <div className="text-[7px] text-slate-600 text-end">
                        Code: {order.appliedPromoCode}
                      </div>
                    )}
                    {order.appliedClientDiscountPercent && (
                      <div className="text-[7px] text-slate-600 text-end">
                        Client: {order.appliedClientDiscountPercent}% OFF
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between text-slate-700">
                  <span>
                    {(order.taxAmount ?? 0) > 0
                      ? language === 'ar'
                        ? `ضريبة (${taxSettings.vatPercentage}%):`
                        : `VAT (${taxSettings.vatPercentage}%):`
                      : language === 'ar'
                      ? 'الضريبة (0%):'
                      : 'VAT (0%):'}
                  </span>
                  <span className="text-black">{formatPrice(order.taxAmount)}</span>
                </div>

                <div className="flex justify-between text-[10px] font-black text-black pt-1 border-t border-black">
                  <span>{t(language, 'totalAmount')}:</span>
                  <span>{formatPrice(order.totalAmount)}</span>
                </div>

                <div className="flex justify-between text-[7.5px] text-slate-700 pt-0.5">
                  <span>{t(language, 'status')}:</span>
                  <strong className="text-black uppercase">
                    {t(language, order.paymentStatus === 'paid' ? 'paymentPaid' : 'paymentUnpaid')} ({order.paymentMethod || 'Cash'})
                  </strong>
                </div>
              </div>
            </div>

            {/* Footer / Barcode */}
            <div className="pt-2 border-t border-dashed border-black text-center space-y-1">
              <div className="font-mono text-base tracking-[0.25em] font-black text-black scale-y-125">
                |||| | |||||| || | ||| ||||
              </div>
              <div className="text-[7.5px] font-mono text-slate-600">
                {order.receiptNumber}
              </div>
              <p className="text-[7.5px] text-black font-semibold">
                {receiptFooter || t(language, 'thankYouMessage')}
              </p>
            </div>
          </div>

          {/* PAGE BREAK SEPARATOR FOR PRINT */}
          <div className="page-break print:block" />

          {/* SECTION 2: LAUNDRY GARMENT TAG TICKET (57mm x 140mm Thermal Page) */}
          <div className="thermal-receipt-page w-[57mm] min-h-[140mm] bg-white text-black p-[2.5mm] shadow-lg rounded-sm text-[9px] leading-[1.25] font-sans flex flex-col justify-between border border-slate-200 print:shadow-none print:rounded-none print:border-none print:p-[2mm]">
            <div>
              {/* Tag Header */}
              <div className="text-center pb-1.5 border-b-2 border-black space-y-0.5">
                <div className="flex items-center justify-center gap-1 text-[9px] font-black uppercase text-black">
                  <Tag className="w-3 h-3 text-black" />
                  <span>{t(language, 'receiptLaundryTagTitle')}</span>
                </div>
                <div className="text-[11px] font-mono font-black text-black border border-black py-0.5 px-1 inline-block">
                  #{order.receiptNumber}
                </div>
                <div className="text-[8px] font-bold text-slate-700 flex justify-between pt-1">
                  <span className="truncate max-w-[28mm]">{order.clientName}</span>
                  <span className="font-mono" dir="ltr">{order.clientPhone.slice(-4)}</span>
                </div>
                <div className="text-[7.5px] text-slate-600">
                  Ready: <strong>{order.readyByTime}</strong>
                </div>
              </div>

              {/* Tag Items Breakdown */}
              <div className="py-1.5 space-y-1.5">
                {order.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="border border-black p-1 rounded-xs space-y-0.5"
                  >
                    <div className="flex justify-between items-center text-[8.5px] font-mono font-black border-b border-slate-300 pb-0.5">
                      <span>TAG #{order.receiptNumber.split('-')[2] || order.receiptNumber}-{idx + 1}</span>
                      <span>QTY: {item.quantity}</span>
                    </div>
                    <div className="text-[8px] font-bold text-black leading-tight">
                      {item.nameAr || item.nameEn}
                    </div>
                    <div className="flex justify-between text-[7px] text-slate-700">
                      <span>
                        {item.serviceType === 'wash_iron'
                          ? t(language, 'serviceWashIron')
                          : item.serviceType === 'dry_clean'
                          ? t(language, 'serviceDryClean')
                          : item.serviceType === 'iron_only'
                          ? t(language, 'serviceIronOnly')
                          : item.serviceType === 'urgent_wash'
                          ? t(language, 'serviceUrgentWash')
                          : t(language, 'serviceUrgentIron')}
                      </span>
                      {item.pricingType === 'per_size' && item.length && item.width && (
                        <span className="font-mono">
                          {item.length}×{item.width}m
                        </span>
                      )}
                    </div>
                    {item.notes && (
                      <div className="text-[7px] font-bold bg-slate-100 p-0.5 text-black">
                        ⚠️ {item.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tag Footer */}
            <div className="pt-1.5 border-t border-dashed border-black text-center space-y-0.5">
              <div className="text-[7px] font-mono text-slate-600">
                Staff Tracking • Total Pieces: {order.items.reduce((s, i) => s + i.quantity, 0)}
              </div>
              <div className="font-mono text-xs tracking-[0.2em] font-black text-black">
                |||| | |||| || |||
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Action Bar (Hidden in Print) */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-950 border-t border-slate-800 print:hidden shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            {t(language, 'closeModal')}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all border border-slate-700 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t(language, 'printReceipt')}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintAndClose}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t(language, 'printAndClose')}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

