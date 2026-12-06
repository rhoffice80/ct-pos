import React, { useState, useEffect } from 'react';
import { useApp, getUserAssignedBranches } from '../../context/AppContext';
import { t } from '../../translations';
import { CashierDashboard } from '../Cashier/CashierDashboard';
import { InteractiveReports } from './InteractiveReports';
import { CashierPermissionsModal } from '../CashierPermissionsModal';
import { ThemeBrandingSettings } from './ThemeBrandingSettings';
import { ActiveBranchDropdown } from '../ActiveBranchDropdown';
import { InventoryManager } from '../InventoryManager';
import { ClientsManager } from '../ClientsManager';
import {
  ServiceItem,
  User,
  Branch,
  CashierPermissions,
  InventoryItem,
  PromoCode,
  ClientProfile,
  PricingType,
} from '../../types';
import {
  Building2,
  Users,
  Shirt,
  TrendingUp,
  PackageCheck,
  Plus,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  AlertTriangle,
  BarChart3,
  DollarSign,
  Layers,
  Sparkles,
  Ticket,
  Percent,
  UserCheck,
  Tag,
  Search,
  CheckCircle2,
  XCircle,
  Calendar,
  ShoppingBag,
  Store,
  Settings,
  Calculator,
  Check,
  SlidersHorizontal,
  Receipt,
  HelpCircle,
  Shield,
  Palette,
  CheckSquare,
  Square,
  Filter,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    language,
    currentUser,
    users,
    branches,
    serviceItems,
    orders,
    inventory,
    promoCodes,
    clientProfiles,
    taxSettings,
    updateTaxSettings,
    createUser,
    updateUser,
    deleteUser,
    toggleUserBlock,
    updateCashierPermissions,
    addServiceItem,
    updateServiceItem,
    deleteServiceItem,
    updateInventoryQty,
    addInventoryItem,
    createBranch,
    updateBranch,
    createPromoCode,
    updatePromoCode,
    deletePromoCode,
    togglePromoCodeStatus,
    createOrUpdateClientProfile,
    deleteClientProfile,
    activeBranding,
    activeBranchIds,
    setActiveBranchIds,
    toggleActiveBranchId,
    selectAllActiveBranches,
    formatPrice,
    activeCurrencySymbol,
    activeCurrency,
  } = useApp();

  if (currentUser?.role !== 'admin' && currentUser?.role !== 'owner') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center max-w-md mx-auto my-12 text-rose-800 space-y-2">
        <h3 className="font-bold text-lg">Access Denied / غير مصرح بالدخول</h3>
        <p className="text-xs text-rose-600">
          {language === 'ar'
            ? 'هذه اللوحة مخصصة فقط لمدراء الفروع (Admin)'
            : 'This dashboard is restricted strictly to Admin accounts.'}
        </p>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<'stats' | 'pos' | 'cashiers' | 'promos' | 'clients' | 'catalog' | 'inventory' | 'branches' | 'theme' | 'settings'>('stats');

  // Filter branches strictly assigned to this admin
  const adminBranches = getUserAssignedBranches(currentUser, branches);

  const adminBranchIds = adminBranches.map((b) => b.id);

  // Active branches selected globally via the Active Branch multi-selector, scoped to this admin's branches
  const selectedBranchIds = activeBranchIds.filter((id) => adminBranches.some((b) => b.id === id));
  // If none matched, fallback to all admin branches
  const effectiveBranchIds = selectedBranchIds.length > 0 ? selectedBranchIds : adminBranchIds;

  // Toggle single branch in selection
  const handleToggleBranch = (branchId: string) => {
    toggleActiveBranchId(branchId);
  };

  // Select all managed branches
  const handleSelectAllBranches = () => {
    selectAllActiveBranches();
  };

  // Deselect all
  const handleClearBranches = () => {
    if (adminBranches.length > 0) {
      setActiveBranchIds([adminBranches[0].id]);
    }
  };

  // Solo select a single branch
  const handleSelectOnlyBranch = (branchId: string) => {
    setActiveBranchIds([branchId]);
  };

  // Cashiers managed by this admin (cashiers created by this admin or assigned to their company/branches)
  const adminCashiers = users.filter((u) => {
    if (u.role !== 'cashier') return false;

    // Explicit check: created by this admin
    if (u.createdBy && u.createdBy === currentUser.id) return true;

    if (currentUser.companyId && u.companyId) {
      if (u.companyId === currentUser.companyId) return true;
    }

    if (currentUser.companyName && u.companyName) {
      if (u.companyName === currentUser.companyName) return true;
    }

    if (u.branchIds && u.branchIds.some((bId) => adminBranchIds.includes(bId))) {
      return true;
    }

    return false;
  });

  // Filter cashiers by selected branches
  const visibleCashiers = adminCashiers.filter((u) => {
    if (!u.branchIds || u.branchIds.length === 0) return true;
    return u.branchIds.some((bId) => selectedBranchIds.includes(bId));
  });

  // Filter inventory items by selected branches
  const visibleInventory = inventory.filter((inv) => selectedBranchIds.includes(inv.branchId));

  // Orders for this admin's selected branches
  const adminOrders = orders.filter((o) => selectedBranchIds.includes(o.branchId));

  // Financial Stats calculated from selected branches
  const totalRevenue = adminOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  const totalOrdersCount = adminOrders.length;
  const pendingOrdersCount = adminOrders.filter((o) => o.status === 'received' || o.status === 'in_progress').length;
  const readyOrdersCount = adminOrders.filter((o) => o.status === 'ready').length;

  // --- STATE FOR CREATING CASHIER ---
  const [newCashierName, setNewCashierName] = useState('');
  const [newCashierUsername, setNewCashierUsername] = useState('');
  const [newCashierPassword, setNewCashierPassword] = useState('');
  const [newCashierEmail, setNewCashierEmail] = useState('');
  const [newCashierPhone, setNewCashierPhone] = useState('');
  const [newCashierBranch, setNewCashierBranch] = useState(adminBranchIds[0] || 'b1');

  useEffect(() => {
    if (adminBranchIds.length > 0 && !adminBranchIds.includes(newCashierBranch)) {
      setNewCashierBranch(adminBranchIds[0]);
    }
  }, [adminBranchIds, newCashierBranch]);

  const [newCashierPreset, setNewCashierPreset] = useState<'standard' | 'full' | 'inventory_lead' | 'restricted' | 'custom'>('standard');
  const [newCashierPermissions, setNewCashierPermissions] = useState<CashierPermissions>({
    canIssueDiscounts: true,
    canCancelOrders: false,
    canEditReadyOrders: true,
    canViewDailySummary: true,
    canCreatePromoCodes: false,
    canAddItems: false,
    canManageInventory: false,
    canManageClients: true,
  });

  // State for permissions modal
  const [selectedCashierForModal, setSelectedCashierForModal] = useState<User | null>(null);

  const applyNewCashierPreset = (preset: 'standard' | 'full' | 'inventory_lead' | 'restricted') => {
    setNewCashierPreset(preset);
    if (preset === 'full') {
      setNewCashierPermissions({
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
      setNewCashierPermissions({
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
      setNewCashierPermissions({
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
      setNewCashierPermissions({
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

  // --- STATE FOR EDITING CASHIER ---
  const [editingCashier, setEditingCashier] = useState<User | null>(null);
  const [editCashierName, setEditCashierName] = useState('');
  const [editCashierUsername, setEditCashierUsername] = useState('');
  const [editCashierPassword, setEditCashierPassword] = useState('');
  const [editCashierEmail, setEditCashierEmail] = useState('');
  const [editCashierPhone, setEditCashierPhone] = useState('');
  const [editCashierBranch, setEditCashierBranch] = useState('');

  const handleCreateCashier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCashierName.trim() || !newCashierUsername.trim() || !newCashierPassword.trim()) return;

    createUser({
      name: newCashierName.trim(),
      username: newCashierUsername.trim().toLowerCase(),
      password: newCashierPassword.trim(),
      email: newCashierEmail.trim() || undefined,
      phone: newCashierPhone.trim() || '+968 91 000 000',
      role: 'cashier',
      currency: currentUser.currency,
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      createdBy: currentUser.id,
      branchIds: [newCashierBranch],
      cashierPermissions: { ...newCashierPermissions },
    });

    setNewCashierName('');
    setNewCashierUsername('');
    setNewCashierPassword('');
    setNewCashierEmail('');
    setNewCashierPhone('');
    alert(language === 'ar' ? 'تم إنشاء حساب الكاشير وتعيين صلاحياته بنجاح' : 'Cashier account & permissions created successfully');
  };

  const handleStartEditCashier = (cashier: User) => {
    setEditingCashier(cashier);
    setEditCashierName(cashier.name);
    setEditCashierUsername(cashier.username);
    setEditCashierPassword(cashier.password || '');
    setEditCashierEmail(cashier.email || '');
    setEditCashierPhone(cashier.phone || '');
    setEditCashierBranch(cashier.branchIds?.[0] || adminBranchIds[0] || 'b1');
  };

  const handleSaveCashierEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCashier || !editCashierName.trim() || !editCashierUsername.trim()) return;

    updateUser({
      ...editingCashier,
      name: editCashierName.trim(),
      username: editCashierUsername.trim().toLowerCase(),
      password: editCashierPassword.trim() || editingCashier.password,
      email: editCashierEmail.trim() || undefined,
      phone: editCashierPhone.trim() || '+968 91 000 000',
      currency: currentUser.currency || editingCashier.currency,
      companyId: editingCashier.companyId || currentUser.companyId,
      companyName: editingCashier.companyName || currentUser.companyName,
      branchIds: [editCashierBranch],
    });

    setEditingCashier(null);
    alert(language === 'ar' ? 'تم تحديث بيانات الكاشير بنجاح' : 'Cashier user details updated successfully');
  };

  // --- STATE FOR CATALOG ITEM EDIT / ADD ---
  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);
  const [newItemEn, setNewItemEn] = useState('');
  const [newItemAr, setNewItemAr] = useState('');
  const [newItemCatEn, setNewItemCatEn] = useState('Casual Wear');
  const [newItemCatAr, setNewItemCatAr] = useState('ملابس يومية');
  const [pricingType, setPricingType] = useState<PricingType>('per_piece');
  const [washPrice, setWashPrice] = useState<number>(0.8);
  const [dryPrice, setDryPrice] = useState<number>(1.2);
  const [ironPrice, setIronPrice] = useState<number>(0.4);
  const [urgentWashPrice, setUrgentWashPrice] = useState<number>(1.5);
  const [urgentIronPrice, setUrgentIronPrice] = useState<number>(0.8);
  const [itemBranchIds, setItemBranchIds] = useState<string[]>([]);
  const [isItemBranchDropdownOpen, setIsItemBranchDropdownOpen] = useState(false);

  const toggleItemBranch = (branchId: string) => {
    if (itemBranchIds.includes(branchId)) {
      setItemBranchIds(itemBranchIds.filter((id) => id !== branchId));
    } else {
      setItemBranchIds([...itemBranchIds, branchId]);
    }
  };

  const selectAllItemBranches = () => {
    setItemBranchIds(adminBranches.map((b) => b.id));
  };

  const clearItemBranches = () => {
    setItemBranchIds([]);
  };

  const handleSaveCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemEn.trim() || !newItemAr.trim()) return;

    const finalBranchIds =
      itemBranchIds.length > 0 && itemBranchIds.length < adminBranches.length
        ? itemBranchIds
        : undefined; // undefined = available to all branches

    if (editingItem) {
      updateServiceItem({
        ...editingItem,
        nameEn: newItemEn.trim(),
        nameAr: newItemAr.trim(),
        categoryEn: newItemCatEn,
        categoryAr: newItemCatAr,
        pricingType,
        branchIds: finalBranchIds,
        prices: {
          wash_iron: washPrice,
          dry_clean: dryPrice,
          iron_only: ironPrice,
          urgent_wash: urgentWashPrice,
          urgent_iron: urgentIronPrice,
        },
      });
      setEditingItem(null);
    } else {
      addServiceItem({
        nameEn: newItemEn.trim(),
        nameAr: newItemAr.trim(),
        categoryEn: newItemCatEn,
        categoryAr: newItemCatAr,
        pricingType,
        branchIds: finalBranchIds,
        prices: {
          wash_iron: washPrice,
          dry_clean: dryPrice,
          iron_only: ironPrice,
          urgent_wash: urgentWashPrice,
          urgent_iron: urgentIronPrice,
        },
      });
    }

    setNewItemEn('');
    setNewItemAr('');
    setItemBranchIds([]);
    setPricingType('per_piece');
  };

  // --- STATE FOR ADDING INVENTORY ITEM ---
  const [isAddInvOpen, setIsAddInvOpen] = useState(false);
  const [invNameEn, setInvNameEn] = useState('');
  const [invNameAr, setInvNameAr] = useState('');
  const [invBranchIds, setInvBranchIds] = useState<string[]>([adminBranchIds[0] || 'b1']);
  const [invQty, setInvQty] = useState<number>(10);
  const [invUnit, setInvUnit] = useState('Drums');
  const [invReorder, setInvReorder] = useState<number>(3);

  const toggleInvBranch = (branchId: string) => {
    if (invBranchIds.includes(branchId)) {
      if (invBranchIds.length > 1) {
        setInvBranchIds(invBranchIds.filter((id) => id !== branchId));
      }
    } else {
      setInvBranchIds([...invBranchIds, branchId]);
    }
  };

  const selectAllInvBranches = () => {
    setInvBranchIds(adminBranches.map((b) => b.id));
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invNameEn.trim() || !invNameAr.trim()) return;

    const targetBranches = invBranchIds.length > 0 ? invBranchIds : [adminBranches[0]?.id || 'b1'];
    targetBranches.forEach((bId) => {
      addInventoryItem({
        branchId: bId,
        nameEn: invNameEn.trim(),
        nameAr: invNameAr.trim(),
        quantity: Number(invQty),
        unit: invUnit,
        reorderThreshold: Number(invReorder),
      });
    });

    setInvNameEn('');
    setInvNameAr('');
    setIsAddInvOpen(false);
    alert(
      language === 'ar'
        ? `تمت إضافة المادة إلى المخزون في (${targetBranches.length}) فرع بنجاح`
        : `Inventory item added to ${targetBranches.length} branch(es) successfully`
    );
  };

  // --- STATE FOR NEW & EDIT BRANCH ---
  const [branchNameEn, setBranchNameEn] = useState('');
  const [branchNameAr, setBranchNameAr] = useState('');
  const [branchPhone, setBranchPhone] = useState('');
  const [branchVat, setBranchVat] = useState('');

  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [editBranchNameEn, setEditBranchNameEn] = useState('');
  const [editBranchNameAr, setEditBranchNameAr] = useState('');
  const [editBranchAddressEn, setEditBranchAddressEn] = useState('');
  const [editBranchAddressAr, setEditBranchAddressAr] = useState('');
  const [editBranchPhone, setEditBranchPhone] = useState('');
  const [editBranchVat, setEditBranchVat] = useState('');
  const [editBranchIsActive, setEditBranchIsActive] = useState(true);

  const handleStartEditBranch = (branch: Branch) => {
    setEditingBranch(branch);
    setEditBranchNameEn(branch.nameEn);
    setEditBranchNameAr(branch.nameAr);
    setEditBranchAddressEn(branch.addressEn || '');
    setEditBranchAddressAr(branch.addressAr || '');
    setEditBranchPhone(branch.phone || '');
    setEditBranchVat(branch.taxNumber || '');
    setEditBranchIsActive(branch.isActive);
  };

  const handleSaveBranchEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch || !editBranchNameEn.trim() || !editBranchNameAr.trim()) return;

    updateBranch({
      ...editingBranch,
      nameEn: editBranchNameEn.trim(),
      nameAr: editBranchNameAr.trim(),
      addressEn: editBranchAddressEn.trim() || 'Muscat, Sultanate of Oman',
      addressAr: editBranchAddressAr.trim() || 'مسقط، سلطنة عمان',
      phone: editBranchPhone.trim() || '+968 24 123 456',
      taxNumber: editBranchVat.trim() || 'OM1100223344',
      isActive: editBranchIsActive,
    });

    setEditingBranch(null);
    alert(language === 'ar' ? 'تم تحديث بيانات الفرع بنجاح' : 'Branch details updated successfully');
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchNameEn.trim() || !branchNameAr.trim()) return;

    const maxLimit = currentUser.maxBranchesLimit;
    const isLimited = currentUser.role === 'admin' && typeof maxLimit === 'number' && maxLimit > 0;
    if (isLimited && adminBranches.length >= maxLimit) {
      alert(
        language === 'ar'
          ? `عذراً، لقد وصلت إلى الحد الأقصى المسموح به لإنشاء الفروع (${maxLimit} فروع) والمحدد من قِبل المالك العام. يرجى التواصل مع المالك لترقية الحد المسموح.`
          : `Branch quota limit reached (${maxLimit} branches max). You have reached the maximum allowed branches assigned by the owner. Please contact the owner to increase your limit.`
      );
      return;
    }

    createBranch({
      companyId: currentUser.companyId,
      createdBy: currentUser.id,
      nameEn: branchNameEn.trim(),
      nameAr: branchNameAr.trim(),
      addressEn: 'Muscat, Sultanate of Oman',
      addressAr: 'مسقط، سلطنة عمان',
      phone: branchPhone.trim() || '+968 24 123 456',
      taxNumber: branchVat.trim() || 'OM1100223344',
    });

    setBranchNameEn('');
    setBranchNameAr('');
    setBranchPhone('');
    setBranchVat('');
    alert(language === 'ar' ? 'تمت إضافة الفرع بنجاح' : 'New branch created successfully');
  };

  // --- PROMO CODES STATE & HANDLERS ---
  const [promoCodeString, setPromoCodeString] = useState('');
  const [promoType, setPromoType] = useState<'percentage' | 'fixed'>('percentage');
  const [promoValue, setPromoValue] = useState<number>(10);
  const [promoMinOrder, setPromoMinOrder] = useState<number>(0);
  const [promoMaxDiscount, setPromoMaxDiscount] = useState<number>(0);
  const [promoExpiry, setPromoExpiry] = useState<string>('2026-12-31');
  const [promoSearchQuery, setPromoSearchQuery] = useState('');
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);

  const adminPromos = promoCodes.filter((p) => {
    if (!currentUser.companyId) return true;
    return !p.companyId || p.companyId === currentUser.companyId;
  });

  const filteredPromos = adminPromos.filter((p) =>
    p.code.toLowerCase().includes(promoSearchQuery.toLowerCase())
  );

  const handleCreatePromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeString.trim() || promoValue <= 0) return;

    createPromoCode({
      code: promoCodeString.trim().toUpperCase(),
      type: promoType,
      value: Number(promoValue),
      minOrderAmount: Number(promoMinOrder) > 0 ? Number(promoMinOrder) : undefined,
      maxDiscountAmount: Number(promoMaxDiscount) > 0 ? Number(promoMaxDiscount) : undefined,
      companyId: currentUser.companyId,
      expiresAt: promoExpiry || undefined,
      isActive: true,
    });

    setPromoCodeString('');
    setPromoValue(10);
    setPromoMinOrder(0);
    setPromoMaxDiscount(0);
    alert(language === 'ar' ? 'تم إنشاء كود الخصم بنجاح' : 'Promo code created successfully');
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
      value: Number(promoValue),
      minOrderAmount: Number(promoMinOrder) > 0 ? Number(promoMinOrder) : undefined,
      maxDiscountAmount: Number(promoMaxDiscount) > 0 ? Number(promoMaxDiscount) : undefined,
      expiresAt: promoExpiry || undefined,
    });

    setEditingPromo(null);
    setPromoCodeString('');
    setPromoValue(10);
    alert(language === 'ar' ? 'تم تحديث كود الخصم بنجاح' : 'Promo code updated successfully');
  };

  // --- CLIENT SPECIFIC DISCOUNTS STATE & HANDLERS ---
  const [clientNameInput, setClientNameInput] = useState('');
  const [clientPhoneInput, setClientPhoneInput] = useState('');
  const [clientEmailInput, setClientEmailInput] = useState('');
  const [clientDiscountPercentInput, setClientDiscountPercentInput] = useState<number>(10);
  const [clientNotesInput, setClientNotesInput] = useState('');
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);

  const handleClientPhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    setClientPhoneInput(rawVal);

    if (editingClient) return;

    const cleanInput = rawVal.trim().replace(/\D/g, '');
    if (!cleanInput || cleanInput.length < 3) return;

    const matchedP = clientProfiles.find(
      (cp) => cp.phone.replace(/\D/g, '') === cleanInput || cp.phone.trim() === rawVal.trim()
    );
    if (matchedP && matchedP.name) {
      setClientNameInput(matchedP.name);
      return;
    }

    const matchedO = orders.find(
      (o) => (o.clientPhone.replace(/\D/g, '') === cleanInput || o.clientPhone.trim() === rawVal.trim()) && o.clientName?.trim()
    );
    if (matchedO && matchedO.clientName) {
      setClientNameInput(matchedO.clientName);
      return;
    }
  };

  const adminClientProfiles = clientProfiles.filter((c) => {
    if (!currentUser.companyId) return true;
    return !c.companyId || c.companyId === currentUser.companyId;
  });

  const filteredClients = adminClientProfiles.filter(
    (c) =>
      c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) ||
      c.phone.includes(clientSearchQuery)
  );

  const handleSaveClientProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientNameInput.trim() || !clientPhoneInput.trim()) return;

    createOrUpdateClientProfile({
      id: editingClient?.id,
      name: clientNameInput.trim(),
      phone: clientPhoneInput.trim(),
      email: clientEmailInput.trim() || undefined,
      companyId: currentUser.companyId,
      discountPercent: Number(clientDiscountPercentInput),
      notes: clientNotesInput.trim() || undefined,
    });

    setEditingClient(null);
    setClientNameInput('');
    setClientPhoneInput('');
    setClientEmailInput('');
    setClientDiscountPercentInput(10);
    setClientNotesInput('');
    alert(
      language === 'ar'
        ? 'تم تحديد نسبة الخصم للعميل بنجاح'
        : 'Client specific discount saved successfully'
    );
  };

  const handleStartEditClient = (client: ClientProfile) => {
    setEditingClient(client);
    setClientNameInput(client.name);
    setClientPhoneInput(client.phone);
    setClientEmailInput(client.email || '');
    setClientDiscountPercentInput(client.discountPercent);
    setClientNotesInput(client.notes || '');
  };

  // --- STATE FOR TAX & VAT SETTINGS ---
  const [vatEnabled, setVatEnabled] = useState<boolean>(taxSettings?.isVatEnabled ?? true);
  const [vatPercentage, setVatPercentage] = useState<number>(taxSettings?.vatPercentage ?? 5);
  const [vatNumber, setVatNumber] = useState<string>(taxSettings?.vatNumber || 'OM1100223344');
  const [taxInclusive, setTaxInclusive] = useState<boolean>(taxSettings?.taxInclusive ?? false);
  const [customReceiptNote, setCustomReceiptNote] = useState<string>(taxSettings?.customReceiptNote || '');
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<boolean>(false);
  const [previewTestAmount, setPreviewTestAmount] = useState<number>(10);

  useEffect(() => {
    if (taxSettings) {
      setVatEnabled(taxSettings.isVatEnabled ?? true);
      setVatPercentage(taxSettings.vatPercentage ?? 5);
      setVatNumber(taxSettings.vatNumber || 'OM1100223344');
      setTaxInclusive(taxSettings.taxInclusive ?? false);
      setCustomReceiptNote(taxSettings.customReceiptNote || '');
    }
  }, [taxSettings]);

  const handleSaveTaxSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const rateNum = Number(vatPercentage);
    updateTaxSettings({
      isVatEnabled: vatEnabled,
      vatPercentage: !isNaN(rateNum) && rateNum >= 0 ? rateNum : 0,
      vatNumber: vatNumber.trim(),
      taxInclusive,
      customReceiptNote: customReceiptNote.trim(),
    });
    setSaveSuccessNotice(true);
    setTimeout(() => setSaveSuccessNotice(false), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Admin Header Title */}
      <div
        className="rounded-2xl p-6 text-white shadow-lg flex flex-wrap items-center justify-between gap-4 transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${activeBranding?.themeColor || '#1e1b4b'} 0%, #0f172a 100%)`,
        }}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white p-1 shadow-md flex items-center justify-center overflow-hidden shrink-0">
            {activeBranding?.logoUrl ? (
              <img
                src={activeBranding.logoUrl}
                alt="Company Logo"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <Building2 className="w-8 h-8 text-slate-700" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <span>{language === 'ar' ? activeBranding?.companyNameAr || activeBranding?.companyNameEn || currentUser.companyName || 'لوحة إدارة المغسلة' : activeBranding?.companyNameEn || activeBranding?.companyNameAr || currentUser.companyName || 'Company Management Dashboard'}</span>
            </h2>
            <p className="text-xs text-slate-200 mt-1 max-w-xl">
              {language === 'ar'
                ? activeBranding?.taglineAr || activeBranding?.taglineEn || 'إدارة الفروع، تخصيص الهوية والأسعار، والمخزون والكاشيرات.'
                : activeBranding?.taglineEn || activeBranding?.taglineAr || 'Manage branches, theme branding, prices, cashiers, and branch inventory.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ActiveBranchDropdown variant="dashboard" />
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-200 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'stats' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{language === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</span>
        </button>

        <button
          onClick={() => setActiveTab('pos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'pos'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{language === 'ar' ? 'تسجيل وتتبع الطلبات (POS)' : 'New Order Intake & Order Tracking (POS)'}</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'theme'
              ? 'text-white shadow-md'
              : 'text-indigo-800 bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-200'
          }`}
          style={activeTab === 'theme' ? { backgroundColor: activeBranding?.themeColor || '#4f46e5' } : {}}
        >
          <Palette className="w-4 h-4" />
          <span>{t(language, 'tabThemeBranding')}</span>
        </button>

        <button
          onClick={() => setActiveTab('cashiers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'cashiers' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          {t(language, 'tabCashiers')}
        </button>

        <button
          onClick={() => setActiveTab('promos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'promos' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Ticket className="w-4 h-4" />
          {t(language, 'tabPromos')}
        </button>

        <button
          onClick={() => setActiveTab('clients')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'clients' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          {t(language, 'tabClients')}
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'catalog' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Shirt className="w-4 h-4" />
          {t(language, 'tabItems')}
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'inventory' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          {t(language, 'tabInventory')}
        </button>

        <button
          onClick={() => setActiveTab('branches')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'branches' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          {t(language, 'tabBranches')}
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'settings'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-700 hover:bg-amber-50 hover:text-amber-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          {t(language, 'tabSettings')}
        </button>
      </div>

      {/* CASHIER POS & ORDER TRACKING TAB */}
      {activeTab === 'pos' && (
        <div className="space-y-4">
          <div className="bg-emerald-950 text-white rounded-2xl p-4 shadow-sm border border-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl font-bold shadow-md">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {language === 'ar' ? 'نظام الكاشير وتسجيل وتتبع الطلبات (POS)' : 'New Order Intake & Order Tracking (POS)'}
                </h3>
                <p className="text-xs text-emerald-200 mt-0.5">
                  {language === 'ar'
                    ? 'تسجيل طلبات الغسيل وتحديد الفرع، تتبع الطلبات، تحصيل المبالغ، طباعة الفواتير والملصقات وإرسال إشعارات الواتساب.'
                    : 'Register new orders, filter and track orders by branch, receive payments, print thermal tags and send WhatsApp updates.'}
                </p>
              </div>
            </div>
          </div>

          <CashierDashboard initialTab="pos" />
        </div>
      )}

      {/* STATS & INTERACTIVE REPORTS TAB */}
      {activeTab === 'stats' && (
        <InteractiveReports
          selectedBranchIds={selectedBranchIds}
          onToggleBranch={handleToggleBranch}
          onSelectAllBranches={handleSelectAllBranches}
          onClearBranches={handleClearBranches}
        />
      )}

      {/* CASHIERS MANAGEMENT TAB */}
      {activeTab === 'cashiers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Create Cashier Form (5 COLS) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              {t(language, 'createCashierAccount')}
            </h3>

            <form onSubmit={handleCreateCashier} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierName')} *</label>
                <input
                  type="text"
                  value={newCashierName}
                  onChange={(e) => setNewCashierName(e.target.value)}
                  placeholder="e.g. Othman Al-Kindi"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'ar' ? 'اسم المستخدم' : 'Username'} *
                  </label>
                  <input
                    type="text"
                    value={newCashierUsername}
                    onChange={(e) => setNewCashierUsername(e.target.value)}
                    placeholder="e.g. cashier_b1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'ar' ? 'كلمة المرور' : 'Password'} *
                  </label>
                  <input
                    type="password"
                    value={newCashierPassword}
                    onChange={(e) => setNewCashierPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {t(language, 'adminEmail')} <span className="text-slate-400 font-normal">({language === 'ar' ? 'اختياري' : 'Optional'})</span>
                </label>
                <input
                  type="email"
                  value={newCashierEmail}
                  onChange={(e) => setNewCashierEmail(e.target.value)}
                  placeholder="cashier@laundry.om"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierPhone')}</label>
                <input
                  type="tel"
                  value={newCashierPhone}
                  onChange={(e) => setNewCashierPhone(e.target.value)}
                  placeholder="+968 9X XXX XXX"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'assignedBranch')}</label>
                <select
                  value={newCashierBranch}
                  onChange={(e) => setNewCashierBranch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none"
                >
                  {adminBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {language === 'ar' ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Role Presets Selector */}
              <div className="pt-2 border-t border-slate-200">
                <label className="block font-bold text-slate-800 mb-1.5 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  {t(language, 'cashierPresetLabel')}
                </label>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  <button
                    type="button"
                    onClick={() => applyNewCashierPreset('full')}
                    className={`p-2 rounded-xl border text-left rtl:text-right font-bold transition-all text-[11px] ${
                      newCashierPreset === 'full'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    🌟 {language === 'ar' ? 'كاشير شامل' : 'Lead (Full)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyNewCashierPreset('standard')}
                    className={`p-2 rounded-xl border text-left rtl:text-right font-bold transition-all text-[11px] ${
                      newCashierPreset === 'standard'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    🛍️ {language === 'ar' ? 'كاشير قياسي' : 'Standard POS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyNewCashierPreset('inventory_lead')}
                    className={`p-2 rounded-xl border text-left rtl:text-right font-bold transition-all text-[11px] ${
                      newCashierPreset === 'inventory_lead'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    📦 {language === 'ar' ? 'مسؤول مخزون' : 'Inventory Lead'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyNewCashierPreset('restricted')}
                    className={`p-2 rounded-xl border text-left rtl:text-right font-bold transition-all text-[11px] ${
                      newCashierPreset === 'restricted'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    🔒 {language === 'ar' ? 'مقيد (طلبات فقط)' : 'Restricted'}
                  </button>
                </div>

                {/* Granular Checkboxes for New Cashier */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 text-[11px]">
                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canCreatePromoCodes}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canCreatePromoCodes: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    🎟️ {t(language, 'permCreatePromoCodes')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canAddItems}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canAddItems: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    👔 {t(language, 'permAddItems')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canManageInventory}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canManageInventory: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    📦 {t(language, 'permManageInventory')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canManageClients}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canManageClients: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    👥 {t(language, 'permManageClients')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canIssueDiscounts}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canIssueDiscounts: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    💰 {t(language, 'permIssueDiscounts')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canCancelOrders}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canCancelOrders: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    ❌ {t(language, 'permDeleteOrders')}
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!newCashierPermissions.canViewDailySummary}
                      onChange={(e) => {
                        setNewCashierPreset('custom');
                        setNewCashierPermissions((p) => ({ ...p, canViewDailySummary: e.target.checked }));
                      }}
                      className="accent-indigo-600 rounded"
                    />
                    📊 {t(language, 'permViewDailySummary')}
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition-all mt-2 flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4" />
                {t(language, 'createCashierAccount')}
              </button>
            </form>
          </div>

          {/* Cashiers List & Granular Permissions (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-bold text-slate-900 text-base">{t(language, 'tabCashiers')} ({visibleCashiers.length})</h3>
              {selectedBranchIds.length < adminBranches.length && (
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                  {language === 'ar' ? `عرض لـ ${selectedBranchIds.length} فروع محددة` : `Filtered by ${selectedBranchIds.length} branches`}
                </span>
              )}
            </div>

            {visibleCashiers.length === 0 ? (
              <div className="bg-white rounded-3xl p-6 text-center border border-slate-200 text-slate-400 text-xs">
                {language === 'ar' ? 'لا يوجد كاشيرية مسجلين للفروع المحددة حالياً.' : 'No cashiers registered for the selected branches.'}
              </div>
            ) : (
              <div className="space-y-4">
                {visibleCashiers.map((cashier) => {
                  const assignedB = branches.find((b) => cashier.branchIds?.includes(b.id));
                  const perms = cashier.cashierPermissions || {
                    canIssueDiscounts: true,
                    canCancelOrders: false,
                    canEditReadyOrders: true,
                    canViewDailySummary: true,
                  };

                  return (
                    <div
                      key={cashier.id}
                      className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-4 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-slate-900 text-sm">{cashier.name}</h4>
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-2.5 py-0.5 rounded-full font-bold">
                              @{cashier.username}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{cashier.email || 'No email'} • {cashier.phone}</div>
                          <div className="text-xs font-semibold text-indigo-700 mt-1 flex items-center gap-1">
                            📍 {assignedB ? (language === 'ar' ? assignedB.nameAr : assignedB.nameEn) : 'No branch'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedCashierForModal(cashier)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border border-indigo-200"
                            title="Manage Permissions & Roles"
                          >
                            <Shield className="w-3.5 h-3.5 text-indigo-600" />
                            {language === 'ar' ? 'إدارة الصلاحيات' : 'Permissions'}
                          </button>

                          <button
                            onClick={() => handleStartEditCashier(cashier)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                            title="Edit Cashier"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
                            {language === 'ar' ? 'تعديل' : 'Edit'}
                          </button>

                          <button
                            onClick={() => toggleUserBlock(cashier.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                              cashier.isBlocked
                                ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {cashier.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            {cashier.isBlocked ? t(language, 'unblock') : t(language, 'block')}
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(language === 'ar' ? 'هل أنت تأكد من حذف حساب الكاشير هذا؟' : 'Are you sure you want to delete this cashier account?')) {
                                deleteUser(cashier.id);
                              }
                            }}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all"
                            title="Delete Cashier Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Active Capabilities Badge Row */}
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-lg">
                          🛍️ POS
                        </span>
                        {perms.canCreatePromoCodes && (
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-lg">
                            🎟️ Promos
                          </span>
                        )}
                        {perms.canAddItems && (
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-lg">
                            👔 Items/Prices
                          </span>
                        )}
                        {perms.canManageInventory && (
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-lg">
                            📦 Stock
                          </span>
                        )}
                        {perms.canManageClients && (
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-lg">
                            👥 Clients
                          </span>
                        )}
                        {perms.canIssueDiscounts && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-lg">
                            💰 Discounts
                          </span>
                        )}
                        {perms.canCancelOrders && (
                          <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-lg">
                            ❌ Cancel Orders
                          </span>
                        )}
                        {perms.canViewDailySummary && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-lg">
                            📊 Shift Summary
                          </span>
                        )}
                      </div>

                      {/* Quick Permissions Checkboxes Grid */}
                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canCreatePromoCodes}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canCreatePromoCodes: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          🎟️ {language === 'ar' ? 'أكواد الخصم' : 'Promo Codes'}
                        </label>

                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canAddItems}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canAddItems: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          👔 {language === 'ar' ? 'إضافة وتعديل أصناف' : 'Add/Edit Items'}
                        </label>

                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canManageInventory}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canManageInventory: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          📦 {language === 'ar' ? 'إدارة المخزون' : 'Inventory'}
                        </label>

                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canManageClients}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canManageClients: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          👥 {language === 'ar' ? 'خصم العملاء' : 'VIP Clients'}
                        </label>

                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canIssueDiscounts}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canIssueDiscounts: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          💰 {language === 'ar' ? 'تقديم خصم' : 'Discounts'}
                        </label>

                        <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!perms.canCancelOrders}
                            onChange={(e) =>
                              updateCashierPermissions(cashier.id, {
                                ...perms,
                                canCancelOrders: e.target.checked,
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                          ❌ {language === 'ar' ? 'إلغاء الطلبات' : 'Cancel Orders'}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* PROMOTION CODES TAB */}
      {activeTab === 'promos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Create / Edit Promo Form (5 COLS) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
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
                  placeholder="e.g. SUMMER2026"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500 uppercase tracking-wider"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'discountType')}</label>
                  <select
                    value={promoType}
                    onChange={(e) => setPromoType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
                  >
                    <option value="percentage">{t(language, 'percentage')}</option>
                    <option value="fixed">{t(language, 'fixedAmount')}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'discountValue')} *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={promoValue}
                    onChange={(e) => setPromoValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
                    required
                  />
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
                    placeholder="0.0"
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
                    placeholder="Optional Cap"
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
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4" />
                {editingPromo ? t(language, 'editPromoCode') : t(language, 'createPromoCode')}
              </button>
            </form>
          </div>

          {/* Promo Codes Directory List (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">
                {t(language, 'promosTitle')} ({adminPromos.length})
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 rtl:right-3 rtl:left-auto" />
                <input
                  type="text"
                  value={promoSearchQuery}
                  onChange={(e) => setPromoSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'بحث عن كود...' : 'Search promo codes...'}
                  className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {filteredPromos.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-xs border border-slate-200">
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
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            promo.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {promo.isActive ? t(language, 'active') : t(language, 'blocked')}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-slate-600 font-semibold pt-1">
                          <span className="text-slate-900 font-bold">
                            {promo.type === 'percentage' ? `${promo.value}% OFF` : `${formatPrice(promo.value)} OFF`}
                          </span>
                          {promo.minOrderAmount && (
                            <span className="text-slate-500">
                              Min Order: {formatPrice(promo.minOrderAmount)}
                            </span>
                          )}
                          {promo.maxDiscountAmount && (
                            <span className="text-slate-500">
                              Max Cap: {formatPrice(promo.maxDiscountAmount)}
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
                          onClick={() => {
                            if (confirm(language === 'ar' ? 'هل أنت تأكد من حذف كود الخصم؟' : 'Are you sure you want to delete this promo code?')) {
                              deletePromoCode(promo.id);
                            }
                          }}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-100"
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

        </div>
      )}

      {/* CLIENT SPECIFIC DISCOUNTS & PROFILES TAB */}
      {activeTab === 'clients' && (
        <div className="animate-in fade-in duration-200">
          <ClientsManager isCashierView={false} />
        </div>
      )}

      {/* CATALOG & PRICE LIST MANAGEMENT TAB */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Add / Edit Item Form (5 COLS) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {editingItem ? 'Edit Garment Price' : t(language, 'addItemToCatalog')}
            </h3>

            <form onSubmit={handleSaveCatalogItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'itemNameEn')} *</label>
                <input
                  type="text"
                  value={newItemEn}
                  onChange={(e) => setNewItemEn(e.target.value)}
                  placeholder="e.g. Leather Jacket"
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
                  placeholder="مثال: جاكيت جلدي"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Category Picker & Custom Category Fields */}
              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <label className="block font-bold text-slate-700">{t(language, 'category')} *</label>
                <select
                  value={`${newItemCatEn}|${newItemCatAr}`}
                  onChange={(e) => {
                    const [en, ar] = e.target.value.split('|');
                    if (en && ar) {
                      setNewItemCatEn(en);
                      setNewItemCatAr(ar);
                    }
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                >
                  <option value="Casual Wear|ملابس يومية">Casual Wear / ملابس يومية</option>
                  <option value="Traditional|ملابس تقليدية">Traditional / ملابس تقليدية</option>
                  <option value="Suits & Formal|بدلات ورسميات">Suits & Formal / بدلات ورسميات</option>
                  <option value="Curtains & Linen|ستائر وشراشف">Curtains & Linen / ستائر وشراشف</option>
                  <option value="Blankets & Comforters|بطانيات ولحف">Blankets & Comforters / بطانيات ولحف</option>
                  <option value="Carpets & Rugs|سجاد وموكيت">Carpets & Rugs / سجاد وموكيت</option>
                  <option value="Shoes & Leather|أحذية وجلديات">Shoes & Leather / أحذية وجلديات</option>
                </select>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Category (EN)</label>
                    <input
                      type="text"
                      value={newItemCatEn}
                      onChange={(e) => setNewItemCatEn(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Category (AR)</label>
                    <input
                      type="text"
                      value={newItemCatAr}
                      onChange={(e) => setNewItemCatAr(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 text-xs"
                      required
                    />
                  </div>
                </div>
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
                          {itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
                            ? (language === 'ar'
                                ? `متاح في جميع الفروع (${adminBranches.length} فروع)`
                                : `Available in All Branches (${adminBranches.length} branches)`)
                            : (language === 'ar'
                                ? `متاح في ${itemBranchIds.length} فروع من أصل ${adminBranches.length}`
                                : `Available in ${itemBranchIds.length} of ${adminBranches.length} branches`)}
                        </span>
                        {itemBranchIds.length > 0 && itemBranchIds.length < adminBranches.length && (
                          <span className="text-[10px] text-indigo-600 font-medium truncate">
                            {adminBranches
                              .filter((b) => itemBranchIds.includes(b.id))
                              .map((b) => (language === 'ar' ? b.nameAr : b.nameEn))
                              .join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                        {itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
                          ? (language === 'ar' ? 'الكل' : 'All')
                          : `${itemBranchIds.length}/${adminBranches.length}`}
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
                          {itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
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
                            itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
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
                                  ? `تفعيل في كافة الفروع (${adminBranches.length} فروع)`
                                  : `Offer in all ${adminBranches.length} branches`}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                              itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'border border-slate-300 bg-white'
                            }`}
                          >
                            {itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length ? '✓' : ''}
                          </span>
                        </button>

                        {/* Individual Branches with Full Name */}
                        {adminBranches.map((branch) => {
                          const isSelected =
                            itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
                              ? true
                              : itemBranchIds.includes(branch.id);
                          return (
                            <button
                              key={branch.id}
                              type="button"
                              onClick={() => {
                                if (itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length) {
                                  setItemBranchIds(adminBranches.filter((b) => b.id !== branch.id).map((b) => b.id));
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
                          {itemBranchIds.length === 0 || itemBranchIds.length >= adminBranches.length
                            ? `✓ ${t(language, 'allBranchesAvailable')}`
                            : `✓ ${itemBranchIds.length} / ${adminBranches.length} ${language === 'ar' ? 'فروع محددة' : 'branches selected'}`}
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

              {/* Pricing Mode Selector (Per Piece vs Per Size) */}
              <div className="space-y-1 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
                <label className="block font-bold text-slate-900">
                  {t(language, 'selectPricingMode')} / {t(language, 'pricingType')} *
                </label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPricingType('per_piece')}
                    className={`p-2 rounded-lg border text-center font-bold text-xs transition-all ${
                      pricingType === 'per_piece'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    📦 {t(language, 'perPiece')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingType('per_size')}
                    className={`p-2 rounded-lg border text-center font-bold text-xs transition-all ${
                      pricingType === 'per_size'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    📐 {t(language, 'perSize')} (m²)
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {pricingType === 'per_size'
                    ? (language === 'ar' ? 'سعر المتر المربع (الطول × العرض)' : 'Price is charged per square meter (Length × Width)')
                    : (language === 'ar' ? 'سعر ثابت لكل قطعة' : 'Fixed rate per individual item')}
                </p>
              </div>

              {/* 5 Service Types Pricing */}
              <div className="space-y-2 pt-1">
                <label className="block font-bold text-slate-700">5 Service Prices (English & Arabic)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 text-[11px] mb-0.5">{t(language, 'washIronPrice')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={washPrice}
                      onChange={(e) => setWashPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-bold text-slate-900 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 text-[11px] mb-0.5">{t(language, 'dryCleanPrice')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={dryPrice}
                      onChange={(e) => setDryPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-bold text-slate-900 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 text-[11px] mb-0.5">{t(language, 'ironOnlyPrice')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={ironPrice}
                      onChange={(e) => setIronPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-bold text-slate-900 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-amber-800 text-[11px] mb-0.5">{t(language, 'urgentWashPrice')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={urgentWashPrice}
                      onChange={(e) => setUrgentWashPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-amber-50/60 border border-amber-300 rounded-lg px-2 py-1.5 font-bold text-amber-950 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-amber-800 text-[11px] mb-0.5">{t(language, 'urgentIronPrice')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={urgentIronPrice}
                      onChange={(e) => setUrgentIronPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-amber-50/60 border border-amber-300 rounded-lg px-2 py-1.5 font-bold text-amber-950 focus:outline-none text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                {editingItem && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setNewItemEn('');
                      setNewItemAr('');
                    }}
                    className="flex-1 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md"
                >
                  {editingItem ? 'Save Changes' : t(language, 'addItemToCatalog')}
                </button>
              </div>
            </form>
          </div>

          {/* Item Catalog List (7 COLS) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">{t(language, 'itemCatalogTitle')} ({serviceItems.length})</h3>

            <div className="divide-y divide-slate-100">
              {serviceItems.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">
                        {language === 'ar' ? item.nameAr : item.nameEn}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-[10px]">
                        {item.categoryAr} / {item.categoryEn}
                      </span>
                      {item.pricingType === 'per_size' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[10px]">
                          📐 {t(language, 'perSize')}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500 flex flex-wrap gap-x-3 gap-y-1 mt-1 font-mono text-[11px]">
                      <span>Wash: <strong>{formatPrice(item.prices?.wash_iron ?? 0)}</strong></span>
                      <span>Dry Clean: <strong>{formatPrice(item.prices?.dry_clean ?? 0)}</strong></span>
                      <span>Iron: <strong>{formatPrice(item.prices?.iron_only ?? 0)}</strong></span>
                      <span className="text-amber-800">Urgent Wash: <strong>{formatPrice(item.prices?.urgent_wash ?? 0)}</strong></span>
                      <span className="text-amber-800">Urgent Iron: <strong>{formatPrice(item.prices?.urgent_iron ?? 0)}</strong></span>
                    </div>
                    {/* Branch Availability Badges */}
                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                      {!item.branchIds || item.branchIds.length === 0 || item.branchIds.length >= adminBranches.length ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold flex items-center gap-1">
                          🏢 {t(language, 'allBranchesAvailable')}
                        </span>
                      ) : (
                        item.branchIds.map((bId) => {
                          const b = adminBranches.find((br) => br.id === bId) || branches.find((br) => br.id === bId);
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
                      onClick={() => {
                        setEditingItem(item);
                        setNewItemEn(item.nameEn);
                        setNewItemAr(item.nameAr);
                        setNewItemCatEn(item.categoryEn || 'Casual Wear');
                        setNewItemCatAr(item.categoryAr || 'ملابس يومية');
                        setPricingType(item.pricingType || 'per_piece');
                        setWashPrice(item.prices?.wash_iron ?? 0);
                        setDryPrice(item.prices?.dry_clean ?? 0);
                        setIronPrice(item.prices?.iron_only ?? 0);
                        setUrgentWashPrice(item.prices?.urgent_wash ?? 1.5);
                        setUrgentIronPrice(item.prices?.urgent_iron ?? 0.8);
                        setItemBranchIds(item.branchIds && item.branchIds.length > 0 ? item.branchIds : adminBranches.map((b) => b.id));
                      }}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteServiceItem(item.id)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* INVENTORY MANAGEMENT TAB */}
      {activeTab === 'inventory' && (
        <div className="animate-in fade-in duration-200">
          <InventoryManager />
        </div>
      )}

      {/* BRANCHES MANAGEMENT TAB */}
      {activeTab === 'branches' && (
        <div className="space-y-6">
          {/* Branch Quota Status Banner */}
          {(() => {
            const maxLimit = currentUser.maxBranchesLimit;
            const isLimited = currentUser.role === 'admin' && typeof maxLimit === 'number' && maxLimit > 0;
            const currentCount = adminBranches.length;
            const isLimitReached = isLimited && currentCount >= maxLimit;
            const remaining = isLimited ? Math.max(0, maxLimit - currentCount) : Infinity;
            const percent = isLimited ? Math.min(100, Math.round((currentCount / maxLimit) * 100)) : 0;

            return (
              <div className={`p-5 rounded-2xl border shadow-sm transition-all ${
                isLimitReached
                  ? 'bg-rose-50/80 border-rose-200 text-rose-950'
                  : isLimited && percent >= 75
                  ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                  : 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
              }`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${
                      isLimitReached ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
                    }`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm">
                          {t(language, 'branchLimit')}
                        </h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                          isLimitReached
                            ? 'bg-rose-600 text-white'
                            : isLimited
                            ? 'bg-indigo-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}>
                          {isLimited
                            ? `${currentCount} / ${maxLimit} ${language === 'ar' ? 'فروع مستهلكة' : 'Branches used'}`
                            : (language === 'ar' ? 'سعة غير محدودة' : 'Unlimited Quota')}
                        </span>
                      </div>
                      <p className="text-xs opacity-80 mt-0.5">
                        {isLimitReached
                          ? (language === 'ar'
                              ? '⚠️ لقد استنفدت الحد الأقصى للفروع المسموح بإنشائها والمحدد لحسابك من قِبل المالك العام.'
                              : '⚠️ You have reached the maximum allowed branches quota configured by the system owner.')
                          : isLimited
                          ? `${language === 'ar' ? 'متبقي لك' : 'You can create'} ${remaining} ${language === 'ar' ? 'فروع إضافية متاحة للإنشاء.' : 'more branches.'}`
                          : (language === 'ar'
                              ? 'حسابك مصرح له بإنشاء عدد غير محدود من الفروع التابعة للشركة.'
                              : 'Your account is authorized to create unlimited branches.')}
                      </p>
                    </div>
                  </div>

                  {isLimited && (
                    <div className="w-full sm:w-64 space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span>{t(language, 'branchesUsedQuota')}</span>
                        <span>{percent}%</span>
                      </div>
                      <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isLimitReached ? 'bg-rose-600' : percent >= 75 ? 'bg-amber-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">{t(language, 'addBranch')}</h3>
                {currentUser.role === 'admin' && typeof currentUser.maxBranchesLimit === 'number' && currentUser.maxBranchesLimit > 0 && adminBranches.length >= currentUser.maxBranchesLimit && (
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-black rounded-md flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    {t(language, 'branchesLimitReached')}
                  </span>
                )}
              </div>

              {currentUser.role === 'admin' && typeof currentUser.maxBranchesLimit === 'number' && currentUser.maxBranchesLimit > 0 && adminBranches.length >= currentUser.maxBranchesLimit ? (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs text-rose-900">
                  <div className="flex items-center gap-1.5 font-bold text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>{t(language, 'branchesLimitReached')}</span>
                  </div>
                  <p className="leading-relaxed">
                    {t(language, 'branchesLimitReachedWarning')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCreateBranch} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameEn')} *</label>
                    <input
                      type="text"
                      value={branchNameEn}
                      onChange={(e) => setBranchNameEn(e.target.value)}
                      placeholder="e.g. Al-Hamra Express Branch"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameAr')} *</label>
                    <input
                      type="text"
                      value={branchNameAr}
                      onChange={(e) => setBranchNameAr(e.target.value)}
                      placeholder="مثال: فرع الحمراء السريع"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchPhone')}</label>
                    <input
                      type="tel"
                      value={branchPhone}
                      onChange={(e) => setBranchPhone(e.target.value)}
                      placeholder="+966 11 XXX XXXX"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">{t(language, 'vatNumber')}</label>
                    <input
                      type="text"
                      value={branchVat}
                      onChange={(e) => setBranchVat(e.target.value)}
                      placeholder="310000000000003"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    {t(language, 'addBranch')}
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-bold text-slate-900 text-base">{t(language, 'branchTitle')} ({adminBranches.length})</h3>

              {adminBranches.map((b) => (
                <div key={b.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-900 text-sm">
                        {language === 'ar' ? b.nameAr : b.nameEn}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        b.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {b.isActive ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                      </span>
                    </div>
                    <div className="text-slate-500">{language === 'ar' ? b.addressAr : b.addressEn}</div>
                    <div className="text-slate-600 font-mono">Tel: {b.phone} | VAT: {b.taxNumber}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleBranch(b.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer ${
                        selectedBranchIds.includes(b.id)
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      title={selectedBranchIds.includes(b.id) ? 'Included in dashboard filter' : 'Excluded from dashboard filter'}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      {selectedBranchIds.includes(b.id)
                        ? (language === 'ar' ? 'محدد في العرض' : 'Included in View')
                        : (language === 'ar' ? 'غير محدد' : 'Excluded')}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartEditBranch(b)}
                      className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl flex items-center gap-1.5 transition-all border border-indigo-100 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'تعديل الفرع' : 'Edit Branch'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* SETTINGS & VAT CONFIGURATION TAB */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-700 rounded-2xl border border-amber-200/60 shadow-xs">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    {t(language, 'settingsTitle')}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                    vatEnabled
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {vatEnabled
                      ? `${language === 'ar' ? 'الضريبة مفعلة' : 'VAT Active'} (${vatPercentage}%)`
                      : (language === 'ar' ? 'الضريبة معطلة (0%)' : 'VAT Disabled (0%)')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                  {t(language, 'settingsSubtitle')}
                </p>
              </div>
            </div>

            {saveSuccessNotice && (
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2 rounded-xl text-xs font-bold animate-fade-in shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t(language, 'settingsSaved')}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Form Column */}
            <div className="lg:col-span-7 space-y-6">
              <form onSubmit={handleSaveTaxSettings} className="space-y-6">
                
                {/* 1. VAT Toggle Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {t(language, 'enableVat')}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {t(language, 'enableVatDesc')}
                        </p>
                      </div>
                    </div>

                    {/* Toggle Switch */}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vatEnabled}
                        onChange={(e) => setVatEnabled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-13 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[3px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 transition-all ${
                    vatEnabled
                      ? 'bg-emerald-50/70 border border-emerald-200 text-emerald-900 font-semibold'
                      : 'bg-slate-50 border border-slate-200 text-slate-600'
                  }`}>
                    <div className={`w-2.5 h-2.5 rounded-full ${vatEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span>
                      {vatEnabled ? t(language, 'vatStatusActive') : t(language, 'vatStatusDisabled')}
                    </span>
                  </div>
                </div>

                {/* 2. VAT Percentage Configuration */}
                <div className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5 transition-opacity ${
                  vatEnabled ? 'opacity-100' : 'opacity-70'
                }`}>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Percent className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {t(language, 'vatPercentageLabel')}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t(language, 'vatPercentageDesc')}
                      </p>
                    </div>
                  </div>

                  {/* Preset Buttons */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      {t(language, 'vatPresets')}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: t(language, 'vatPreset0'), value: 0 },
                        { label: t(language, 'vatPreset5'), value: 5 },
                        { label: t(language, 'vatPreset10'), value: 10 },
                        { label: t(language, 'vatPreset15'), value: 15 },
                      ].map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          disabled={!vatEnabled}
                          onClick={() => setVatPercentage(preset.value)}
                          className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                            vatPercentage === preset.value && vatEnabled
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          } ${!vatEnabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                        >
                          <span className="text-sm font-extrabold">{preset.value}%</span>
                          <span className="text-[10px] font-normal leading-tight opacity-90">{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Rate Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {language === 'ar' ? 'أو أدخل نسبة ضريبة مخصصة (%)' : 'Or Enter Custom VAT Percentage (%)'}
                    </label>
                    <div className="relative max-w-xs">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        disabled={!vatEnabled}
                        value={vatPercentage}
                        onChange={(e) => setVatPercentage(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold text-base focus:outline-none focus:border-indigo-500 focus:bg-white disabled:bg-slate-100 disabled:text-slate-400"
                        placeholder="5"
                      />
                      <div className="absolute inset-y-0 end-0 pe-3 flex items-center pointer-events-none text-slate-500 font-bold text-sm">
                        %
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. VAT Registration Number & Invoice Footer */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(language, 'taxNumberLabel')}
                    </label>
                    <input
                      type="text"
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      placeholder="OM1100223344"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      {language === 'ar'
                        ? 'يظهر هذا الرقم الضريبي في ترويسة جميع الفواتير المطبوعة وإيصالات العملاء.'
                        : 'This VAT registration number appears on printed receipts and customer invoices.'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {language === 'ar' ? 'ملاحظة أو تذييل الفاتورة المطبوعة (اختياري)' : 'Custom Receipt Footer / Note (Optional)'}
                    </label>
                    <textarea
                      rows={2}
                      value={customReceiptNote}
                      onChange={(e) => setCustomReceiptNote(e.target.value)}
                      placeholder={language === 'ar' ? 'مثال: الأسعار شاملة ضريبة القيمة المضافة وفق لوائح جهاز الضرائب العماني' : 'e.g. Prices subject to VAT in accordance with Tax Authority regulations'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 text-xs focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Submit / Save Button */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-extrabold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t(language, 'saveSettings')}</span>
                  </button>
                </div>

              </form>
            </div>

            {/* Preview & Simulator Column */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Interactive Calculator Simulator */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-indigo-400" />
                    <h4 className="font-extrabold text-sm">{t(language, 'vatPreviewTitle')}</h4>
                  </div>
                </div>

                <p className="text-xs text-indigo-200/80">
                  {t(language, 'vatPreviewDesc')}
                </p>

                {/* Test Amount Input */}
                <div className="bg-white/10 rounded-xl p-3 space-y-1.5">
                  <label className="block text-[11px] text-indigo-200 font-semibold">
                    {language === 'ar' ? `قيمة الطلب التجريبي (${activeCurrencySymbol}):` : `Test Order Subtotal (${activeCurrencySymbol}):`}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={previewTestAmount}
                    onChange={(e) => setPreviewTestAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950/60 border border-indigo-500/40 rounded-lg px-3 py-1.5 text-white font-mono font-bold text-sm focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Calculation Math */}
                {(() => {
                  const testSub = Math.max(0, Number(previewTestAmount) || 0);
                  const activeRate = vatEnabled ? (Number(vatPercentage) || 0) : 0;
                  const vatAmount = (testSub * activeRate) / 100;
                  const grandTotal = testSub + vatAmount;

                  return (
                    <div className="bg-slate-950/80 rounded-xl p-4 space-y-2.5 font-mono text-xs border border-indigo-900/50">
                      <div className="flex justify-between text-slate-300">
                        <span>{language === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                        <span>{formatPrice(testSub)}</span>
                      </div>
                      <div className="flex justify-between text-amber-300 font-bold">
                        <span>
                          {vatEnabled && activeRate > 0
                            ? (language === 'ar' ? `ضريبة القيمة المضافة (${activeRate}%):` : `VAT (${activeRate}%):`)
                            : (language === 'ar' ? 'الضريبة (0% معفاة):' : 'VAT (0% Exempt):')}
                        </span>
                        <span>+{formatPrice(vatAmount)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-black text-white pt-2 border-t border-slate-800">
                        <span>{language === 'ar' ? 'المجموع الكلي المطلوب:' : 'Grand Total:'}</span>
                        <span className="text-emerald-400">{formatPrice(grandTotal)}</span>
                      </div>
                    </div>
                  );
                })()}

              </div>

              {/* Receipt Visual Mockup Card */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border-2 border-dashed border-slate-300 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Receipt className="w-4 h-4 text-indigo-600" />
                    <span>{language === 'ar' ? 'معاينة الفاتورة المطبوعة' : 'Receipt Print Preview'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">#SAMPLE-INV-001</span>
                </div>

                <div className="text-center space-y-0.5">
                  <div className="font-extrabold text-slate-900 text-sm">
                    {currentUser.companyName || 'LAUNDRY SERVICES'}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    VAT ID: {vatNumber || 'OM1100223344'}
                  </div>
                  <div className="text-[10px] font-bold text-slate-700">
                    {language === 'ar' ? 'فاتورة ضريبية مبسطة' : 'Simplified Tax Invoice'}
                  </div>
                </div>

                <div className="border-t border-b border-dashed border-slate-200 py-2 space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-600">
                    <span>{language === 'ar' ? 'غسيل وكوي دشداشة × 2' : 'Dishdasha Wash & Iron × 2'}</span>
                    <span>{formatPrice(10.0)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-700 pt-1 border-t border-slate-100">
                    <span>{t(language, 'subtotal')}:</span>
                    <span>{formatPrice(10.0)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-indigo-700">
                    <span>
                      {vatEnabled && vatPercentage > 0
                        ? (language === 'ar' ? `ضريبة القيمة المضافة (${vatPercentage}%):` : `VAT (${vatPercentage}%):`)
                        : (language === 'ar' ? 'الضريبة (0% معفاة):' : 'VAT (0% Exempt):')}
                    </span>
                    <span>
                      {formatPrice(
                        vatEnabled
                          ? (10 * (Number(vatPercentage) || 0)) / 100
                          : 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-slate-900 text-xs pt-1 border-t border-slate-300">
                    <span>{t(language, 'totalAmount')}:</span>
                    <span className="text-indigo-900">
                      {formatPrice(
                        10 +
                        (vatEnabled ? (10 * (Number(vatPercentage) || 0)) / 100 : 0)
                      )}
                    </span>
                  </div>
                </div>

                {customReceiptNote && (
                  <div className="text-[10px] text-slate-500 text-center italic">
                    "{customReceiptNote}"
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* THEME & BRANDING TAB */}
      {activeTab === 'theme' && (
        <ThemeBrandingSettings />
      )}

      {/* EDIT CASHIER MODAL */}
      {editingCashier && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-indigo-600" />
                  {language === 'ar' ? 'تعديل بيانات الكاشير' : 'Edit Cashier Details'}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">@{editingCashier.username}</p>
              </div>
              <button
                onClick={() => setEditingCashier(null)}
                className="text-slate-400 hover:text-slate-600 p-1 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCashierEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierName')} *</label>
                <input
                  type="text"
                  value={editCashierName}
                  onChange={(e) => setEditCashierName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'اسم المستخدم' : 'Username'} *</label>
                  <input
                    type="text"
                    value={editCashierUsername}
                    onChange={(e) => setEditCashierUsername(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}</label>
                  <input
                    type="text"
                    value={editCashierPassword}
                    onChange={(e) => setEditCashierPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'adminEmail')}</label>
                  <input
                    type="email"
                    value={editCashierEmail}
                    onChange={(e) => setEditCashierEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierPhone')}</label>
                  <input
                    type="tel"
                    value={editCashierPhone}
                    onChange={(e) => setEditCashierPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'assignedBranch')}</label>
                <select
                  value={editCashierBranch}
                  onChange={(e) => setEditCashierBranch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none"
                >
                  {adminBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {language === 'ar' ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCashier(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 shadow-md"
                >
                  {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BRANCH MODAL */}
      {editingBranch && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-indigo-600" />
                  {language === 'ar' ? 'تعديل بيانات الفرع' : 'Edit Branch Details'}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{editingBranch.nameEn}</p>
              </div>
              <button
                onClick={() => setEditingBranch(null)}
                className="text-slate-400 hover:text-slate-600 p-1 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBranchEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameEn')} *</label>
                <input
                  type="text"
                  value={editBranchNameEn}
                  onChange={(e) => setEditBranchNameEn(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameAr')} *</label>
                <input
                  type="text"
                  value={editBranchNameAr}
                  onChange={(e) => setEditBranchNameAr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'العنوان بالإنجليزية' : 'Address (EN)'}</label>
                  <input
                    type="text"
                    value={editBranchAddressEn}
                    onChange={(e) => setEditBranchAddressEn(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'العنوان بالعربية' : 'Address (AR)'}</label>
                  <input
                    type="text"
                    value={editBranchAddressAr}
                    onChange={(e) => setEditBranchAddressAr(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchPhone')}</label>
                  <input
                    type="tel"
                    value={editBranchPhone}
                    onChange={(e) => setEditBranchPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'vatNumber')}</label>
                  <input
                    type="text"
                    value={editBranchVat}
                    onChange={(e) => setEditBranchVat(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-semibold">
                  <input
                    type="checkbox"
                    checked={editBranchIsActive}
                    onChange={(e) => setEditBranchIsActive(e.target.checked)}
                    className="accent-indigo-600 rounded w-4 h-4"
                  />
                  <span>{language === 'ar' ? 'الفرع نشط ومستعد لاستقبال الطلبات' : 'Branch is Active'}</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingBranch(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 shadow-md"
                >
                  {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CASHIER PERMISSIONS & ROLE MANAGEMENT MODAL */}
      <CashierPermissionsModal
        cashier={selectedCashierForModal}
        isOpen={!!selectedCashierForModal}
        onClose={() => setSelectedCashierForModal(null)}
      />

    </div>
  );
};
