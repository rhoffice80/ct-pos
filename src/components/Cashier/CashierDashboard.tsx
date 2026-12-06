import React, { useState, useEffect } from 'react';
import { useApp, getUserAssignedBranches } from '../../context/AppContext';
import { t } from '../../translations';
import {
  ServiceItem,
  ServiceType,
  OrderItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PromoCode,
} from '../../types';
import { ReceiptModal } from '../ReceiptModal';
import { WhatsAppModal } from '../WhatsAppModal';
import { ItemConfigModal } from '../ItemConfigModal';
import { PromosManager } from '../PromosManager';
import { CatalogManager } from '../CatalogManager';
import { InventoryManager } from '../InventoryManager';
import { ClientsManager } from '../ClientsManager';
import { DailySummaryView } from '../DailySummaryView';
import { CashDrawerButton } from '../CashDrawerButton';
import {
  Plus,
  Minus,
  Trash2,
  Printer,
  Search,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  ShoppingBag,
  CreditCard,
  DollarSign,
  Clock,
  Shirt,
  AlertCircle,
  Filter,
  Unlock,
  Ruler,
  Tag,
  Gift,
  Percent,
  Ticket,
  Check,
  X,
  PackageCheck,
  UserCheck,
  BarChart3,
  XCircle,
  Shield,
  Building2,
  MapPin,
  Store,
  Layers,
  ArrowUpDown,
} from 'lucide-react';

export type CashierTab = 'pos' | 'orders' | 'promos' | 'catalog' | 'inventory' | 'clients' | 'summary';

interface CashierDashboardProps {
  initialTab?: CashierTab;
}

