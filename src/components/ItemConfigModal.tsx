import React, { useState, useEffect } from 'react';
import { ServiceItem, OrderItem, ServiceType, PricingType } from '../types';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import { X, Ruler, Package, Plus, Minus, Sparkles, Check } from 'lucide-react';

interface ItemConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceItem: ServiceItem | null;
  initialOrderItem?: OrderItem | null;
  onConfirm: (config: {
    serviceType: ServiceType;
    pricingType: PricingType;
    length?: number;
    width?: number;
    area?: number;
    unitPrice: number;
    quantity: number;
    notes?: string;
  }) => void;
}

export const ItemConfigModal: React.FC<ItemConfigModalProps> = ({
  isOpen,
  onClose,
  serviceItem,
  initialOrderItem,
  onConfirm,
}) => {
  const { language, formatPrice, activeCurrencySymbol } = useApp();

  const [serviceType, setServiceType] = useState<ServiceType>('wash_iron');
  const [pricingType, setPricingType] = useState<PricingType>('per_piece');
  const [length, setLength] = useState<number>(2.0);
  const [width, setWidth] = useState<number>(1.5);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (initialOrderItem) {
      setServiceType(initialOrderItem.serviceType || 'wash_iron');
      setPricingType(initialOrderItem.pricingType || serviceItem?.pricingType || 'per_piece');
      setLength(initialOrderItem.length ?? 2.0);
      setWidth(initialOrderItem.width ?? 1.5);
      setQuantity(initialOrderItem.quantity ?? 1);
      setNotes(initialOrderItem.notes || '');
    } else if (serviceItem) {
      setServiceType('wash_iron');
      setPricingType(serviceItem.pricingType || 'per_piece');
      setLength(2.0);
      setWidth(1.5);
      setQuantity(1);
      setNotes('');
    }
  }, [serviceItem, initialOrderItem, isOpen]);

  if (!isOpen || (!serviceItem && !initialOrderItem)) return null;

  const itemNameEn = initialOrderItem?.nameEn || serviceItem?.nameEn || '';
  const itemNameAr = initialOrderItem?.nameAr || serviceItem?.nameAr || '';

  // Get current service price from serviceItem or fallback
  const getUnitPrice = (st: ServiceType): number => {
    if (serviceItem?.prices?.[st] !== undefined) {
      return serviceItem.prices[st];
    }
    if (initialOrderItem && initialOrderItem.serviceType === st) {
      return initialOrderItem.unitPrice;
    }
    return 1.0;
  };

  const currentUnitPrice = getUnitPrice(serviceType);

  // Area calculation
  const calculatedArea =
    pricingType === 'per_size' && length > 0 && width > 0
      ? Number((length * width).toFixed(2))
      : 0;

  // Total price calculation
  const calculatedTotal =
    pricingType === 'per_size'
      ? Number((calculatedArea * currentUnitPrice * quantity).toFixed(2))
      : Number((currentUnitPrice * quantity).toFixed(2));

  const handleApplyPresetSize = (l: number, w: number) => {
    setLength(l);
    setWidth(w);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      serviceType,
      pricingType,
      length: pricingType === 'per_size' ? length : undefined,
      width: pricingType === 'per_size' ? width : undefined,
      area: pricingType === 'per_size' ? calculatedArea : undefined,
      unitPrice: currentUnitPrice,
      quantity,
      notes,
    });
    onClose();
  };

  const serviceOptions: { type: ServiceType; labelEn: string; labelAr: string }[] = [
    { type: 'wash_iron', labelEn: t('en', 'serviceWashIron'), labelAr: t('ar', 'serviceWashIron') },
    { type: 'dry_clean', labelEn: t('en', 'serviceDryClean'), labelAr: t('ar', 'serviceDryClean') },
    { type: 'iron_only', labelEn: t('en', 'serviceIronOnly'), labelAr: t('ar', 'serviceIronOnly') },
    { type: 'urgent_wash', labelEn: t('en', 'serviceUrgentWash'), labelAr: t('ar', 'serviceUrgentWash') },
    { type: 'urgent_iron', labelEn: t('en', 'serviceUrgentIron'), labelAr: t('ar', 'serviceUrgentIron') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 my-6">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600/30 border border-indigo-500/40 rounded-xl text-indigo-400">
              {pricingType === 'per_size' ? <Ruler className="w-5 h-5" /> : <Package className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {language === 'ar' ? itemNameAr : itemNameEn}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'ar' ? itemNameEn : itemNameAr}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs text-slate-800">
          
          {/* ITEM PRICING TYPE BADGE (Set in Catalog) */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl">
            <span className="text-slate-500 font-medium text-[11px]">
              {language === 'ar' ? 'طريقة تسعير القطعة:' : 'Item Pricing Mode:'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 font-bold text-xs">
              {pricingType === 'per_size' ? (
                <>
                  <Ruler className="w-3.5 h-3.5 text-indigo-600" />
                  {t(language, 'perSize')} (m²)
                </>
              ) : (
                <>
                  <Package className="w-3.5 h-3.5 text-indigo-600" />
                  {t(language, 'perPiece')}
                </>
              )}
            </span>
          </div>

          {/* 2. IF PER SIZE: LENGTH & WIDTH INPUTS */}
          {pricingType === 'per_size' && (
            <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-950 flex items-center gap-1.5 text-xs">
                  <Ruler className="w-4 h-4 text-indigo-600" />
                  {t(language, 'dimensions')} ({t(language, 'length')} × {t(language, 'width')})
                </span>
                <span className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-xs font-black font-mono">
                  {calculatedArea.toFixed(2)} m²
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {t(language, 'length')} (m) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={length}
                    onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {t(language, 'width')} (m) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={width}
                    onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                    required
                  />
                </div>
              </div>

              {/* Quick Preset Buttons for Size */}
              <div className="pt-1">
                <div className="text-[10px] font-bold text-slate-500 mb-1">
                  {language === 'ar' ? 'مقاسات سريعة جاهزة:' : 'Quick Preset Dimensions:'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { l: 1.5, w: 2.0, label: '1.5 × 2m' },
                    { l: 2.0, w: 3.0, label: '2 × 3m' },
                    { l: 2.5, w: 3.5, label: '2.5 × 3.5m' },
                    { l: 3.0, w: 4.0, label: '3 × 4m' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleApplyPresetSize(preset.l, preset.w)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-all ${
                        length === preset.l && width === preset.w
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. SERVICE TYPE SELECTION */}
          <div>
            <label className="block font-bold text-slate-900 mb-1.5">
              {language === 'ar' ? 'نوع الخدمة المطلوبة:' : 'Select Service Type:'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {serviceOptions.map((so) => {
                const price = getUnitPrice(so.type);
                const isSelected = serviceType === so.type;
                return (
                  <button
                    key={so.type}
                    type="button"
                    onClick={() => setServiceType(so.type)}
                    className={`p-2.5 rounded-xl border text-start flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[11px]">
                        {language === 'ar' ? so.labelAr : so.labelEn}
                      </div>
                      <div className={`text-[10px] ${isSelected ? 'text-indigo-300' : 'text-slate-500'}`}>
                        {formatPrice(price)} {pricingType === 'per_size' ? '/ m²' : '/ pc'}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. QUANTITY STEPPER & ITEM NOTES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block font-bold text-slate-900 mb-1">
                {t(language, 'quantity')} ({language === 'ar' ? 'عدد القطع بهذا المقاس' : 'Number of items'})
              </label>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 bg-white hover:bg-slate-200 text-slate-700 rounded-lg shadow-xs"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center font-bold text-sm bg-transparent text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 bg-white hover:bg-slate-200 text-slate-700 rounded-lg shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">
                {t(language, 'notes')}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'ar' ? 'بقع، ملاحيظ...' : 'e.g. Stains on fringe'}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* TOTAL PREVIEW BANNER & ACTION BUTTONS */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="bg-slate-900 text-white p-3.5 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-300 font-semibold">
                  {pricingType === 'per_size'
                    ? `${length}m × ${width}m = ${calculatedArea.toFixed(2)} m² @ ${formatPrice(currentUnitPrice)}/m² × ${quantity} pc`
                    : `${quantity} pc × ${formatPrice(currentUnitPrice)}`}
                </div>
                <div className="text-xs text-indigo-300 font-bold flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'المبلغ الاجمالي للقطعة' : 'Calculated Item Total'}
                </div>
              </div>
              <div className="text-xl font-black text-amber-400 font-mono">
                {formatPrice(calculatedTotal)}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
              >
                {t(language, 'closeModal')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {initialOrderItem
                  ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes')
                  : t(language, 'addItem')}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
