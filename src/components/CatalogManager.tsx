import React, { useState } from 'react';
import { useApp, getUserAssignedBranches } from '../context/AppContext';
import { t } from '../translations';
import { ServiceItem, PricingType } from '../types';
import {
  Shirt,
  Search,
  Plus,
  Edit2,
  Trash2,
  Tag,
  DollarSign,
  Maximize2,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CatalogManagerProps {
  isCashierView?: boolean;
}

export const CatalogManager: React.FC<CatalogManagerProps> = ({ isCashierView }) => {
  const {
    language,
    currentUser,
    serviceItems,
    branches,
    createServiceItem,
    updateServiceItem,
    deleteServiceItem,
    formatPrice,
    activeCurrencySymbol,
  } = useApp();

  const availableBranches = getUserAssignedBranches(currentUser, branches);

  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);
  const [newItemEn, setNewItemEn] = useState('');
  const [newItemAr, setNewItemAr] = useState('');
  const [newItemCategoryEn, setNewItemCategoryEn] = useState('Traditional');
  const [newItemCategoryAr, setNewItemCategoryAr] = useState('ملابس تقليدية');
  const [newPricingType, setNewPricingType] = useState<PricingType>('per_piece');
  const [newWashIronPrice, setNewWashIronPrice] = useState<number>(0.5);
  const [newDryCleanPrice, setNewDryCleanPrice] = useState<number>(1.0);
  const [newIronOnlyPrice, setNewIronOnlyPrice] = useState<number>(0.3);
  const [newUrgentWashPrice, setNewUrgentWashPrice] = useState<number>(0.8);
  const [newUrgentIronPrice, setNewUrgentIronPrice] = useState<number>(0.5);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [itemBranchIds, setItemBranchIds] = useState<string[]>([]);
  const [isItemBranchDropdownOpen, setIsItemBranchDropdownOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<ServiceItem | null>(null);

  const toggleItemBranch = (branchId: string) => {
    if (itemBranchIds.includes(branchId)) {
      setItemBranchIds(itemBranchIds.filter((id) => id !== branchId));
    } else {
      setItemBranchIds([...itemBranchIds, branchId]);
    }
  };

  const selectAllItemBranches = () => {
    setItemBranchIds(availableBranches.map((b) => b.id));
  };

  const clearItemBranches = () => {
    setItemBranchIds([]);
  };

  const categories = [
    { en: 'Traditional', ar: 'ملابس تقليدية' },
    { en: 'Casual', ar: 'ملابس يومية' },
    { en: 'Formal', ar: 'ملابس رسمية' },
    { en: 'Bedding & Home', ar: 'مفارش ومنزليات' },
    { en: 'Carpets & Curtains', ar: 'سجاد وستائر' },
    { en: 'Special Care', ar: 'عناية خاصة' },
  ];

  const handleCreateOrUpdateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemEn.trim() || !newItemAr.trim()) return;

    const finalBranchIds =
      itemBranchIds.length > 0 && itemBranchIds.length < branches.length
        ? itemBranchIds
        : undefined;

    if (editingItem) {
      updateServiceItem({
        ...editingItem,
        nameEn: newItemEn.trim(),
        nameAr: newItemAr.trim(),
        categoryEn: newItemCategoryEn,
        categoryAr: newItemCategoryAr,
        pricingType: newPricingType,
        branchIds: finalBranchIds,
        prices: {
          wash_iron: Number(newWashIronPrice) || 0,
          dry_clean: Number(newDryCleanPrice) || 0,
          iron_only: Number(newIronOnlyPrice) || 0,
          urgent_wash: Number(newUrgentWashPrice) || 0,
          urgent_iron: Number(newUrgentIronPrice) || 0,
        },
      });
      setEditingItem(null);
      alert(language === 'ar' ? 'تم تحديث بيانات القطعة بنجاح' : 'Item updated successfully');
    } else {
      createServiceItem({
        nameEn: newItemEn.trim(),
        nameAr: newItemAr.trim(),
        categoryEn: newItemCategoryEn,
        categoryAr: newItemCategoryAr,
        pricingType: newPricingType,
        branchIds: finalBranchIds,
        prices: {
          wash_iron: Number(newWashIronPrice) || 0,
          dry_clean: Number(newDryCleanPrice) || 0,
          iron_only: Number(newIronOnlyPrice) || 0,
          urgent_wash: Number(newUrgentWashPrice) || 0,
          urgent_iron: Number(newUrgentIronPrice) || 0,
        },
      });
      alert(language === 'ar' ? 'تم إضافة القطعة الجديدة بنجاح' : 'New item created successfully');
    }

    // Reset Form
    setNewItemEn('');
    setNewItemAr('');
    setItemBranchIds([]);
    setNewPricingType('per_piece');
    setNewWashIronPrice(0.5);
    setNewDryCleanPrice(1.0);
    setNewIronOnlyPrice(0.3);
    setNewUrgentWashPrice(0.8);
    setNewUrgentIronPrice(0.5);
  };

  const handleStartEditItem = (item: ServiceItem) => {
    setEditingItem(item);
    setNewItemEn(item.nameEn);
    setNewItemAr(item.nameAr);
    setNewItemCategoryEn(item.categoryEn);
    setNewItemCategoryAr(item.categoryAr);
    setNewPricingType(item.pricingType || 'per_piece');
    setNewWashIronPrice(item.prices?.wash_iron ?? 0.5);
    setNewDryCleanPrice(item.prices?.dry_clean ?? 1.0);
    setNewIronOnlyPrice(item.prices?.iron_only ?? 0.3);
    setNewUrgentWashPrice(item.prices?.urgent_wash ?? 0.8);
    setNewUrgentIronPrice(item.prices?.urgent_iron ?? 0.5);
    setItemBranchIds(item.branchIds && item.branchIds.length > 0 ? item.branchIds : branches.map((b) => b.id));
  };

  const filteredItems = serviceItems.filter((item) => {
    const matchesSearch =
      item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameAr.includes(searchQuery);
    const matchesCategory =
      selectedCategoryFilter === 'all' || item.categoryEn === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Create / Edit Item Form (5 COLS) */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Shirt className="w-5 h-5 text-indigo-600" />
            {editingItem ? t(language, 'editItem') : t(language, 'addItemToCatalog')}
          </h3>
          {editingItem && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setNewItemEn('');
                setNewItemAr('');
              }}
              className="text-xs text-rose-600 hover:underline font-semibold"
            >
              {language === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
            </button>
          )}
        </div>

        <form onSubmit={handleCreateOrUpdateItem} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'itemNameEn')} *</label>
              <input
                type="text"
                value={newItemEn}
                onChange={(e) => setNewItemEn(e.target.value)}
                placeholder="e.g. Mens Suit"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'itemNameAr')} *</label>
              <input
                type="text"
                value={newItemAr}
                onChange={(e) => setNewItemAr(e.target.value)}
                placeholder="مثال: بدلة رجالية"
                dir="rtl"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'category')}</label>
            <select
              value={newItemCategoryEn}
              onChange={(e) => {
                const selected = categories.find((c) => c.en === e.target.value);
                if (selected) {
                  setNewItemCategoryEn(selected.en);
                  setNewItemCategoryAr(selected.ar);
                }
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.en} value={c.en}>
                  {language === 'ar' ? c.ar : c.en}
                </option>
              ))}
            </select>
          </div>

          {/* Branch Availability Dropdown List (Full Branch Names Visible) */}
          <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <label className="block font-bold text-slate-800 text-xs">
                  🏢 {t(language, 'applyToBranches')} *
                </label>
                <p className="text-[10px] text-slate-500">
                  {t(language, 'applyToBranchesDesc')}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={selectAllItemBranches}
                  className="px-2 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer border border-indigo-100"
                >
                  {language === 'ar' ? 'الكل' : 'All'}
                </button>
                <button
                  type="button"
                  onClick={clearItemBranches}
                  className="px-2 py-0.5 text-[10px] font-bold text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-md transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'مسح' : 'Clear'}
                </button>
              </div>
            </div>

            {/* Dropdown Selector Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsItemBranchDropdownOpen(!isItemBranchDropdownOpen)}
                className="w-full flex items-center justify-between bg-white border-2 border-indigo-200 hover:border-indigo-400 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-semibold shadow-2xs transition-all cursor-pointer text-left rtl:text-right"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-sm">🏢</span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-extrabold text-slate-900 text-xs">
                      {itemBranchIds.length === 0 || itemBranchIds.length >= branches.length
                        ? (language === 'ar'
                            ? `متاح في جميع الفروع (${branches.length} فروع)`
                            : `Available in All Branches (${branches.length} branches)`)
                        : (language === 'ar'
                            ? `متاح في ${itemBranchIds.length} فروع من أصل ${branches.length}`
                            : `Available in ${itemBranchIds.length} of ${branches.length} branches`)}
                    </span>
                    {itemBranchIds.length > 0 && itemBranchIds.length < branches.length && (
                      <span className="text-[10px] text-indigo-600 font-medium truncate">
                        {branches
                          .filter((b) => itemBranchIds.includes(b.id))
                          .map((b) => (language === 'ar' ? b.nameAr : b.nameEn))
                          .join(' • ')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                    {itemBranchIds.length === 0 || itemBranchIds.length >= branches.length
                      ? (language === 'ar' ? 'الكل' : 'All')
                      : `${itemBranchIds.length}/${branches.length}`}
                  </span>
                  {isItemBranchDropdownOpen ? (
                    <ChevronUp className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </div>
              </button>

              {/* Dropdown Menu Popup with Full Name Visible */}
              {isItemBranchDropdownOpen && (
                <div className="mt-2 bg-white rounded-xl border-2 border-indigo-200 shadow-xl p-2.5 space-y-2 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 px-1 text-[11px] font-bold text-slate-700">
                    <span>{language === 'ar' ? 'قائمة الفروع الكاملة:' : 'Full Branch List:'}</span>
                    <span className="text-indigo-600 text-[10px]">
                      {itemBranchIds.length === 0 || itemBranchIds.length >= branches.length
                        ? (language === 'ar' ? 'جميع الفروع نشطة' : 'All Branches Active')
                        : `${itemBranchIds.length} ${language === 'ar' ? 'محدد' : 'selected'}`}
                    </span>
                  </div>

                  <div className="max-h-60 overflow-y-auto space-y-1.5 pr-0.5">
                    {/* Universal All Branches Option */}
                    <button
                      type="button"
                      onClick={selectAllItemBranches}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer text-left rtl:text-right ${
                        itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-2xs'
                          : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">🏢</span>
                        <div>
                          <div className="font-extrabold text-xs">
                            {language === 'ar' ? 'جميع الفروع (توفير عام)' : 'All Branches (Universal Availability)'}
                          </div>
                          <div className="text-[10px] text-slate-500 font-normal">
                            {language === 'ar'
                              ? `تفعيل في كافة الفروع (${availableBranches.length} فروع)`
                              : `Offer in all ${availableBranches.length} branches`}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                          itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length ? '✓' : ''}
                      </span>
                    </button>

                    {/* Individual Branches with Full Name */}
                    {availableBranches.map((branch) => {
                      const isSelected =
                        itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length
                          ? true
                          : itemBranchIds.includes(branch.id);
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => {
                            if (itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length) {
                              setItemBranchIds(availableBranches.filter((b) => b.id !== branch.id).map((b) => b.id));
                            } else {
                              toggleItemBranch(branch.id);
                            }
                          }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-xs transition-all cursor-pointer text-left rtl:text-right ${
                            isSelected
                              ? 'bg-indigo-50/90 border-indigo-300 text-indigo-950 font-bold shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <span className="text-base">📍</span>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 text-xs leading-tight whitespace-normal break-words">
                                {branch.nameEn} — {branch.nameAr}
                              </div>
                              {(branch.addressEn || branch.addressAr) && (
                                <div className="text-[10px] text-slate-500 font-normal mt-0.5 whitespace-normal break-words">
                                  {language === 'ar'
                                    ? branch.addressAr || branch.addressEn
                                    : branch.addressEn || branch.addressAr}
                                  {branch.phone ? ` • 📞 ${branch.phone}` : ''}
                                </div>
                              )}
                            </div>
                          </div>

                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ml-2 rtl:mr-2 rtl:ml-0 ${
                              isSelected ? 'bg-indigo-600 text-white shadow-xs' : 'border border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected ? '✓' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      {itemBranchIds.length === 0 || itemBranchIds.length >= availableBranches.length
                        ? `✓ ${t(language, 'allBranchesAvailable')}`
                        : `✓ ${itemBranchIds.length} / ${availableBranches.length} ${language === 'ar' ? 'فروع محددة' : 'branches selected'}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsItemBranchDropdownOpen(false)}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      {language === 'ar' ? 'إغلاق القائمة' : 'Close Dropdown'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'pricingType')}</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewPricingType('per_piece')}
                className={`py-2 px-3 rounded-xl border font-bold text-center transition-all ${
                  newPricingType === 'per_piece'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {t(language, 'perPiece')}
              </button>
              <button
                type="button"
                onClick={() => setNewPricingType('per_size')}
                className={`py-2 px-3 rounded-xl border font-bold text-center transition-all ${
                  newPricingType === 'per_size'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {t(language, 'perSize')} (m²)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'washIronPrice')}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={newWashIronPrice}
                onChange={(e) => setNewWashIronPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'dryCleanPrice')}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={newDryCleanPrice}
                onChange={(e) => setNewDryCleanPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'ironOnlyPrice')}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={newIronOnlyPrice}
                onChange={(e) => setNewIronOnlyPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'urgentWashPrice')}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={newUrgentWashPrice}
                onChange={(e) => setNewUrgentWashPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'urgentIronPrice')}</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={newUrgentIronPrice}
                onChange={(e) => setNewUrgentIronPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-2"
          >
            <Plus className="w-4 h-4" />
            {editingItem ? t(language, 'editItem') : t(language, 'addItemToCatalog')}
          </button>
        </form>
      </div>

      {/* Items Directory List (7 COLS) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900 text-base">
              {t(language, 'itemCatalogTitle')} ({filteredItems.length})
            </h3>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 rtl:right-3 rtl:left-auto" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'بحث عن قطعة...' : 'Search items...'}
                className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-1.5 text-xs text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setSelectedCategoryFilter('all')}
              className={`px-3 py-1 rounded-full font-bold transition-all shrink-0 ${
                selectedCategoryFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'الكل' : 'All'}
            </button>
            {categories.map((c) => (
              <button
                key={c.en}
                onClick={() => setSelectedCategoryFilter(c.en)}
                className={`px-3 py-1 rounded-full font-bold transition-all shrink-0 ${
                  selectedCategoryFilter === c.en
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? c.ar : c.en}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
            {language === 'ar' ? 'لا يوجد قطع مطابقة للبحث' : 'No items match your search.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs hover:border-indigo-200 transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      {language === 'ar' ? item.nameAr : item.nameEn}
                    </h4>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                      {language === 'ar' ? item.categoryAr : item.categoryEn}
                    </span>
                    {item.pricingType === 'per_size' && (
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-mono px-2 py-0.5 rounded-full font-bold">
                        m² Area
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {language === 'ar' ? item.nameEn : item.nameAr}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-2 text-slate-700 font-semibold text-[11px]">
                    <span className="bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                      Wash: <strong className="text-indigo-600">{formatPrice(item.prices?.wash_iron ?? item.washAndIronPrice ?? 0)}</strong>
                    </span>
                    <span className="bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                      DryClean: <strong className="text-indigo-600">{formatPrice(item.prices?.dry_clean ?? item.dryCleanPrice ?? 0)}</strong>
                    </span>
                    <span className="bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                      Iron: <strong className="text-indigo-600">{formatPrice(item.prices?.iron_only ?? item.ironOnlyPrice ?? 0)}</strong>
                    </span>
                  </div>

                  {/* Branch Availability Badges */}
                  <div className="flex flex-wrap items-center gap-1 mt-1.5">
                    {!item.branchIds || item.branchIds.length === 0 || item.branchIds.length >= branches.length ? (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold flex items-center gap-1">
                        🏢 {t(language, 'allBranchesAvailable')}
                      </span>
                    ) : (
                      item.branchIds.map((bId) => {
                        const b = branches.find((br) => br.id === bId);
                        return (
                          <span key={bId} className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold flex items-center gap-0.5">
                            📍 {b ? (language === 'ar' ? b.nameAr : b.nameEn) : bId}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStartEditItem(item)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-all cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemToDelete(item)}
                    className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ITEM DELETE CONFIRMATION MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'حذف القطعة من القائمة' : 'Delete Catalog Item'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'هل أنت متأكد من حذف هذه القطعة نهائياً؟' : 'Are you sure you want to delete this item?'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs font-bold text-slate-900">
              {language === 'ar' ? itemToDelete.nameAr : itemToDelete.nameEn} ({itemToDelete.nameEn})
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteServiceItem(itemToDelete.id);
                  setItemToDelete(null);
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