export const CashierDashboard: React.FC<CashierDashboardProps> = ({ initialTab = 'pos' }) => {
  const {
    language,
    currentUser,
    activeBranchId,
    setActiveBranchId,
    branches,
    serviceItems,
    orders,
    promoCodes,
    clientProfiles,
    taxSettings,
    createOrder,
    updateOrderStatus,
    processPaymentAndHandover,
    cancelOrder,
    createOrUpdateClientProfile,
    formatPrice,
    activeCurrencySymbol,
    activeCurrency,
  } = useApp();

  const perms = currentUser?.cashierPermissions || {
    canIssueDiscounts: true,
    canCancelOrders: false,
    canEditReadyOrders: true,
    canViewDailySummary: true,
    canCreatePromoCodes: false,
    canAddItems: false,
    canManageInventory: false,
    canManageClients: false,
  };

  const [activeTab, setActiveTab] = useState<CashierTab>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Branches strictly assigned to the current user (admin / cashier / owner)
  const assignedBranches = getUserAssignedBranches(currentUser, branches);

  // Branch selected specifically for the New Order Intake (POS)
  const [intakeBranchId, setIntakeBranchId] = useState<string>(() => {
    if (activeBranchId && assignedBranches.some((b) => b.id === activeBranchId)) {
      return activeBranchId;
    }
    return assignedBranches[0]?.id || activeBranchId || 'b1';
  });

  // Branch filter specifically for Order Tracking ('all' or specific branchId)
  const [trackingBranchId, setTrackingBranchId] = useState<string>('all');

  // Keep intakeBranchId valid if assignedBranches changes
  useEffect(() => {
    if (assignedBranches.length > 0 && !assignedBranches.some((b) => b.id === intakeBranchId)) {
      setIntakeBranchId(assignedBranches[0].id);
    }
  }, [assignedBranches, intakeBranchId]);

  // --- NEW ORDER (POS) STATE ---
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [isAutoFilledName, setIsAutoFilledName] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [discountInput, setDiscountInput] = useState<number>(0);
  const [orderNotes, setOrderNotes] = useState<string>('');

  // --- PROMO CODE STATE ---
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState<string>('');

  // --- ORDER TRACKING SEARCH & FILTER ---
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // --- MODALS STATE ---
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);
  const [selectedOrderForWhatsApp, setSelectedOrderForWhatsApp] = useState<Order | null>(null);
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('visa');
  const [cashDrawerNotice, setCashDrawerNotice] = useState<{ open: boolean; receiptNo?: string; amount?: number; method?: string } | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);

  // --- HANDOVER & PAY PROMO STATE ---
  const [handoverPromoInput, setHandoverPromoInput] = useState<string>('');
  const [handoverAppliedPromo, setHandoverAppliedPromo] = useState<PromoCode | null>(null);
  const [handoverPromoError, setHandoverPromoError] = useState<string>('');
  const [handoverPromoSuccess, setHandoverPromoSuccess] = useState<string>('');
  const [showPromoInputInModal, setShowPromoInputInModal] = useState<boolean>(false);

  const openPaymentModal = (order: Order) => {
    setPaymentModalOrder(order);
    setSelectedPaymentMethod('visa');
    setHandoverPromoInput('');
    setHandoverPromoError('');
    setHandoverPromoSuccess('');
    setShowPromoInputInModal(false);

    if (order.appliedPromoCode) {
      const found = promoCodes.find(
        (p) => p.code.toUpperCase() === order.appliedPromoCode?.toUpperCase()
      );
      if (found) {
        setHandoverAppliedPromo(found);
      } else {
        // Fallback representation
        setHandoverAppliedPromo({
          id: 'custom-' + order.appliedPromoCode,
          code: order.appliedPromoCode,
          type: 'fixed',
          value: order.discountAmount || 0,
          usageCount: 1,
          isActive: true,
          createdAt: '',
        });
      }
    } else {
      setHandoverAppliedPromo(null);
    }
  };

  const handleApplyHandoverPromo = (customCode?: string) => {
    if (!paymentModalOrder) return;
    const codeToTest = (customCode || handoverPromoInput).trim().toUpperCase();
    setHandoverPromoError('');
    setHandoverPromoSuccess('');

    if (!codeToTest) {
      setHandoverPromoError(language === 'ar' ? 'الرجاء إدخال رمز الخصم' : 'Please enter a promo code');
      return;
    }

    const found = promoCodes.find((p) => p.code.toUpperCase() === codeToTest && p.isActive);
    if (!found) {
      setHandoverPromoError(t(language, 'invalidPromoCode'));
      return;
    }

    if (found.minOrderAmount && paymentModalOrder.subtotal < found.minOrderAmount) {
      setHandoverPromoError(`${t(language, 'minOrderNotMet')} ${formatPrice(found.minOrderAmount)}`);
      return;
    }

    if (found.expiryDate && new Date(found.expiryDate) < new Date()) {
      setHandoverPromoError(language === 'ar' ? 'عفواً، هذا الكود منتهي الصلاحية' : 'This promo code is expired');
      return;
    }

    if (
      found.usageLimit &&
      (found.usageCount || 0) >= found.usageLimit &&
      paymentModalOrder.appliedPromoCode?.toUpperCase() !== found.code.toUpperCase()
    ) {
      setHandoverPromoError(language === 'ar' ? 'تم استنفاد الحد الأقصى لاستخدام هذا الكود' : 'Promo code usage limit reached');
      return;
    }

    setHandoverAppliedPromo(found);
    setHandoverPromoInput('');
    setHandoverPromoSuccess(
      language === 'ar'
        ? `تم تطبيق الكود (${found.code}) بنجاح!`
        : `Promo code (${found.code}) applied successfully!`
    );
  };

  const handleRemoveHandoverPromo = () => {
    setHandoverAppliedPromo(null);
    setHandoverPromoInput('');
    setHandoverPromoError('');
    setHandoverPromoSuccess('');
  };

  // --- ITEM SIZE & DIMENSION CONFIG MODAL STATE ---
  const [selectedServiceItemForConfig, setSelectedServiceItemForConfig] = useState<ServiceItem | null>(null);
  const [editingCartItemForConfig, setEditingCartItemForConfig] = useState<OrderItem | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);

  // Trigger cash drawer open signal & sound effect
  const triggerCashDrawer = (receiptNo: string, amount: number, method: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        // Latch release
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(140, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.12);
        gain1.gain.setValueAtTime(0.5, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.12);

        // Cash register chime
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1900, ctx.currentTime + 0.08);
        osc2.frequency.setValueAtTime(2600, ctx.currentTime + 0.15);
        gain2.gain.setValueAtTime(0.01, ctx.currentTime);
        gain2.gain.setValueAtTime(0.4, ctx.currentTime + 0.08);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(ctx.currentTime + 0.08);
        osc2.stop(ctx.currentTime + 0.7);
      }
    } catch {
      // Audio fallback silent
    }

    if (navigator.vibrate) {
      try {
        navigator.vibrate([120, 60, 120]);
      } catch {
        // ignore
      }
    }

    setCashDrawerNotice({ open: true, receiptNo, amount, method });
  };

  // Filter categories and catalog based on selected intake branch availability
  const branchServiceItems = serviceItems.filter((item) => {
    if (item.branchIds && item.branchIds.length > 0 && !item.branchIds.includes(intakeBranchId)) {
      return false;
    }
    return true;
  });

  const categories = ['All', ...Array.from(new Set(branchServiceItems.map((i) => language === 'ar' ? i.categoryAr : i.categoryEn)))];

  const filteredCatalog = branchServiceItems.filter((item) => {
    if (!item.isActive) return false;
    if (selectedCategory === 'All') return true;
    const cat = language === 'ar' ? item.categoryAr : item.categoryEn;
    return cat === selectedCategory;
  });

  // Cart operations
  const handleAddToCart = (item: ServiceItem, serviceType: ServiceType) => {
    if (item.pricingType === 'per_size') {
      setSelectedServiceItemForConfig(item);
      setEditingCartItemForConfig(null);
      setIsConfigModalOpen(true);
      return;
    }

    const unitPrice = item.prices?.[serviceType] ?? 0;
    const existingIndex = cartItems.findIndex(
      (ci) => ci.serviceItemId === item.id && ci.serviceType === serviceType && ci.pricingType !== 'per_size'
    );

    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].totalPrice = Number((updated[existingIndex].quantity * unitPrice).toFixed(2));
      setCartItems(updated);
    } else {
      const newCartItem: OrderItem = {
        id: 'ci-' + Date.now() + Math.random().toString(36).substr(2, 4),
        serviceItemId: item.id,
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        serviceType,
        pricingType: 'per_piece',
        unitPrice,
        quantity: 1,
        totalPrice: Number(unitPrice.toFixed(2)),
      };
      setCartItems([...cartItems, newCartItem]);
    }
  };

  const handleConfirmConfiguredItem = (config: {
    serviceType: ServiceType;
    pricingType: 'per_piece' | 'per_size';
    length?: number;
    width?: number;
    area?: number;
    unitPrice: number;
    quantity: number;
    notes?: string;
  }) => {
    if (editingCartItemForConfig) {
      setCartItems((prev) =>
        prev.map((ci) => {
          if (ci.id === editingCartItemForConfig.id) {
            const area =
              config.pricingType === 'per_size' && config.length && config.width
                ? Number((config.length * config.width).toFixed(2))
                : undefined;
            const totalPrice =
              config.pricingType === 'per_size' && area
                ? area * config.unitPrice * config.quantity
                : config.unitPrice * config.quantity;

            return {
              ...ci,
              serviceType: config.serviceType,
              pricingType: config.pricingType,
              length: config.length,
              width: config.width,
              area,
              unitPrice: config.unitPrice,
              quantity: config.quantity,
              notes: config.notes,
              totalPrice: Number(totalPrice.toFixed(2)),
            };
          }
          return ci;
        })
      );
      setEditingCartItemForConfig(null);
    } else if (selectedServiceItemForConfig) {
      const area =
        config.pricingType === 'per_size' && config.length && config.width
          ? Number((config.length * config.width).toFixed(2))
          : undefined;
      const totalPrice =
        config.pricingType === 'per_size' && area
          ? area * config.unitPrice * config.quantity
          : config.unitPrice * config.quantity;

      const newCartItem: OrderItem = {
        id: 'ci-' + Date.now() + Math.random().toString(36).substr(2, 4),
        serviceItemId: selectedServiceItemForConfig.id,
        nameEn: selectedServiceItemForConfig.nameEn,
        nameAr: selectedServiceItemForConfig.nameAr,
        serviceType: config.serviceType,
        pricingType: config.pricingType,
        length: config.length,
        width: config.width,
        area,
        unitPrice: config.unitPrice,
        quantity: config.quantity,
        notes: config.notes,
        totalPrice: Number(totalPrice.toFixed(2)),
      };
      setCartItems((prev) => [...prev, newCartItem]);
      setSelectedServiceItemForConfig(null);
    }
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((ci) => {
          if (ci.id === id) {
            const newQty = ci.quantity + delta;
            if (newQty <= 0) return null;
            const area = ci.pricingType === 'per_size' && ci.length && ci.width ? ci.length * ci.width : undefined;
            const totalPrice = ci.pricingType === 'per_size' && area
              ? area * ci.unitPrice * newQty
              : ci.unitPrice * newQty;
            return {
              ...ci,
              quantity: newQty,
              totalPrice: Number(totalPrice.toFixed(2)),
            };
          }
          return ci;
        })
        .filter(Boolean) as OrderItem[]
    );
  };

  const handleUpdateCartNote = (id: string, notes: string) => {
    setCartItems((prev) =>
      prev.map((ci) => (ci.id === id ? { ...ci, notes } : ci))
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== id));
  };

  // Auto Client Lookup & Name Auto-Fill Handler (Scoped strictly to current intake branch)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    setClientPhone(rawVal);

    const cleanInput = rawVal.trim().replace(/\D/g, '');
    if (!cleanInput || cleanInput.length < 3) {
      if (isAutoFilledName) {
        setIsAutoFilledName(false);
      }
      return;
    }

    // 1. Check in registered client profiles FOR CURRENT INTAKE BRANCH ONLY
    const foundProfile = clientProfiles.find((cp) => {
      const phoneDigits = cp.phone.replace(/\D/g, '');
      const phoneMatches = (cleanInput && phoneDigits === cleanInput) || cp.phone.trim() === rawVal.trim();
      if (!phoneMatches) return false;

      // Strict branch isolation
      if (cp.branchId) {
        return cp.branchId === intakeBranchId;
      }
      if (cp.branchIds && cp.branchIds.length > 0) {
        return cp.branchIds.includes(intakeBranchId);
      }
      return false;
    });

    if (foundProfile) {
      setClientName(foundProfile.name);
      setIsAutoFilledName(true);
      return;
    }

    // 2. Check in order history FOR CURRENT INTAKE BRANCH ONLY
    const foundOrder = orders.find((o) => {
      if (o.branchId !== intakeBranchId) return false;
      const phoneDigits = o.clientPhone.replace(/\D/g, '');
      const phoneMatches = (cleanInput && phoneDigits === cleanInput) || o.clientPhone.trim() === rawVal.trim();
      return phoneMatches && !!o.clientName?.trim();
    });

    if (foundOrder) {
      setClientName(foundOrder.clientName);
      setIsAutoFilledName(true);
      return;
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setClientName(e.target.value);
    setIsAutoFilledName(false);
  };

  // Auto Client Discount Lookup (Scoped strictly to current intake branch)
  const matchedClientProfile = clientProfiles.find((c) => {
    const rawP = clientPhone.trim().replace(/\D/g, '');
    const cpP = c.phone.trim().replace(/\D/g, '');
    const phoneMatches = rawP !== '' && (cpP === rawP || c.phone.trim() === clientPhone.trim());
    if (!phoneMatches) return false;

    if (c.branchId) {
      return c.branchId === intakeBranchId;
    }
    if (c.branchIds && c.branchIds.length > 0) {
      return c.branchIds.includes(intakeBranchId);
    }
    return false;
  });

  const clientDiscountPercent = matchedClientProfile?.discountPercent || 0;

  // Apply & Validate Promo Code
  const handleApplyPromoCode = () => {
    setPromoError('');
    if (!promoInput.trim()) {
      setAppliedPromo(null);
      return;
    }
    const found = promoCodes.find(
      (p) => p.code.toUpperCase() === promoInput.trim().toUpperCase() && p.isActive
    );
    if (!found) {
      setPromoError(t(language, 'invalidPromoCode'));
      setAppliedPromo(null);
      return;
    }
    if (found.minOrderAmount && subtotalAfterSurge < found.minOrderAmount) {
      setPromoError(`${t(language, 'minOrderNotMet')} ${formatPrice(found.minOrderAmount)}`);
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(found);
  };

  // Calculations
  const rawSubtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const subtotalAfterSurge = rawSubtotal;

  // Client discount value
  const clientDiscountVal = clientDiscountPercent > 0
    ? subtotalAfterSurge * (clientDiscountPercent / 100)
    : 0;

  // Promo code discount value
  let promoDiscountVal = 0;
  if (appliedPromo) {
    if (appliedPromo.type === 'percentage') {
      let calc = subtotalAfterSurge * (appliedPromo.value / 100);
      if (appliedPromo.maxDiscountAmount && calc > appliedPromo.maxDiscountAmount) {
        calc = appliedPromo.maxDiscountAmount;
      }
      promoDiscountVal = calc;
    } else {
      promoDiscountVal = appliedPromo.value;
    }
  }

  const discountAmount = Math.min(
    subtotalAfterSurge,
    (discountInput || 0) + clientDiscountVal + promoDiscountVal
  );
  const taxableAmount = Math.max(0, subtotalAfterSurge - discountAmount);
  const vatRate = taxSettings.isVatEnabled ? (taxSettings.vatPercentage / 100) : 0;
  const taxAmount = taxableAmount * vatRate;
  const totalAmount = taxableAmount + taxAmount;

  // Handle Submit Order
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) {
      alert(language === 'ar' ? 'الرجاء إدخال اسم العميل ورقم الجوال' : 'Please enter client name and phone number');
      return;
    }
    if (cartItems.length === 0) {
      alert(language === 'ar' ? 'السلة فارغة! اختر ملابس من القائمة' : 'Order cart is empty! Select garments from catalog');
      return;
    }

    // Default expected ready time: 24 hours
    const readyDate = new Date();
    readyDate.setHours(readyDate.getHours() + 24);
    const readyByTime = readyDate.toISOString().replace('T', ' ').substring(0, 16);

    const created = createOrder({
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      branchId: intakeBranchId,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      items: cartItems,
      subtotal: rawSubtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      status: 'received',
      paymentStatus: 'unpaid',
      notes: orderNotes,
      isExpress: false,
      readyByTime,
      whatsappNotificationSent: false,
      appliedPromoCode: appliedPromo?.code,
      appliedClientDiscountPercent: clientDiscountPercent > 0 ? clientDiscountPercent : undefined,
    });

    // Auto-record client profile strictly under current branch if not yet saved for this branch
    const cleanDigits = clientPhone.trim().replace(/\D/g, '');
    const existingForBranch = clientProfiles.find((c) => {
      const cDigits = c.phone.replace(/\D/g, '');
      const phoneMatches = (cleanDigits && cDigits === cleanDigits) || c.phone.trim() === clientPhone.trim();
      return phoneMatches && (c.branchId === intakeBranchId || (c.branchIds && c.branchIds.includes(intakeBranchId)));
    });

    if (!existingForBranch) {
      createOrUpdateClientProfile({
        name: clientName.trim(),
        phone: clientPhone.trim(),
        branchId: intakeBranchId,
        companyId: currentUser?.companyId,
        discountPercent: 0,
      });
    }

    // Clear form
    setClientName('');
    setClientPhone('');
    setIsAutoFilledName(false);
    setCartItems([]);
    setDiscountInput(0);
    setOrderNotes('');
    setPromoInput('');
    setAppliedPromo(null);
    setPromoError('');

    // Open receipt modal automatically!
    setSelectedOrderForReceipt(created);
  };

  // Filtered orders list for tracking based on assigned branches and tracking branch filter
  const userAssignedBranchIds = assignedBranches.map((b) => b.id);
  const trackingBranchOrders = orders.filter((o) => {
    // Must belong to user's assigned branches (if any assigned)
    if (userAssignedBranchIds.length > 0 && !userAssignedBranchIds.includes(o.branchId)) {
      return false;
    }
    // Filter by selected tracking branch
    if (trackingBranchId !== 'all' && o.branchId !== trackingBranchId) {
      return false;
    }
    return true;
  });

  const filteredOrders = trackingBranchOrders.filter((ord) => {
    const matchesSearch =
      ord.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.clientPhone.includes(searchQuery) ||
      ord.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || ord.status === statusFilter;
    const matchesPayment =
      paymentFilter === 'all' ||
      (paymentFilter === 'paid' && ord.paymentStatus === 'paid') ||
      (paymentFilter === 'unpaid' && (ord.paymentStatus === 'unpaid' || ord.paymentStatus === 'partial'));

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Count active pending orders for current user
  const activePendingOrdersCount = trackingBranchOrders.filter(
    (o) => o.status === 'received' || o.status === 'in_progress'
  ).length;

  return (
    <div className="space-y-6">
      
      {/* Tab Selector Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setActiveTab('pos')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'pos'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {t(language, 'newOrderTitle')}
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            {t(language, 'tabOrders')}
            {activePendingOrdersCount > 0 && (
              <span className="bg-amber-500 text-slate-950 font-black text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full">
                {activePendingOrdersCount}
              </span>
            )}
          </button>

          {/* Conditional Tabs based on Cashier Permissions */}
          {perms.canCreatePromoCodes && (
            <button
              onClick={() => setActiveTab('promos')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'promos'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Ticket className="w-4 h-4" />
              {language === 'ar' ? 'أكواد الخصم' : 'Promo Codes'}
            </button>
          )}

          {perms.canAddItems && (
            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'catalog'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Shirt className="w-4 h-4" />
              {language === 'ar' ? 'الأصناف والأسعار' : 'Items & Prices'}
            </button>
          )}

          {perms.canManageInventory && (
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'inventory'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              {language === 'ar' ? 'المخزون' : 'Inventory'}
            </button>
          )}

          {perms.canManageClients && (
            <button
              onClick={() => setActiveTab('clients')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'clients'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              {language === 'ar' ? 'العملاء والخصومات' : 'Clients & VIP'}
            </button>
          )}

          {perms.canViewDailySummary && (
            <button
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'summary'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {language === 'ar' ? 'ملخص اليوم' : 'Daily Summary'}
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 hidden md:flex items-center gap-2 px-3 font-medium">
          <span>{t(language, 'activeUser')}: <strong className="text-slate-800">{currentUser.name}</strong></span>
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-lg border border-indigo-200/60">
            {language === 'ar' ? 'كاشير' : 'Cashier'}
          </span>
        </div>
      </div>

      {/* POS VIEW */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 7 COLS: Service Catalog & Clothing Item Picker */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Branch Selection for New Order Intake */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                        {language === 'ar' ? '🏢 فرع استلام وتسجيل الطلب' : '🏢 Order Intake Branch'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold border border-emerald-200">
                        {(() => {
                          const currB = branches.find((b) => b.id === intakeBranchId);
                          return currB ? (language === 'ar' ? currB.nameAr : currB.nameEn) : intakeBranchId;
                        })()}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-500">
                      {language === 'ar'
                        ? 'اختر الفرع المراد تسجيل الفاتورة واستلام الملابس فيه وتطبيق أسعاره'
                        : 'Choose the branch location recording this intake and applying its catalog'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Branch quick pills */}
              <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
                {assignedBranches.map((branch) => {
                  const isSelected = intakeBranchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setIntakeBranchId(branch.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? branch.nameAr : branch.nameEn}</span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Filters */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80">
              <label className="text-xs font-bold text-slate-500 mb-2 block uppercase tracking-wider">
                {t(language, 'selectCategory')}
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Garment Items Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCatalog.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 hover:border-indigo-300 transition-all space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Shirt className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {language === 'ar' ? item.nameAr : item.nameEn}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400 font-medium">
                            {language === 'ar' ? item.categoryAr : item.categoryEn}
                          </span>
                          {item.pricingType === 'per_size' && (
                            <span className="text-[9px] font-extrabold bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded-md border border-indigo-200">
                              📐 {t(language, 'perSize')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5 Service Type Buttons per item */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item, 'wash_iron')}
                      className="p-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-all text-[10px] flex flex-col justify-between"
                    >
                      <div className="text-slate-500 font-medium truncate">{t(language, 'serviceWashIron')}</div>
                      <div className="font-bold text-slate-900 mt-0.5">{formatPrice(item.prices?.wash_iron ?? 0)}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(item, 'dry_clean')}
                      className="p-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-all text-[10px] flex flex-col justify-between"
                    >
                      <div className="text-slate-500 font-medium truncate">{t(language, 'serviceDryClean')}</div>
                      <div className="font-bold text-slate-900 mt-0.5">{formatPrice(item.prices?.dry_clean ?? 0)}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(item, 'iron_only')}
                      className="p-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-all text-[10px] flex flex-col justify-between"
                    >
                      <div className="text-slate-500 font-medium truncate">{t(language, 'serviceIronOnly')}</div>
                      <div className="font-bold text-slate-900 mt-0.5">{formatPrice(item.prices?.iron_only ?? 0)}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(item, 'urgent_wash')}
                      className="p-1.5 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 hover:text-amber-900 border border-amber-200/80 transition-all text-[10px] flex flex-col justify-between"
                    >
                      <div className="text-amber-800 font-medium truncate">{t(language, 'serviceUrgentWash')}</div>
                      <div className="font-bold text-amber-950 mt-0.5">{formatPrice(item.prices?.urgent_wash ?? (item.prices?.wash_iron ? item.prices.wash_iron * 1.5 : 0))}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(item, 'urgent_iron')}
                      className="p-1.5 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 hover:text-amber-900 border border-amber-200/80 transition-all text-[10px] flex flex-col justify-between"
                    >
                      <div className="text-amber-800 font-medium truncate">{t(language, 'serviceUrgentIron')}</div>
                      <div className="font-bold text-amber-950 mt-0.5">{formatPrice(item.prices?.urgent_iron ?? (item.prices?.iron_only ? item.prices.iron_only * 1.5 : 0))}</div>
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT 5 COLS: Client Details & Order Cart */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                {t(language, 'selectedItems')}
              </h3>
              {cartItems.length > 0 && (
                <button
                  onClick={() => setCartItems([])}
                  className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t(language, 'clearOrder')}
                </button>
              )}
            </div>

            {/* Client Input Form */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t(language, 'clientInfo')}</h4>
                  <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200 flex items-center gap-1 shadow-2xs">
                    <Building2 className="w-3 h-3 text-indigo-600" />
                    <span>
                      {(() => {
                        const currB = branches.find((b) => b.id === intakeBranchId);
                        return currB ? (language === 'ar' ? currB.nameAr : currB.nameEn) : intakeBranchId;
                      })()}
                    </span>
                  </span>
                </div>
                {matchedClientProfile && matchedClientProfile.discountPercent > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center gap-1">
                    ⭐ {t(language, 'clientDiscountBadge')}: {matchedClientProfile.discountPercent}% OFF
                  </span>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t(language, 'clientPhone')} *</label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={handlePhoneChange}
                  placeholder={t(language, 'clientPhonePlaceholder')}
                  dir="ltr"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-600">{t(language, 'clientName')} *</label>
                  {isAutoFilledName && (
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                      ✓ {language === 'ar' ? 'مسجل سابقاً - تم التعبئة تلقائياً' : 'Registered - Auto-filled'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={clientName}
                  onChange={handleNameChange}
                  placeholder={language === 'ar' ? 'أدخل اسم العميل' : 'e.g. John Doe'}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            {/* Cart Items List */}
            {cartItems.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs border-2 border-dashed border-slate-200 rounded-xl">
                {t(language, 'noItemsInOrder')}
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{language === 'ar' ? item.nameAr : item.nameEn}</span>
                          {item.pricingType === 'per_size' && item.length && item.width && (
                            <span className="text-[10px] font-mono font-bold bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded-md border border-indigo-200 flex items-center gap-1">
                              📐 {item.length}m × {item.width}m = {item.area?.toFixed(2)} m²
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-indigo-600 font-medium mt-0.5">
                          {item.serviceType === 'wash_iron'
                            ? t(language, 'serviceWashIron')
                            : item.serviceType === 'dry_clean'
                            ? t(language, 'serviceDryClean')
                            : item.serviceType === 'iron_only'
                            ? t(language, 'serviceIronOnly')
                            : item.serviceType === 'urgent_wash'
                            ? t(language, 'serviceUrgentWash')
                            : t(language, 'serviceUrgentIron')} ({formatPrice(item.unitPrice)}
                          {item.pricingType === 'per_size' ? '/m²' : ''})
                        </div>
                      </div>
                      
                      <div className="font-extrabold text-slate-900 text-sm">
                        {formatPrice(item.totalPrice)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {/* Item Notes Input */}
                      <input
                        type="text"
                        value={item.notes || ''}
                        onChange={(e) => handleUpdateCartNote(item.id, e.target.value)}
                        placeholder={t(language, 'notes')}
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px] text-slate-700 w-full focus:outline-none focus:border-indigo-400"
                      />

                      {/* Edit item size / config button */}
                      <button
                        type="button"
                        onClick={() => {
                          const parentCatalog = serviceItems.find((si) => si.id === item.serviceItemId) || null;
                          setSelectedServiceItemForConfig(parentCatalog);
                          setEditingCartItemForConfig(item);
                          setIsConfigModalOpen(true);
                        }}
                        className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-200 flex items-center gap-1 font-bold text-[10px]"
                        title={t(language, 'configureItem')}
                      >
                        <Ruler className="w-3.5 h-3.5" />
                      </button>

                      {/* Qty Stepper */}
                      <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateCartQty(item.id, -1)}
                          className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs px-2">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateCartQty(item.id, 1)}
                          className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.id)}
                        className="text-slate-400 hover:text-rose-500 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Options & Calculations */}
            <div className="border-t border-slate-200 pt-4 space-y-3 text-xs">
              
              {/* Promo Code Input */}
              <div className="space-y-1 bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      setPromoError('');
                    }}
                    placeholder={language === 'ar' ? 'كود الخصم (مثال: EID2026)' : 'Promo Code (e.g. SUMMER2026)'}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromoCode}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs whitespace-nowrap shadow-sm"
                  >
                    {t(language, 'applyPromoCode')}
                  </button>
                </div>
                {appliedPromo && (
                  <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 pt-0.5">
                    ✓ {t(language, 'promoCodeApplied')} ({appliedPromo.code}: {appliedPromo.type === 'percentage' ? `${appliedPromo.value}%` : formatPrice(appliedPromo.value)})
                  </div>
                )}
                {promoError && (
                  <div className="text-[11px] font-bold text-rose-600 pt-0.5">
                    ⚠️ {promoError}
                  </div>
                )}
              </div>

              {/* Discount Input */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <span>{t(language, 'discount')} ({activeCurrencySymbol}):</span>
                  {!perms.canIssueDiscounts && (
                    <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                      🔒 {language === 'ar' ? 'غير مصرح' : 'Restricted'}
                    </span>
                  )}
                </span>
                <input
                  type="number"
                  min="0"
                  disabled={!perms.canIssueDiscounts}
                  value={discountInput || ''}
                  onChange={(e) => setDiscountInput(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className={`w-24 border rounded-lg px-2.5 py-1 text-end font-bold text-xs text-slate-900 focus:outline-none ${
                    !perms.canIssueDiscounts
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-50 border-slate-300 focus:border-indigo-500'
                  }`}
                />
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200 text-slate-600">
                <div className="flex justify-between">
                  <span>{t(language, 'subtotal')}:</span>
                  <span>{formatPrice(subtotalAfterSurge)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>{t(language, 'discount')}:</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>
                    {taxSettings.isVatEnabled && taxSettings.vatPercentage > 0
                      ? language === 'ar'
                        ? `ضريبة القيمة المضافة (${taxSettings.vatPercentage}%):`
                        : `VAT (${taxSettings.vatPercentage}%):`
                      : language === 'ar'
                      ? 'الضريبة (0% معفاة):'
                      : 'VAT (0% Exempt):'}
                  </span>
                  <span>{formatPrice(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-300">
                  <span>{t(language, 'totalAmount')}:</span>
                  <span className="text-indigo-900">{formatPrice(totalAmount)}</span>
                </div>
              </div>

              {/* Submit & Print Button */}
              <button
                type="button"
                onClick={handleCreateOrder}
                disabled={cartItems.length === 0}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                {t(language, 'createOrderAndPrint')}
              </button>

              {/* Quick Cash Drawer Kick Button in POS Cart */}
              <CashDrawerButton variant="inline" className="w-full justify-center py-2.5 mt-2.5" />

            </div>

          </div>

        </div>
      )}

      {/* ORDER TRACKING & PICKUP VIEW */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          
          {/* Branch Filter Selector Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                    {language === 'ar' ? '🏢 تصفية وتتبع الطلبات حسب الفرع' : '🏢 Filter Orders by Branch'}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-500">
                    {language === 'ar'
                      ? 'اختر الفرع لعرض طلباته فقط، أو اعرض جميع الفروع المصرحة لك'
                      : 'Select a branch to view its orders, or view all your assigned branches'}
                  </p>
                </div>
              </div>

              <div className="text-xs font-bold text-slate-500">
                {language === 'ar' ? 'إجمالي الطلبات:' : 'Total Orders:'}{' '}
                <strong className="text-indigo-900 font-extrabold">{trackingBranchOrders.length}</strong>
              </div>
            </div>

            {/* Branch Pills */}
            <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setTrackingBranchId('all')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  trackingBranchId === 'all'
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'جميع الفروع المصرحة' : 'All Assigned Branches'}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  trackingBranchId === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {orders.filter((o) => userAssignedBranchIds.length === 0 || userAssignedBranchIds.includes(o.branchId)).length}
                </span>
              </button>

              {assignedBranches.map((branch) => {
                const isSelected = trackingBranchId === branch.id;
                const branchCount = orders.filter((o) => o.branchId === branch.id).length;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setTrackingBranchId(branch.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? branch.nameAr : branch.nameEn}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isSelected ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {branchCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Status KPI Summary Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {[
              { id: 'all', label: language === 'ar' ? 'الكل' : 'All', count: trackingBranchOrders.length, color: 'text-slate-900', bg: 'bg-white' },
              { id: 'received', label: t(language, 'statusReceived'), count: trackingBranchOrders.filter((o) => o.status === 'received').length, color: 'text-indigo-700', bg: 'bg-indigo-50/70' },
              { id: 'in_progress', label: t(language, 'statusInProgress'), count: trackingBranchOrders.filter((o) => o.status === 'in_progress').length, color: 'text-amber-700', bg: 'bg-amber-50/70' },
              { id: 'ready', label: t(language, 'statusReady'), count: trackingBranchOrders.filter((o) => o.status === 'ready').length, color: 'text-emerald-700', bg: 'bg-emerald-50/70' },
              { id: 'delivered', label: t(language, 'statusDelivered'), count: trackingBranchOrders.filter((o) => o.status === 'delivered').length, color: 'text-slate-600', bg: 'bg-slate-100' },
              { id: 'cancelled', label: t(language, 'statusCancelled'), count: trackingBranchOrders.filter((o) => o.status === 'cancelled').length, color: 'text-rose-700', bg: 'bg-rose-50/70' },
            ].map((stat) => (
              <button
                key={stat.id}
                type="button"
                onClick={() => setStatusFilter(stat.id)}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${stat.bg} ${
                  statusFilter === stat.id
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className={`text-base font-black ${stat.color}`}>{stat.count}</div>
                <div className="text-[10px] font-bold text-slate-500 truncate mt-0.5">{stat.label}</div>
              </button>
            ))}
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:left-auto rtl:right-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(language, 'searchOrderPlaceholder')}
                className="w-full pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 text-xs">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
                <option value="received">{t(language, 'statusReceived')}</option>
                <option value="in_progress">{t(language, 'statusInProgress')}</option>
                <option value="ready">{t(language, 'statusReady')}</option>
                <option value="delivered">{t(language, 'statusDelivered')}</option>
                <option value="cancelled">{t(language, 'statusCancelled')}</option>
              </select>
            </div>

            {/* Payment Filter */}
            <div className="flex items-center gap-2 text-xs">
              <CreditCard className="w-4 h-4 text-slate-400" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'جميع المدفوعات' : 'All Payments'}</option>
                <option value="paid">{language === 'ar' ? 'تم الدفع' : 'Paid'}</option>
                <option value="unpaid">{language === 'ar' ? 'غير مدفوع / متبقي' : 'Unpaid / Pending'}</option>
              </select>
            </div>

          </div>

          {/* Orders Grid / List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200 space-y-2">
                <Store className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium">
                  {language === 'ar'
                    ? 'لا توجد طلبات تطابق معايير البحث والفرع المحدد.'
                    : 'No orders match your search criteria and selected branch filter.'}
                </p>
              </div>
            ) : (
              filteredOrders.map((ord) => {
                const orderBranch = branches.find((b) => b.id === ord.branchId);
                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:border-slate-300 transition-all space-y-4 relative flex flex-col justify-between"
                  >
                    
                    {/* Card Header */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono font-bold text-xs text-indigo-900 bg-indigo-50 px-2.5 py-1 rounded-md">
                          {ord.receiptNumber}
                        </span>
                        
                        {/* Branch Badge */}
                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-indigo-600" />
                          <span>
                            {orderBranch ? (language === 'ar' ? orderBranch.nameAr : orderBranch.nameEn) : ord.branchId}
                          </span>
                        </span>

                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                            ord.status === 'ready'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : ord.status === 'in_progress'
                              ? 'bg-amber-100 text-amber-800'
                              : ord.status === 'delivered'
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {t(
                            language,
                            ord.status === 'ready'
                              ? 'statusReady'
                              : ord.status === 'in_progress'
                              ? 'statusInProgress'
                              : ord.status === 'delivered'
                              ? 'statusDelivered'
                              : ord.status === 'cancelled'
                              ? 'statusCancelled'
                              : 'statusReceived'
                          )}
                        </span>
                      </div>

                      <div className="pt-2">
                        <h4 className="font-extrabold text-slate-900 text-base">{ord.clientName}</h4>
                        <div dir="ltr" className="text-xs font-mono text-slate-500">{ord.clientPhone}</div>
                      </div>
                    </div>

                    {/* Order Items summary */}
                    <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1 border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Items ({ord.items.length})</div>
                      {ord.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-slate-700 font-medium">
                          <span>{language === 'ar' ? item.nameAr : item.nameEn} (x{item.quantity})</span>
                          <span className="text-slate-500">{item.totalPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Totals & Payment Status */}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <span>{t(language, 'totalAmount')}:</span>
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md ${
                          ord.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {ord.paymentStatus === 'paid'
                            ? (language === 'ar' ? 'مدفوع' : 'PAID')
                            : (language === 'ar' ? 'غير مدفوع' : 'UNPAID')}
                        </span>
                      </span>
                      <strong className="text-sm font-black text-slate-900">{formatPrice(ord.totalAmount)}</strong>
                    </div>

                    {/* Actions Bar */}
                    <div className="pt-2 flex flex-wrap gap-2">
                      
                      {/* Mark Ready Button */}
                      {ord.status !== 'ready' && ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                        <button
                          onClick={() => {
                            updateOrderStatus(ord.id, 'ready');
                            setSelectedOrderForWhatsApp(ord);
                          }}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t(language, 'markReady')}
                        </button>
                      )}

                      {/* WhatsApp Notification Button */}
                      <button
                        onClick={() => setSelectedOrderForWhatsApp(ord)}
                        className={`p-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 ${
                          ord.whatsappNotificationSent
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        }`}
                        title={t(language, 'sendWhatsApp')}
                      >
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                        <span className="hidden sm:inline">{t(language, 'sendWhatsApp')}</span>
                      </button>

                      {/* Cancel Order Button (if Cashier has Permission) */}
                      {perms.canCancelOrders && ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => setOrderToCancel(ord)}
                          className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                          title={t(language, 'cancelOrder')}
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}

                      {/* View & Print Receipt Button */}
                      <button
                        onClick={() => setSelectedOrderForReceipt(ord)}
                        className="p-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center"
                        title={t(language, 'viewReceipt')}
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      {/* Payment & Handover Button */}
                      {ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                        <button
                          onClick={() => openPaymentModal(ord)}
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 mt-1 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{t(language, 'receivePaymentHandover')}</span>
                        </button>
                      )}

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* --- PROMO CODES MANAGER VIEW (CONDITIONAL ON PERMISSION) --- */}
      {activeTab === 'promos' && perms.canCreatePromoCodes && (
        <div className="animate-in fade-in duration-200">
          <PromosManager isCashierView={true} />
        </div>
      )}

      {/* --- CATALOG & PRICE LIST MANAGER VIEW (CONDITIONAL ON PERMISSION) --- */}
      {activeTab === 'catalog' && perms.canAddItems && (
        <div className="animate-in fade-in duration-200">
          <CatalogManager isCashierView={true} />
        </div>
      )}

      {/* --- INVENTORY STOCK MANAGER VIEW (CONDITIONAL ON PERMISSION) --- */}
      {activeTab === 'inventory' && perms.canManageInventory && (
        <div className="animate-in fade-in duration-200">
          <InventoryManager isCashierView={true} />
        </div>
      )}

      {/* --- VIP CLIENTS & DISCOUNTS MANAGER VIEW (CONDITIONAL ON PERMISSION) --- */}
      {activeTab === 'clients' && perms.canManageClients && (
        <div className="animate-in fade-in duration-200">
          <ClientsManager isCashierView={true} />
        </div>
      )}

      {/* --- DAILY SUMMARY / SHIFT VIEW (CONDITIONAL ON PERMISSION) --- */}
      {activeTab === 'summary' && perms.canViewDailySummary && (
        <div className="animate-in fade-in duration-200">
          <DailySummaryView />
        </div>
      )}

      {/* --- PAYMENT & HANDOVER MODAL WITH PROMO CODE SUPPORT --- */}
      {paymentModalOrder && (() => {
        const orderSubtotal = paymentModalOrder.subtotal || 0;
        const clientDiscountPercent = paymentModalOrder.appliedClientDiscountPercent || 0;
        const clientDiscountVal = clientDiscountPercent > 0 ? (orderSubtotal * (clientDiscountPercent / 100)) : 0;

        let promoDiscountVal = 0;
        if (handoverAppliedPromo) {
          if (handoverAppliedPromo.type === 'percentage') {
            let calc = orderSubtotal * (handoverAppliedPromo.value / 100);
            if (handoverAppliedPromo.maxDiscountAmount && calc > handoverAppliedPromo.maxDiscountAmount) {
              calc = handoverAppliedPromo.maxDiscountAmount;
            }
            promoDiscountVal = calc;
          } else {
            promoDiscountVal = handoverAppliedPromo.value;
          }
        }

        const totalRecalculatedDiscount = Math.min(orderSubtotal, clientDiscountVal + promoDiscountVal);
        const recalculatedTaxable = Math.max(0, orderSubtotal - totalRecalculatedDiscount);
        const vatRate = taxSettings?.isVatEnabled ? ((taxSettings.vatPercentage ?? 5) / 100) : 0;
        const recalculatedTaxAmount = recalculatedTaxable * vatRate;
        const recalculatedGrandTotal = recalculatedTaxable + recalculatedTaxAmount;
        const hasPriceAdjusted = Math.abs(recalculatedGrandTotal - paymentModalOrder.totalAmount) > 0.005;

        // Filter active company promo codes
        const availableActivePromos = promoCodes.filter((p) => {
          if (!p.isActive) return false;
          if (p.expiryDate && new Date(p.expiryDate) < new Date()) return false;
          if (p.minOrderAmount && orderSubtotal < p.minOrderAmount) return false;
          return true;
        });

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 space-y-5 border border-slate-200 animate-in fade-in my-8 max-h-[90vh] overflow-y-auto">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200/60">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg">
                      {t(language, 'receivePaymentHandover')}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'ar'
                        ? 'تسليم الملابس، تحصيل المبلغ، وإمكانية تطبيق كود خصم'
                        : 'Handover garments, collect payment & apply promo discounts'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPaymentModalOrder(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Quick Summary Header */}
              <div className="bg-slate-50 p-4 rounded-2xl space-y-1.5 text-xs text-slate-700 border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">{t(language, 'receiptNumber')}:</span>
                  <span className="font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-900">
                    {paymentModalOrder.receiptNumber}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">{t(language, 'clientName')}:</span>
                  <span className="font-bold text-slate-900">{paymentModalOrder.clientName}</span>
                </div>
                {paymentModalOrder.clientPhone && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">{language === 'ar' ? 'رقم الهاتف:' : 'Phone:'}</span>
                    <span className="font-mono text-slate-600">{paymentModalOrder.clientPhone}</span>
                  </div>
                )}
              </div>

              {/* --- PROMO CODE / DISCOUNT SECTION --- */}
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-amber-700" />
                    <span className="text-xs font-extrabold text-amber-950">
                      {t(language, 'applyPromoAtHandover')}
                    </span>
                  </div>

                  {handoverAppliedPromo && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      {language === 'ar' ? 'مطبّق' : 'Applied'}
                    </span>
                  )}
                </div>

                {/* Applied Promo Display */}
                {handoverAppliedPromo ? (
                  <div className="bg-white rounded-xl p-3 border border-emerald-300 shadow-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                            {handoverAppliedPromo.code}
                          </span>
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded-md border border-emerald-200">
                            {handoverAppliedPromo.type === 'percentage'
                              ? `${handoverAppliedPromo.value}% OFF`
                              : `${formatPrice(handoverAppliedPromo.value)} OFF`}
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                          {language === 'ar'
                            ? `وفرت الفاتورة: -${formatPrice(promoDiscountVal)}`
                            : `Discount savings: -${formatPrice(promoDiscountVal)}`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveHandoverPromo}
                      className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                      title={t(language, 'removePromo')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t(language, 'removePromo')}</span>
                    </button>
                  </div>
                ) : (
                  /* Promo Input Form */
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={handoverPromoInput}
                          onChange={(e) => {
                            setHandoverPromoInput(e.target.value);
                            setHandoverPromoError('');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleApplyHandoverPromo();
                            }
                          }}
                          placeholder={t(language, 'enterPromoCode')}
                          className="w-full bg-white border border-amber-300 rounded-xl px-3.5 py-2 font-mono text-xs font-bold text-slate-900 uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyHandoverPromo()}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{t(language, 'applyPromoCode')}</span>
                      </button>
                    </div>

                    {/* Quick Select Chips for Active Promos */}
                    {availableActivePromos.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-900/80 font-bold block">
                          {t(language, 'availablePromos')}:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {availableActivePromos.map((promo) => (
                            <button
                              key={promo.id}
                              type="button"
                              onClick={() => handleApplyHandoverPromo(promo.code)}
                              className="px-2.5 py-1 bg-white hover:bg-amber-100/70 text-amber-900 border border-amber-300/80 rounded-lg text-[10px] font-bold font-mono transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                            >
                              <span>{promo.code}</span>
                              <span className="text-amber-700 font-semibold font-sans">
                                ({promo.type === 'percentage' ? `${promo.value}%` : `${formatPrice(promo.value)}`})
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Promo Notifications */}
                {handoverPromoError && (
                  <div className="text-[11px] text-rose-700 font-bold bg-rose-50 border border-rose-200 p-2 rounded-lg flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{handoverPromoError}</span>
                  </div>
                )}

                {handoverPromoSuccess && (
                  <div className="text-[11px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 p-2 rounded-lg flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    <span>{handoverPromoSuccess}</span>
                  </div>
                )}
              </div>

              {/* --- RECALCULATED PRICING BREAKDOWN --- */}
              <div className="bg-slate-950 text-white rounded-2xl p-4 space-y-2 text-xs font-mono shadow-inner border border-slate-800">
                <div className="flex justify-between text-slate-400 font-sans">
                  <span>{t(language, 'orderSubtotal')}:</span>
                  <span className="font-mono">{formatPrice(orderSubtotal)}</span>
                </div>

                {clientDiscountVal > 0 && (
                  <div className="flex justify-between text-emerald-400 font-sans">
                    <span>{t(language, 'clientDiscountBadge')} ({clientDiscountPercent}%):</span>
                    <span className="font-mono">-{formatPrice(clientDiscountVal)}</span>
                  </div>
                )}

                {promoDiscountVal > 0 && (
                  <div className="flex justify-between text-amber-400 font-sans">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {language === 'ar' ? 'خصم البرومو كود' : 'Promo Code Discount'} ({handoverAppliedPromo?.code}):
                    </span>
                    <span className="font-mono font-bold">-{formatPrice(promoDiscountVal)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-300 font-sans">
                  <span>
                    {taxSettings?.isVatEnabled && (taxSettings.vatPercentage ?? 5) > 0
                      ? `${language === 'ar' ? 'ضريبة القيمة المضافة' : 'VAT'} (${taxSettings.vatPercentage}%)`
                      : (language === 'ar' ? 'الضريبة (0% معفاة)' : 'VAT (0% Exempt)')}:
                  </span>
                  <span className="font-mono">+{formatPrice(recalculatedTaxAmount)}</span>
                </div>

                <div className="flex justify-between items-center text-sm font-black text-white pt-2.5 border-t border-slate-800 font-sans">
                  <div>
                    <span className="block">{t(language, 'adjustedTotal')}:</span>
                    {hasPriceAdjusted && (
                      <span className="text-[10px] text-amber-400 font-normal block font-sans">
                        {language === 'ar'
                          ? `(تم التعديل من ${formatPrice(paymentModalOrder.totalAmount)})`
                          : `(Adjusted from ${formatPrice(paymentModalOrder.totalAmount)})`}
                      </span>
                    )}
                  </div>
                  <span className="text-emerald-400 font-mono text-base font-black">
                    {formatPrice(recalculatedGrandTotal)}
                  </span>
                </div>
              </div>

              {/* --- PAYMENT METHOD SELECTOR --- */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  {language === 'ar' ? 'طريقة استلام الدفع' : 'Payment Method'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('cash')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'cash'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'ar' ? 'كاش (نقداً)' : 'Cash'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('visa')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'visa' || selectedPaymentMethod === 'card'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    <span>{language === 'ar' ? 'بطاقة فيزا (Visa)' : 'Visa Card'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('transfer')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'transfer'
                        ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>{language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</span>
                  </button>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalOrder(null)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-all cursor-pointer"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    processPaymentAndHandover(paymentModalOrder.id, selectedPaymentMethod, {
                      appliedPromoCode: handoverAppliedPromo?.code || '',
                      discountAmount: totalRecalculatedDiscount,
                      taxAmount: recalculatedTaxAmount,
                      totalAmount: recalculatedGrandTotal,
                    });
                    triggerCashDrawer(
                      paymentModalOrder.receiptNumber,
                      recalculatedGrandTotal,
                      selectedPaymentMethod === 'visa' || selectedPaymentMethod === 'card'
                        ? (language === 'ar' ? 'بطاقة فيزا (Visa)' : 'Visa Card')
                        : selectedPaymentMethod === 'cash'
                        ? (language === 'ar' ? 'كاش (نقداً)' : 'Cash')
                        : (language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer')
                    );
                    setPaymentModalOrder(null);
                  }}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {language === 'ar'
                      ? `تأكيد الاستلام والدفع (${formatPrice(recalculatedGrandTotal)})`
                      : `Confirm & Collect (${formatPrice(recalculatedGrandTotal)})`}
                  </span>
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* --- CASH DRAWER OPENED NOTIFICATION MODAL --- */}
      {cashDrawerNotice?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center space-y-4 border-2 border-emerald-500 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600" />
            
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-inner animate-bounce">
              <Unlock className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-lg">
                {language === 'ar' ? '💰 تم فتح درج النقدية!' : '💰 Cash Drawer Opened!'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {language === 'ar'
                  ? 'تم إرسال إشارة فتح الدرج الإلكتروني واستلام المبلغ بنجاح.'
                  : 'POS cash drawer trigger signal sent & payment processed successfully.'}
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1.5 border border-slate-200 font-medium">
              <div className="flex justify-between text-slate-600">
                <span>{t(language, 'receiptNumber')}:</span>
                <strong className="font-mono text-slate-900">{cashDrawerNotice.receiptNo}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{language === 'ar' ? 'طريقة الدفع' : 'Payment Method'}:</span>
                <strong className="text-indigo-700">{cashDrawerNotice.method}</strong>
              </div>
              <div className="flex justify-between text-slate-900 pt-1 border-t border-slate-200 font-bold text-sm">
                <span>{t(language, 'totalAmount')}:</span>
                <strong className="text-emerald-700">{formatPrice(cashDrawerNotice.amount || 0)}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCashDrawerNotice(null)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              {language === 'ar' ? 'إغلاق والتأكيد' : 'Close & Done'}
            </button>
          </div>
        </div>
      )}

      {/* --- RECEIPT MODAL --- */}
      <ReceiptModal
        order={selectedOrderForReceipt}
        onClose={() => setSelectedOrderForReceipt(null)}
      />

      {/* --- WHATSAPP NOTIFICATION MODAL --- */}
      <WhatsAppModal
        order={selectedOrderForWhatsApp}
        onClose={() => setSelectedOrderForWhatsApp(null)}
      />

      {/* --- ITEM SIZE & DIMENSION CONFIG MODAL --- */}
      <ItemConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => {
          setIsConfigModalOpen(false);
          setSelectedServiceItemForConfig(null);
          setEditingCartItemForConfig(null);
        }}
        serviceItem={selectedServiceItemForConfig}
        initialOrderItem={editingCartItemForConfig}
        onConfirm={handleConfirmConfiguredItem}
      />

      {/* --- ORDER CANCEL CONFIRMATION MODAL --- */}
      {orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'إلغاء الطلب' : 'Cancel Order'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'هل أنت متأكد من إلغاء هذا الطلب نهائياً؟' : 'Are you sure you want to cancel this order?'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900 font-mono">
                #{orderToCancel.receiptNumber} — {orderToCancel.clientName}
              </div>
              <div className="text-slate-500">
                {language === 'ar' ? 'المبلغ الإجمالي:' : 'Total Amount:'} {formatPrice(orderToCancel.finalTotal)}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOrderToCancel(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'تراجع' : 'Keep Order'}
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelOrder(orderToCancel.id);
                  setOrderToCancel(null);
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تأكيد الإلغاء' : 'Yes, Cancel'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
