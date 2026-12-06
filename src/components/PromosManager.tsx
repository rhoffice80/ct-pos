import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import { PromoCode } from '../types';
import {
  Ticket,
  Search,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  XCircle,
  Percent,
  DollarSign,
  Tag,
} from 'lucide-react';

interface PromosManagerProps {
  isCashierView?: boolean;
}

export const PromosManager: React.FC<PromosManagerProps> = ({ isCashierView }) => {
  const {
    language,
    promoCodes,
    createPromoCode,
    updatePromoCode,
    deletePromoCode,
    togglePromoCodeStatus,
    currentUser,
    formatPrice,
    activeCurrencySymbol,
    activeCurrency,
  } = useApp();

  const [promoCodeString, setPromoCodeString] = useState('');
  const [promoType, setPromoType] = useState<'percentage' | 'fixed'>('percentage');
  const [promoValue, setPromoValue] = useState<number>(10);
  const [promoMinOrder, setPromoMinOrder] = useState<number>(0);
  const [promoMaxDiscount, setPromoMaxDiscount] = useState<number>(0);
  const [promoExpiry, setPromoExpiry] = useState<string>('');
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);
  const [promoSearchQuery, setPromoSearchQuery] = useState('');
  const [promoToDelete, setPromoToDelete] = useState<PromoCode | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const handleCreatePromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeString.trim() || promoValue <= 0) return;

    createPromoCode({
      code: promoCodeString.trim().toUpperCase(),
      type: promoType,
      value: promoValue,
      minOrderAmount: promoMinOrder > 0 ? promoMinOrder : undefined,
      maxDiscountAmount: promoMaxDiscount > 0 ? promoMaxDiscount : undefined,
      expiresAt: promoExpiry || undefined,
      isActive: true,
      companyId: currentUser?.companyId,
    });

    setPromoCodeString('');
    setPromoValue(10);
    setPromoMinOrder(0);
    setPromoMaxDiscount(0);
    setPromoExpiry('');
    setPromoMessage(language === 'ar' ? 'تم إنشاء كود الخصم بنجاح' : 'Promo code created successfully');
    setTimeout(() => setPromoMessage(null), 3000);
  };

  const handleStartEditPromo = (promo: PromoCode) => {
    setEditingPromo(promo);
    setPromoCodeString(promo.code);
    setPromoType(promo.type);
    setPromoValue(promo.value);
    setPromoMinOrder(promo.minOrderAmount || 0);
    setPromoMaxDiscount(promo.maxDiscountAmount || 0);
    setPromoExpiry(promo.expiresAt || '');
  };

  const handleSavePromoEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPromo || !promoCodeString.trim() || promoValue <= 0) return;

    updatePromoCode({
      ...editingPromo,
      code: promoCodeString.trim().toUpperCase(),
      type: promoType,
      value: promoValue,
      minOrderAmount: promoMinOrder > 0 ? promoMinOrder : undefined,
      maxDiscountAmount: promoMaxDiscount > 0 ? promoMaxDiscount : undefined,
      expiresAt: promoExpiry || undefined,
    });

    setEditingPromo(null);
    setPromoCodeString('');
    setPromoValue(10);
    setPromoMinOrder(0);
    setPromoMaxDiscount(0);
    setPromoExpiry('');
    setPromoMessage(language === 'ar' ? 'تم تحديث كود الخصم بنجاح' : 'Promo code updated successfully');
    setTimeout(() => setPromoMessage(null), 3000);
  };

  // Filter promos by company if applicable
  const activePromos = promoCodes.filter(
    (p) => !p.companyId || !currentUser?.companyId || p.companyId === currentUser.companyId
  );

  const filteredPromos = activePromos.filter((p) =>
    p.code.toLowerCase().includes(promoSearchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Create / Edit Promo Form (5 COLS) */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Ticket className="w-5 h-5 text-indigo-600" />
            {editingPromo ? t(language, 'editPromoCode') : t(language, 'createPromoCode')}
          </h3>
          {editingPromo && (
            <button
              type="button"
              onClick={() => {
                setEditingPromo(null);
                setPromoCodeString('');
                setPromoValue(10);
              }}
              className="text-xs text-rose-600 hover:underline font-semibold"
            >
              {language === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
            </button>
          )}
        </div>

        <form onSubmit={editingPromo ? handleSavePromoEdit : handleCreatePromoCode} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'codeString')} *</label>
            <input
              type="text"
              value={promoCodeString}
              onChange={(e) => setPromoCodeString(e.target.value.toUpperCase())}
              placeholder="e.g. SUMMER2026 / EID2026"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500 uppercase tracking-wider text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'discountType')}</label>
              <select
                value={promoType}
                onChange={(e) => setPromoType(e.target.value as 'percentage' | 'fixed')}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
              >
                <option value="percentage">{t(language, 'percentage')} (%)</option>
                <option value="fixed">{t(language, 'fixedAmount')} ({activeCurrencySymbol})</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'discountValue')} *</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0.1"
                  value={promoValue}
                  onChange={(e) => setPromoValue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
                <span className="absolute right-3 rtl:right-auto rtl:left-3 top-2 font-bold text-slate-400">
                  {promoType === 'percentage' ? '%' : activeCurrencySymbol}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'minOrderAmount')}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={promoMinOrder}
                onChange={(e) => setPromoMinOrder(Number(e.target.value))}
                placeholder={`0.0 ${activeCurrencySymbol}`}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'maxDiscountAmount')}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={promoMaxDiscount}
                onChange={(e) => setPromoMaxDiscount(Number(e.target.value))}
                placeholder="Optional Max Cap"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'expiryDate')}</label>
            <input
              type="date"
              value={promoExpiry}
              onChange={(e) => setPromoExpiry(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
          >
            <Ticket className="w-4 h-4" />
            {editingPromo ? t(language, 'editPromoCode') : t(language, 'createPromoCode')}
          </button>
        </form>
      </div>

      {/* Promo Codes Directory List (7 COLS) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl p-4 shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Tag className="w-4 h-4 text-indigo-600" />
            {t(language, 'promosTitle')} ({activePromos.length})
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 rtl:right-3 rtl:left-auto" />
            <input
              type="text"
              value={promoSearchQuery}
              onChange={(e) => setPromoSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'بحث عن كود...' : 'Search promo codes...'}
              className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {filteredPromos.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
            {language === 'ar' ? 'لا يوجد أكواد خصم مطابقة' : 'No promo codes found.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPromos.map((promo) => (
              <div
                key={promo.id}
                className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${
                  promo.isActive ? 'border-indigo-100 hover:border-indigo-200' : 'border-slate-200 opacity-60 bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm px-3 py-1 bg-indigo-100 text-indigo-900 rounded-lg tracking-wider border border-indigo-200">
                        {promo.code}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        promo.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {promo.isActive ? t(language, 'active') : t(language, 'blocked')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600 font-semibold pt-1">
                      <span className="text-slate-900 font-extrabold text-sm text-indigo-700">
                        {promo.type === 'percentage' ? `${promo.value}% OFF` : `${formatPrice(promo.value)} OFF`}
                      </span>
                      {promo.minOrderAmount && (
                        <span className="text-slate-500 text-[11px]">
                          Min: {formatPrice(promo.minOrderAmount)}
                        </span>
                      )}
                      {promo.maxDiscountAmount && (
                        <span className="text-slate-500 text-[11px]">
                          Cap: {formatPrice(promo.maxDiscountAmount)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-slate-500">
                      <span>{t(language, 'usageCount')}: <strong className="text-slate-900">{promo.usageCount}</strong></span>
                      {promo.expiresAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {t(language, 'expiryDate')}: {promo.expiresAt}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePromoCodeStatus(promo.id)}
                      className={`p-2 rounded-xl border text-xs font-bold transition-all ${
                        promo.isActive
                          ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      }`}
                      title={promo.isActive ? 'Deactivate Promo' : 'Activate Promo'}
                    >
                      {promo.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartEditPromo(promo)}
                      className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl border border-indigo-100"
                      title="Edit Promo"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPromoToDelete(promo)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-100 cursor-pointer transition-colors"
                      title="Delete Promo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PROMO DELETE MODAL */}
      {promoToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'حذف كود الخصم' : 'Delete Promo Code'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'هل أنت متأكد من حذف كود الخصم هذا؟' : 'Are you sure you want to delete this promo code?'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs font-mono font-bold text-slate-900">
              {promoToDelete.code} ({promoToDelete.type === 'percentage' ? `${promoToDelete.value}%` : formatPrice(promoToDelete.value)})
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPromoToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePromoCode(promoToDelete.id);
                  setPromoToDelete(null);
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تأكيد الحذف' : 'Yes, Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
