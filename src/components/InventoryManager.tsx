import React, { useState, useMemo } from 'react';
import { useApp, getUserAssignedBranches } from '../context/AppContext';
import { t } from '../translations';
import { InventoryItem, Branch } from '../types';
import {
  PackageCheck,
  Search,
  Plus,
  Minus,
  AlertTriangle,
  Boxes,
  Trash2,
  Building2,
  Store,
  Layers,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRightLeft,
  X,
  Sparkles,
  Phone,
  MapPin,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

interface InventoryManagerProps {
  isCashierView?: boolean;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({ isCashierView }) => {
  const {
    language,
    inventory,
    branches,
    currentUser,
    addInventoryItem,
    updateInventoryQuantity,
    deleteInventoryItem,
  } = useApp();

  // Get strictly branches assigned to this user
  const availableBranches = useMemo(() => {
    return getUserAssignedBranches(currentUser, branches);
  }, [currentUser, branches]);

  const availableBranchIds = useMemo(() => availableBranches.map((b) => b.id), [availableBranches]);

  // Tab filter: 'all' (separated view) or specific branchId
  const [selectedBranchTab, setSelectedBranchTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyLowStock, setOnlyLowStock] = useState<boolean>(false);

  // Add Item Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newItemNameEn, setNewItemNameEn] = useState<string>('');
  const [newItemNameAr, setNewItemNameAr] = useState<string>('');
  const [newItemQuantity, setNewItemQuantity] = useState<number>(20);
  const [newItemUnit, setNewItemUnit] = useState<string>('Drums / برميل');
  const [newItemThreshold, setNewItemThreshold] = useState<number>(5);
  const [selectedTargetBranchIds, setSelectedTargetBranchIds] = useState<string[]>([]);

  // Transfer / Copy to another branch modal
  const [copyingItem, setCopyingItem] = useState<InventoryItem | null>(null);
  const [copyTargetBranchId, setCopyTargetBranchId] = useState<string>('');
  const [inventoryToDelete, setInventoryToDelete] = useState<InventoryItem | null>(null);

  // Quick unit presets
  const unitPresets = [
    { en: 'Drums', ar: 'برميل', label: 'Drums / برميل' },
    { en: 'Bags', ar: 'كيس', label: 'Bags / كيس' },
    { en: 'Boxes', ar: 'كرتون', label: 'Boxes / كرتون' },
    { en: 'Rolls', ar: 'رول', label: 'Rolls / رول' },
    { en: 'Bottles', ar: 'عبوة', label: 'Bottles / عبوة' },
    { en: 'Pcs', ar: 'حبة', label: 'Pcs / حبة' },
    { en: 'Kg', ar: 'كجم', label: 'Kg / كجم' },
  ];

  // Open add modal for a specific branch or default
  const openAddModalForBranch = (preselectedBranchId?: string) => {
    if (preselectedBranchId) {
      setSelectedTargetBranchIds([preselectedBranchId]);
    } else if (selectedBranchTab !== 'all' && availableBranchIds.includes(selectedBranchTab)) {
      setSelectedTargetBranchIds([selectedBranchTab]);
    } else {
      setSelectedTargetBranchIds(availableBranchIds.length > 0 ? [availableBranchIds[0]] : ['b1']);
    }
    setIsAddModalOpen(true);
  };

  const toggleTargetBranchId = (branchId: string) => {
    if (selectedTargetBranchIds.includes(branchId)) {
      if (selectedTargetBranchIds.length > 1) {
        setSelectedTargetBranchIds(selectedTargetBranchIds.filter((id) => id !== branchId));
      }
    } else {
      setSelectedTargetBranchIds([...selectedTargetBranchIds, branchId]);
    }
  };

  const selectAllTargetBranches = () => {
    setSelectedTargetBranchIds(availableBranchIds);
  };

  const handleCreateInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemNameEn.trim() || !newItemNameAr.trim()) return;

    const targetBranchList =
      selectedTargetBranchIds.length > 0
        ? selectedTargetBranchIds
        : availableBranchIds.length > 0
        ? [availableBranchIds[0]]
        : ['b1'];

    targetBranchList.forEach((bId) => {
      addInventoryItem({
        branchId: bId,
        nameEn: newItemNameEn.trim(),
        nameAr: newItemNameAr.trim(),
        quantity: Math.max(0, Number(newItemQuantity) || 0),
        unit: newItemUnit.trim() || 'Pcs',
        reorderThreshold: Math.max(1, Number(newItemThreshold) || 5),
      });
    });

    setNewItemNameEn('');
    setNewItemNameAr('');
    setNewItemQuantity(20);
    setNewItemThreshold(5);
    setIsAddModalOpen(false);

    alert(
      language === 'ar'
        ? `تمت إضافة المادة بنجاح إلى (${targetBranchList.length}) فرع`
        : `Supply item added successfully to ${targetBranchList.length} branch(es)`
    );
  };

  const handleCopyItemToBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copyingItem || !copyTargetBranchId) return;

    addInventoryItem({
      branchId: copyTargetBranchId,
      nameEn: copyingItem.nameEn,
      nameAr: copyingItem.nameAr,
      quantity: copyingItem.quantity,
      unit: copyingItem.unit,
      reorderThreshold: copyingItem.reorderThreshold,
    });

    const targetBranchObj = branches.find((b) => b.id === copyTargetBranchId);
    const targetBranchName = targetBranchObj
      ? language === 'ar'
        ? targetBranchObj.nameAr
        : targetBranchObj.nameEn
      : copyTargetBranchId;

    alert(
      language === 'ar'
        ? `تم نسخ مادة "${copyingItem.nameAr}" إلى ${targetBranchName} بنجاح`
        : `Copied "${copyingItem.nameEn}" to ${targetBranchName} successfully`
    );

    setCopyingItem(null);
    setCopyTargetBranchId('');
  };

  // Filter inventory items scoped to available branches
  const scopedInventory = useMemo(() => {
    return inventory.filter((item) => availableBranchIds.includes(item.branchId));
  }, [inventory, availableBranchIds]);

  // Overall metrics across all available branches
  const globalMetrics = useMemo(() => {
    const totalLines = scopedInventory.length;
    const totalUnits = scopedInventory.reduce((acc, item) => acc + item.quantity, 0);
    const lowStockAlerts = scopedInventory.filter((item) => item.quantity <= item.reorderThreshold).length;
    return { totalLines, totalUnits, lowStockAlerts };
  }, [scopedInventory]);

  // Branches to render based on current tab
  const branchesToRender = useMemo(() => {
    if (selectedBranchTab === 'all') {
      return availableBranches;
    }
    return availableBranches.filter((b) => b.id === selectedBranchTab);
  }, [availableBranches, selectedBranchTab]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* TOP HEADER & GLOBAL METRICS BAR */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 shadow-2xs">
                <Boxes className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {t(language, 'inventoryTitle')}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {language === 'ar'
                    ? 'إدارة وفصل مواد ومستلزمات الغسيل لكل فرع على حدة'
                    : 'Manage and separate laundry stock and supplies for each branch independently'}
                </p>
              </div>
            </div>
          </div>

          {/* Top Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openAddModalForBranch()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t(language, 'addInventoryItem')}
            </button>
          </div>
        </div>

        {/* Global Summary Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">
                {language === 'ar' ? 'الفروع المشمولة' : 'Monitored Branches'}
              </span>
              <span className="text-base font-black text-slate-900">
                {availableBranches.length} {language === 'ar' ? 'فروع' : 'Branches'}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">
                {language === 'ar' ? 'إجمالي أصناف المواد' : 'Total Supply Lines'}
              </span>
              <span className="text-base font-black text-slate-900">
                {globalMetrics.totalLines} {language === 'ar' ? 'مادة' : 'Items'}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">
                {t(language, 'totalUnitsInStock')}
              </span>
              <span className="text-base font-black text-slate-900">
                {globalMetrics.totalUnits} {language === 'ar' ? 'وحدة' : 'Units'}
              </span>
            </div>
          </div>

          <div
            className={`border rounded-2xl p-3.5 flex items-center gap-3 transition-all ${
              globalMetrics.lowStockAlerts > 0
                ? 'bg-rose-50 border-rose-200 text-rose-950'
                : 'bg-slate-50 border-slate-200/80 text-slate-900'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                globalMetrics.lowStockAlerts > 0
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] opacity-75 font-medium block">
                {t(language, 'lowStockBranchCount')}
              </span>
              <span className="text-base font-black">
                {globalMetrics.lowStockAlerts} {language === 'ar' ? 'تنبيه نقص' : 'Alerts'}
              </span>
            </div>
          </div>
        </div>

        {/* BRANCH NAVIGATION TABS & SEARCH/FILTER CONTROLS */}
        <div className="pt-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-t border-slate-100">
          {/* Branch Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setSelectedBranchTab('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                selectedBranchTab === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{t(language, 'allBranchesSeparated')}</span>
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] font-black ${
                  selectedBranchTab === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'
                }`}
              >
                {availableBranches.length}
              </span>
            </button>

            {availableBranches.map((branch) => {
              const branchSupplyItems = scopedInventory.filter((i) => i.branchId === branch.id);
              const branchLowStock = branchSupplyItems.filter((i) => i.quantity <= i.reorderThreshold).length;
              const isSelected = selectedBranchTab === branch.id;

              return (
                <button
                  key={branch.id}
                  onClick={() => setSelectedBranchTab(branch.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{language === 'ar' ? branch.nameAr : branch.nameEn}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[10px] font-black ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {branchSupplyItems.length}
                  </span>
                  {branchLowStock > 0 && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" title="Low stock alert" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Search & Low Stock Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 rtl:right-3 rtl:left-auto" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'بحث في المواد...' : 'Search supplies...'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 rtl:pr-8 rtl:pl-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 rtl:left-2.5 rtl:right-auto text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={() => setOnlyLowStock(!onlyLowStock)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                onlyLowStock
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {language === 'ar' ? 'نواقص فقط' : 'Low Stock Only'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* SEPARATED BRANCH SECTIONS LIST */}
      <div className="space-y-8">
        {branchesToRender.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-slate-500 text-xs">
            {language === 'ar' ? 'لا يوجد فروع مسندة لهذا الحساب.' : 'No branches assigned to this user.'}
          </div>
        ) : (
          branchesToRender.map((branch) => {
            const rawBranchItems = scopedInventory.filter((i) => i.branchId === branch.id);
            const filteredBranchItems = rawBranchItems.filter((item) => {
              const matchesSearch =
                !searchQuery.trim() ||
                item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.nameAr.includes(searchQuery);
              const matchesLowStock = !onlyLowStock || item.quantity <= item.reorderThreshold;
              return matchesSearch && matchesLowStock;
            });

            const branchLowStockCount = rawBranchItems.filter((i) => i.quantity <= i.reorderThreshold).length;
            const branchTotalUnits = rawBranchItems.reduce((sum, item) => sum + item.quantity, 0);

            return (
              <div
                key={branch.id}
                id={`inventory-branch-section-${branch.id}`}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/90 space-y-5 transition-all hover:border-slate-300"
              >
                {/* BRANCH HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900">
                          {language === 'ar' ? branch.nameAr : branch.nameEn}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">
                          {branch.id}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                        {(branch.addressAr || branch.addressEn) && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {language === 'ar' ? branch.addressAr : branch.addressEn}
                          </span>
                        )}
                        {branch.phone && (
                          <span className="flex items-center gap-1 font-mono text-[11px]">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {branch.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Branch Metrics & Quick Add */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                      <Layers className="w-3.5 h-3.5 text-slate-500" />
                      {rawBranchItems.length} {t(language, 'totalBranchSupplies')}
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                      <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {branchTotalUnits} {language === 'ar' ? 'وحدة متوفرة' : 'Units'}
                    </span>

                    {branchLowStockCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        {branchLowStockCount} {t(language, 'lowStockWarning')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-50 text-slate-500 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        {language === 'ar' ? 'المخزون ممتاز' : 'Healthy'}
                      </span>
                    )}

                    <button
                      onClick={() => openAddModalForBranch(branch.id)}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t(language, 'addItemToBranch')}
                    </button>
                  </div>
                </div>

                {/* BRANCH ITEMS GRID */}
                {filteredBranchItems.length === 0 ? (
                  <div className="bg-slate-50/70 rounded-2xl p-8 text-center border border-dashed border-slate-200 space-y-3">
                    <p className="text-xs text-slate-500 font-medium">
                      {searchQuery || onlyLowStock
                        ? language === 'ar'
                          ? 'لا توجد مواد مطابقة لشروط البحث في هذا الفرع'
                          : 'No supplies match your search filters in this branch.'
                        : t(language, 'noItemsInThisBranch')}
                    </p>
                    {!searchQuery && !onlyLowStock && (
                      <button
                        onClick={() => openAddModalForBranch(branch.id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        {t(language, 'addFirstSupplyItem')}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredBranchItems.map((item) => {
                      const isLow = item.quantity <= item.reorderThreshold;
                      const stockPercentage = Math.min(
                        100,
                        Math.round((item.quantity / Math.max(item.reorderThreshold * 2.5, 1)) * 100)
                      );

                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl p-4.5 border transition-all space-y-3 relative group ${
                            isLow
                              ? 'bg-rose-50/40 border-rose-300 shadow-2xs'
                              : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                          }`}
                        >
                          {/* Item Title & Low Alert Badge */}
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-extrabold text-slate-900 text-sm leading-snug">
                                {language === 'ar' ? item.nameAr : item.nameEn}
                              </h4>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {language === 'ar' ? item.nameEn : item.nameAr}
                              </p>
                            </div>

                            {isLow ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black shrink-0 border border-rose-200">
                                <AlertTriangle className="w-3 h-3" />
                                {language === 'ar' ? 'ناقص' : 'Low'}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" />
                                {language === 'ar' ? 'متوفر' : 'In Stock'}
                              </span>
                            )}
                          </div>

                          {/* Stock Health Bar & Reorder Info */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                              <span>
                                {t(language, 'reorderLevel')}: <strong className="text-slate-700 font-bold">{item.reorderThreshold} {item.unit}</strong>
                              </span>
                              <span className="text-[9px] text-slate-400">
                                {item.lastUpdated ? `🕒 ${item.lastUpdated}` : ''}
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isLow ? 'bg-rose-500' : stockPercentage < 60 ? 'bg-amber-500' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${Math.max(5, stockPercentage)}%` }}
                              />
                            </div>
                          </div>

                          {/* Quantity Live Controller Box */}
                          <div className="flex items-center justify-between bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/80">
                            <div>
                              <span className="text-[10px] text-slate-500 block font-medium">
                                {t(language, 'itemQuantity')}
                              </span>
                              <div className="flex items-baseline gap-1">
                                <strong className={`text-xl font-black ${isLow ? 'text-rose-700' : 'text-slate-900'}`}>
                                  {item.quantity}
                                </strong>
                                <span className="text-[10px] text-slate-500 font-medium truncate max-w-[80px]">
                                  {item.unit}
                                </span>
                              </div>
                            </div>

                            {/* Quick + / - Buttons */}
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateInventoryQuantity(item.id, -1)}
                                className="w-7 h-7 bg-white hover:bg-slate-200 text-slate-800 font-black rounded-lg flex items-center justify-center border border-slate-200 shadow-2xs transition-colors cursor-pointer"
                                title="Reduce stock by 1"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => updateInventoryQuantity(item.id, 1)}
                                className="w-7 h-7 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-lg flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                                title="Add stock by 1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Footer Actions: Copy to other branch & Delete */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setCopyingItem(item);
                                const otherBranches = availableBranches.filter((b) => b.id !== item.branchId);
                                setCopyTargetBranchId(otherBranches[0]?.id || '');
                              }}
                              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ArrowRightLeft className="w-3 h-3" />
                              {language === 'ar' ? 'نسخ لفرع آخر' : 'Copy to Branch'}
                            </button>

                            <button
                              type="button"
                              onClick={() => setInventoryToDelete(item)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ADD INVENTORY ITEM MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {t(language, 'addInventoryItem')}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {language === 'ar' ? 'إضافة مادة جديدة وتحديد الفروع المخصصة' : 'Add new item and select branches to stock'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInventoryItem} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  {language === 'ar' ? 'اسم المادة (إنجليزي)' : 'Item Name (English)'} *
                </label>
                <input
                  type="text"
                  value={newItemNameEn}
                  onChange={(e) => setNewItemNameEn(e.target.value)}
                  placeholder="e.g. Concentrated Laundry Liquid 20L"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  {language === 'ar' ? 'اسم المادة (عربي)' : 'Item Name (Arabic)'} *
                </label>
                <input
                  type="text"
                  value={newItemNameAr}
                  onChange={(e) => setNewItemNameAr(e.target.value)}
                  placeholder="مثال: سائل غسيل ملابس مركز 20 لتر"
                  dir="rtl"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 font-medium"
                  required
                />
              </div>

              {/* BRANCH SELECTION CHECKBOXES */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-800 text-xs">
                    🏢 {t(language, 'applyToBranches')} *
                  </label>
                  <button
                    type="button"
                    onClick={selectAllTargetBranches}
                    className="text-[10px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                  >
                    {language === 'ar' ? 'تحديد كافة الفروع' : 'Select All Branches'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {availableBranches.map((b) => {
                    const isSelected = selectedTargetBranchIds.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleTargetBranchId(b.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Store className="w-3 h-3" />
                        <span>{language === 'ar' ? b.nameAr : b.nameEn}</span>
                        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                          isSelected ? 'bg-white text-indigo-600 font-bold' : 'border border-slate-300'
                        }`}>
                          {isSelected ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* QUANTITY & UNIT PRESETS */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {t(language, 'itemQuantity')} *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newItemQuantity}
                    onChange={(e) => setNewItemQuantity(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold text-base focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {t(language, 'unit')} *
                  </label>
                  <input
                    type="text"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    placeholder="e.g. Drums, Boxes, Rolls"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Unit Presets Buttons */}
              <div>
                <span className="text-[10px] text-slate-500 block mb-1">
                  {language === 'ar' ? 'خيارات سريعة للوحدة:' : 'Quick unit presets:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {unitPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNewItemUnit(preset.label)}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
                        newItemUnit === preset.label
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* REORDER LEVEL */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  {t(language, 'reorderLevel')} *
                </label>
                <input
                  type="number"
                  min="1"
                  value={newItemThreshold}
                  onChange={(e) => setNewItemThreshold(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:outline-none focus:border-indigo-500"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {language === 'ar'
                    ? 'سيظهر تنبيه تلقائي عند وصول رصيد المادة لهذا الحد أو أقل'
                    : 'Low stock warning triggers automatically when item quantity is at or below this level'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all"
                >
                  {t(language, 'addInventoryItem')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COPY TO OTHER BRANCH MODAL */}
      {copyingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {language === 'ar' ? 'نسخ المادة لفرع آخر' : 'Copy Item to Another Branch'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {language === 'ar' ? copyingItem.nameAr : copyingItem.nameEn}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCopyingItem(null)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCopyItemToBranch} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  {language === 'ar' ? 'اختر الفرع الهدف:' : 'Select Target Branch:'}
                </label>
                <div className="space-y-2">
                  {availableBranches
                    .filter((b) => b.id !== copyingItem.branchId)
                    .map((branch) => {
                      const isSelected = copyTargetBranchId === branch.id;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => setCopyTargetBranchId(branch.id)}
                          className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-950 shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-indigo-600" />
                            <span>{language === 'ar' ? branch.nameAr : branch.nameEn}</span>
                          </div>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                            isSelected ? 'bg-indigo-600 text-white font-bold' : 'border border-slate-300'
                          }`}>
                            {isSelected ? '✓' : ''}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block text-[11px]">
                  {language === 'ar' ? 'تفاصيل المادة المنقولة:' : 'Item specifications:'}
                </span>
                <p className="text-[11px]">
                  {language === 'ar' ? 'الكمية الأولية:' : 'Initial Quantity:'} {copyingItem.quantity} {copyingItem.unit}
                </p>
                <p className="text-[11px]">
                  {language === 'ar' ? 'حد إعادة الطلب:' : 'Reorder Alert:'} {copyingItem.reorderThreshold} {copyingItem.unit}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCopyingItem(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  disabled={!copyTargetBranchId}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'نسخ المادة' : 'Copy Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVENTORY DELETE CONFIRMATION MODAL */}
      {inventoryToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'حذف مادة المخزون' : 'Delete Inventory Item'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'هل أنت متأكد من حذف هذه المادة من الفرع؟' : 'Are you sure you want to delete this inventory item?'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs font-bold text-slate-900">
              {language === 'ar' ? inventoryToDelete.nameAr : inventoryToDelete.nameEn} ({inventoryToDelete.quantity} {inventoryToDelete.unit})
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInventoryToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteInventoryItem(inventoryToDelete.id);
                  setInventoryToDelete(null);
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
