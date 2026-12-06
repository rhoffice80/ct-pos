import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import { User, CashierPermissions } from '../types';
import {
  Shield,
  ShieldCheck,
  X,
  Ticket,
  Shirt,
  PackageCheck,
  UserCheck,
  DollarSign,
  Ban,
  BarChart3,
  CheckCircle2,
  Sliders,
  Sparkles,
  Lock,
  Layers,
  Store,
} from 'lucide-react';

interface CashierPermissionsModalProps {
  cashier: User | null;
  isOpen: boolean;
  onClose: () => void;
}

type RolePresetKey = 'full' | 'standard' | 'inventory_lead' | 'restricted' | 'custom';

export const CashierPermissionsModal: React.FC<CashierPermissionsModalProps> = ({
  cashier,
  isOpen,
  onClose,
}) => {
  const { language, updateCashierPermissions, branches } = useApp();

  const [permissions, setPermissions] = useState<CashierPermissions>({
    canIssueDiscounts: true,
    canCancelOrders: false,
    canEditReadyOrders: true,
    canViewDailySummary: true,
    canCreatePromoCodes: false,
    canAddItems: false,
    canManageInventory: false,
    canManageClients: false,
  });

  const [selectedPreset, setSelectedPreset] = useState<RolePresetKey>('standard');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (cashier && cashier.cashierPermissions) {
      const current = cashier.cashierPermissions;
      setPermissions({
        canIssueDiscounts: !!current.canIssueDiscounts,
        canCancelOrders: !!current.canCancelOrders,
        canEditReadyOrders: current.canEditReadyOrders !== false,
        canViewDailySummary: current.canViewDailySummary !== false,
        canCreatePromoCodes: !!current.canCreatePromoCodes,
        canAddItems: !!current.canAddItems,
        canManageInventory: !!current.canManageInventory,
        canManageClients: !!current.canManageClients,
      });

      // Determine matching preset
      if (
        current.canCreatePromoCodes &&
        current.canAddItems &&
        current.canManageInventory &&
        current.canManageClients &&
        current.canIssueDiscounts &&
        current.canCancelOrders
      ) {
        setSelectedPreset('full');
      } else if (
        !current.canCreatePromoCodes &&
        !current.canAddItems &&
        !current.canManageInventory &&
        !current.canCancelOrders &&
        current.canIssueDiscounts
      ) {
        setSelectedPreset('standard');
      } else if (
        current.canManageInventory &&
        current.canAddItems &&
        !current.canCreatePromoCodes
      ) {
        setSelectedPreset('inventory_lead');
      } else if (
        !current.canIssueDiscounts &&
        !current.canCancelOrders &&
        !current.canCreatePromoCodes &&
        !current.canAddItems &&
        !current.canManageInventory
      ) {
        setSelectedPreset('restricted');
      } else {
        setSelectedPreset('custom');
      }
    }
  }, [cashier, isOpen]);

  if (!isOpen || !cashier) return null;

  const handleSelectPreset = (preset: RolePresetKey) => {
    setSelectedPreset(preset);
    if (preset === 'full') {
      setPermissions({
        canIssueDiscounts: true,
        canCancelOrders: true,
        canEditReadyOrders: true,
        canViewDailySummary: true,
        canCreatePromoCodes: true,
        canAddItems: true,
        canManageInventory: true,
        canManageClients: true,
      });
    } else if (preset === 'standard') {
      setPermissions({
        canIssueDiscounts: true,
        canCancelOrders: false,
        canEditReadyOrders: true,
        canViewDailySummary: true,
        canCreatePromoCodes: false,
        canAddItems: false,
        canManageInventory: false,
        canManageClients: true,
      });
    } else if (preset === 'inventory_lead') {
      setPermissions({
        canIssueDiscounts: true,
        canCancelOrders: false,
        canEditReadyOrders: true,
        canViewDailySummary: true,
        canCreatePromoCodes: false,
        canAddItems: true,
        canManageInventory: true,
        canManageClients: false,
      });
    } else if (preset === 'restricted') {
      setPermissions({
        canIssueDiscounts: false,
        canCancelOrders: false,
        canEditReadyOrders: true,
        canViewDailySummary: false,
        canCreatePromoCodes: false,
        canAddItems: false,
        canManageInventory: false,
        canManageClients: false,
      });
    }
  };

  const handleTogglePermission = (key: keyof CashierPermissions) => {
    setSelectedPreset('custom');
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {
    updateCashierPermissions(cashier.id, permissions);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  const assignedB = branches.find((b) => cashier.branchIds?.includes(b.id));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rtl:right-auto rtl:left-4 text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black">{t(language, 'managePermissions')}</h2>
                <span className="bg-indigo-900 text-indigo-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {cashier.name}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                @{cashier.username} • {assignedB ? (language === 'ar' ? assignedB.nameAr : assignedB.nameEn) : 'All Branches'}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          
          {/* Preset Roles Picker */}
          <div>
            <label className="block font-bold text-slate-800 mb-2 text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              {t(language, 'cashierPresetLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreset('full')}
                className={`p-3 rounded-2xl border text-left rtl:text-right font-bold transition-all flex flex-col justify-between ${
                  selectedPreset === 'full'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-sm">🌟</span>
                  {selectedPreset === 'full' && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <div className="font-extrabold text-[11px] leading-tight">
                  {language === 'ar' ? 'كاشير رئيسي شامل' : 'Lead / Senior Cashier'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">
                  {language === 'ar' ? 'جميع الصلاحيات مفتوحة' : 'All permissions enabled'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('standard')}
                className={`p-3 rounded-2xl border text-left rtl:text-right font-bold transition-all flex flex-col justify-between ${
                  selectedPreset === 'standard'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-sm">🛍️</span>
                  {selectedPreset === 'standard' && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <div className="font-extrabold text-[11px] leading-tight">
                  {language === 'ar' ? 'كاشير نقاط بيع قياسي' : 'Standard POS Cashier'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">
                  {language === 'ar' ? 'مبيعات + خصومات + عملاء' : 'Orders + Sales + Discounts'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('inventory_lead')}
                className={`p-3 rounded-2xl border text-left rtl:text-right font-bold transition-all flex flex-col justify-between ${
                  selectedPreset === 'inventory_lead'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-sm">📦</span>
                  {selectedPreset === 'inventory_lead' && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <div className="font-extrabold text-[11px] leading-tight">
                  {language === 'ar' ? 'مسؤول مخزون وأصناف' : 'Stock & Items Cashier'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">
                  {language === 'ar' ? 'إدارة المخزون والخدمات' : 'Inventory & items manager'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('restricted')}
                className={`p-3 rounded-2xl border text-left rtl:text-right font-bold transition-all flex flex-col justify-between ${
                  selectedPreset === 'restricted'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-sm">🔒</span>
                  {selectedPreset === 'restricted' && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <div className="font-extrabold text-[11px] leading-tight">
                  {language === 'ar' ? 'كاشير مقيد (طلبات فقط)' : 'Restricted Junior'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">
                  {language === 'ar' ? 'تسجيل وتسليم طلبات فقط' : 'Strict orders only'}
                </div>
              </button>
            </div>
          </div>

          {/* Granular Permission Toggles */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <label className="font-bold text-slate-900 text-xs flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                {language === 'ar' ? 'الصلاحيات التفصيلية الممنوحة للكاشير' : 'Detailed Granular Permissions'}
              </label>
              {selectedPreset === 'custom' && (
                <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                  {language === 'ar' ? 'إعدادات مخصصة' : 'Custom Config'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* 1. PROMO CODES */}
              <div
                onClick={() => handleTogglePermission('canCreatePromoCodes')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canCreatePromoCodes
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canCreatePromoCodes ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Ticket className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permCreatePromoCodes')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'إنشاء وتعديل أكواد الخصم والبروموكود وتحديد نسب الخصم'
                        : 'Create discount codes, coupons and campaign caps'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canCreatePromoCodes}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 2. ADD & EDIT CATALOG ITEMS */}
              <div
                onClick={() => handleTogglePermission('canAddItems')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canAddItems
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canAddItems ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Shirt className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permAddItems')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'إضافة أصناف ملابس جديدة، تعديل الأسعار وخدمات الغسيل والكوي'
                        : 'Add new garment items and manage laundry pricing'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canAddItems}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 3. INVENTORY ACCESS */}
              <div
                onClick={() => handleTogglePermission('canManageInventory')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canManageInventory
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canManageInventory ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <PackageCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permManageInventory')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'الاطلاع على مستلزمات الفرع وتعديل كميات المنظفات والأكياس'
                        : 'Access branch supplies and update stock counts'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canManageInventory}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 4. VIP CLIENTS & DISCOUNTS */}
              <div
                onClick={() => handleTogglePermission('canManageClients')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canManageClients
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canManageClients ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permManageClients')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'تسجيل العملاء الدائمين وتحديد نسب الخصم الخاصة بهم'
                        : 'Save client VIP profiles and custom discount %'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canManageClients}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 5. ISSUE MANUAL DISCOUNTS */}
              <div
                onClick={() => handleTogglePermission('canIssueDiscounts')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canIssueDiscounts
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canIssueDiscounts ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permIssueDiscounts')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'تطبيق خصم يدوي بالريال عند إنشاء الفاتورة أو التسليم'
                        : 'Apply custom discount value at POS or handover'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canIssueDiscounts}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 6. CANCEL ORDERS */}
              <div
                onClick={() => handleTogglePermission('canCancelOrders')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canCancelOrders
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canCancelOrders ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Ban className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permDeleteOrders')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'إلغاء الطلبات وإلغاء المعاملات المسجلة'
                        : 'Cancel client orders and void laundry transactions'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canCancelOrders}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 7. DAILY SUMMARY & SHIFT CLOSING */}
              <div
                onClick={() => handleTogglePermission('canViewDailySummary')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canViewDailySummary
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canViewDailySummary ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permViewDailySummary')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'عرض تقارير الإيرادات اليومية وتفاصيل الدفع وتقفيل الوردية'
                        : 'View shift revenue totals and payment method counts'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canViewDailySummary}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

              {/* 8. EDIT READY STATUS */}
              <div
                onClick={() => handleTogglePermission('canEditReadyOrders')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  permissions.canEditReadyOrders
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    permissions.canEditReadyOrders ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      {t(language, 'permEditReadyOrders')}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'تحديث مسار الطلبات (قيد الغسيل -> جاهز للتسليم)'
                        : 'Advance order state from received to ready and delivered'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!permissions.canEditReadyOrders}
                  onChange={() => {}}
                  className="accent-indigo-600 rounded mt-1 w-4 h-4"
                />
              </div>

            </div>
          </div>

          {/* Active Features Live Pill Bar */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="font-bold text-slate-700 mb-1.5 text-[11px]">
              {t(language, 'cashierTabsAllowed')}:
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md font-bold text-[10px]">
                ✓ POS Register
              </span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md font-bold text-[10px]">
                ✓ Orders & Delivery
              </span>
              {permissions.canCreatePromoCodes && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold text-[10px]">
                  ✓ Promo Codes
                </span>
              )}
              {permissions.canAddItems && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold text-[10px]">
                  ✓ Item Catalog
                </span>
              )}
              {permissions.canManageInventory && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold text-[10px]">
                  ✓ Inventory
                </span>
              )}
              {permissions.canManageClients && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold text-[10px]">
                  ✓ VIP Clients
                </span>
              )}
              {permissions.canViewDailySummary && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold text-[10px]">
                  ✓ Shift Summary
                </span>
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-all text-xs"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-xs flex items-center gap-2"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'ar' ? 'تم الحفظ!' : 'Saved!'}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{language === 'ar' ? 'حفظ الصلاحيات' : 'Save Permissions'}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
