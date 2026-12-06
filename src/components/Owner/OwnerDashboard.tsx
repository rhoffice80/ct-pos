import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { t } from '../../translations';
import { CashierDashboard } from '../Cashier/CashierDashboard';
import { CatalogManager } from '../CatalogManager';
import { InventoryManager } from '../InventoryManager';
import { ClientsManager } from '../ClientsManager';
import { PromosManager } from '../PromosManager';
import { CashierPermissionsModal } from '../CashierPermissionsModal';
import { User, AdminPermissions, Branch, CompanyProfile } from '../../types';
import {
  SUPPORTED_CURRENCIES,
  DEFAULT_CURRENCY,
  getCurrencyInfo,
  getCurrencySymbol,
  formatCurrency,
  resolveUserCurrency,
} from '../../utils/currency';
import {
  Crown,
  Building2,
  Users,
  Lock,
  Unlock,
  Shield,
  BarChart3,
  TrendingUp,
  DollarSign,
  Coins,
  Plus,
  CheckCircle2,
  XCircle,
  PieChart,
  Edit3,
  Trash2,
  MapPin,
  Phone,
  Mail,
  UserCheck,
  UserX,
  FileText,
  ShoppingBag,
  Store,
  Shirt,
  PackageCheck,
  Ticket,
  Clock,
  Send,
  Printer,
  Sliders,
  Settings,
  Search,
  Filter,
  Check,
  AlertTriangle,
  Receipt,
  Globe,
  User as UserIcon,
  UserCog,
  Save,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  X,
} from 'lucide-react';

type OwnerTab =
  | 'companies'
  | 'users'
  | 'profile'
  | 'catalog'
  | 'inventory'
  | 'clients'
  | 'promos'
  | 'financials'
  | 'settings'
  | 'pos';

export const OwnerDashboard: React.FC = () => {
  const {
    language,
    currentUser,
    users,
    companies,
    branches,
    orders,
    taxSettings,
    updateTaxSettings,
    createUser,
    updateUser,
    deleteUser,
    toggleUserBlock,
    updateAdminPermissions,
    updateAdminBranchLimit,
    createCompanyProfile,
    updateCompanyProfile,
    assignCompanyToAdmin,
    deleteCompanyProfile,
    createBranch,
    deleteBranch,
    formatPrice,
    activeCurrencySymbol,
    activeCurrency,
  } = useApp();

  if (currentUser?.role !== 'owner') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center max-w-md mx-auto my-12 text-rose-800 space-y-2">
        <h3 className="font-bold text-lg">Access Denied / غير مصرح بالدخول</h3>
        <p className="text-xs text-rose-600">
          {language === 'ar'
            ? 'هذه اللوحة مخصصة فقط لمالك النظام (Owner)'
            : 'This dashboard is restricted strictly to Owner accounts.'}
        </p>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<OwnerTab>('companies');

  // Filter users by role
  const adminUsers = users.filter((u) => u.role === 'admin');
  const cashierUsers = users.filter((u) => u.role === 'cashier');

  // Total system metrics
  const totalSystemRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  const totalSystemOrders = orders.length;

  // --- STATE FOR COMPANY PROFILES ---
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [compNameEn, setCompNameEn] = useState('');
  const [compNameAr, setCompNameAr] = useState('');
  const [compCurrency, setCompCurrency] = useState('OMR');
  const [compCr, setCompCr] = useState('');
  const [compVat, setCompVat] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compAddress, setCompAddress] = useState('');
  const [compAdminId, setCompAdminId] = useState('');
  const [companySearchQuery, setCompanySearchQuery] = useState('');

  // --- STATE FOR USERS & ACCESS SEARCH & FILTER ---
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'admin' | 'cashier' | 'blocked'>('all');

  // --- STATE FOR ADDING BRANCH TO A COMPANY ---
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [targetCompanyForBranch, setTargetCompanyForBranch] = useState<CompanyProfile | null>(null);
  const [newBranchEn, setNewBranchEn] = useState('');
  const [newBranchAr, setNewBranchAr] = useState('');
  const [newBranchAddrEn, setNewBranchAddrEn] = useState('');
  const [newBranchAddrAr, setNewBranchAddrAr] = useState('');
  const [newBranchPhone, setNewBranchPhone] = useState('');
  const [newBranchVat, setNewBranchVat] = useState('');

  // --- STATE FOR CREATING NEW USER (ADMIN / CASHIER) ---
  const [newUserRole, setNewUserRole] = useState<'admin' | 'cashier'>('admin');
  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [selectedCompanyIdForUser, setSelectedCompanyIdForUser] = useState('');
  const [customCompanyName, setCustomCompanyName] = useState('');
  const [selectedBranchIdForCashier, setSelectedBranchIdForCashier] = useState('');
  const [newUserBranchLimitMode, setNewUserBranchLimitMode] = useState<'unlimited' | 'custom'>('custom');
  const [newUserBranchLimit, setNewUserBranchLimit] = useState<number>(3);

  // --- STATE FOR CASHIER PERMISSIONS MODAL ---
  const [selectedCashierForPerms, setSelectedCashierForPerms] = useState<User | null>(null);
  const [isCashierPermsModalOpen, setIsCashierPermsModalOpen] = useState(false);

  // --- STATE FOR EDITING ADMIN / USER ---
  const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
  const [editAdminName, setEditAdminName] = useState('');
  const [editAdminUsername, setEditAdminUsername] = useState('');
  const [editAdminPassword, setEditAdminPassword] = useState('');
  const [editAdminEmail, setEditAdminEmail] = useState('');
  const [editAdminPhone, setEditAdminPhone] = useState('');
  const [editAdminCompanyId, setEditAdminCompanyId] = useState('');
  const [editAdminBranchLimitMode, setEditAdminBranchLimitMode] = useState<'unlimited' | 'custom'>('unlimited');
  const [editAdminBranchLimit, setEditAdminBranchLimit] = useState<number>(3);

  // --- STATE FOR GLOBAL TAX & SETTINGS ---
  const [vatRateInput, setVatRateInput] = useState<number>(taxSettings.taxRatePercent);
  const [isVatEnabled, setIsVatEnabled] = useState<boolean>(taxSettings.isTaxEnabled);
  const [vatNumberInput, setVatNumberInput] = useState<string>(taxSettings.vatRegistrationNumber || '');
  const [receiptFooterInput, setReceiptFooterInput] = useState<string>(taxSettings.receiptTaxNoteAr || '');

  // --- STATE FOR OWNER PROFILE EDITING ---
  const [ownerName, setOwnerName] = useState(currentUser?.name || '');
  const [ownerUsername, setOwnerUsername] = useState(currentUser?.username || '');
  const [ownerPassword, setOwnerPassword] = useState(currentUser?.password || '');
  const [ownerEmail, setOwnerEmail] = useState(currentUser?.email || '');
  const [ownerPhone, setOwnerPhone] = useState(currentUser?.phone || '');
  const [ownerCompanyName, setOwnerCompanyName] = useState(currentUser?.companyName || '');
  const [showOwnerPassword, setShowOwnerPassword] = useState(false);
  const [ownerFeedback, setOwnerFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // --- STATE FOR IN-APP DELETE CONFIRMATION MODAL ---
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'company' | 'user' | 'branch';
    id: string;
    name: string;
    warning?: string;
  } | null>(null);

  // --- STATE FOR COLLAPSIBLE CASHIERS UNDER ADMIN IN USERS & ACCESS ---
  const [expandedAdminCashiers, setExpandedAdminCashiers] = useState<Record<string, boolean>>({});
  const [expandedUnassignedCashiers, setExpandedUnassignedCashiers] = useState<boolean>(true);

  const toggleAdminCashiers = (adminId: string) => {
    setExpandedAdminCashiers((prev) => {
      const current = prev[adminId] !== undefined ? prev[adminId] : true;
      return {
        ...prev,
        [adminId]: !current,
      };
    });
  };

  const handleToggleAllAdminCashiers = (expand: boolean) => {
    const nextState: Record<string, boolean> = {};
    users.filter((u) => u.role === 'admin').forEach((admin) => {
      nextState[admin.id] = expand;
    });
    setExpandedAdminCashiers(nextState);
    setExpandedUnassignedCashiers(expand);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'company') {
      deleteCompanyProfile(deleteTarget.id);
    } else if (deleteTarget.type === 'user') {
      deleteUser(deleteTarget.id);
    } else if (deleteTarget.type === 'branch') {
      deleteBranch(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  useEffect(() => {
    if (currentUser) {
      setOwnerName(currentUser.name || '');
      setOwnerUsername(currentUser.username || '');
      setOwnerPassword(currentUser.password || '');
      setOwnerEmail(currentUser.email || '');
      setOwnerPhone(currentUser.phone || '');
      setOwnerCompanyName(currentUser.companyName || '');
    }
  }, [currentUser]);

  const handleSaveOwnerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setOwnerFeedback(null);

    const trimmedName = ownerName.trim();
    const trimmedUsername = ownerUsername.trim().toLowerCase();
    const trimmedPassword = ownerPassword.trim();
    const trimmedEmail = ownerEmail.trim();
    const trimmedPhone = ownerPhone.trim();
    const trimmedComp = ownerCompanyName.trim();

    if (!trimmedName) {
      setOwnerFeedback({
        type: 'error',
        message: language === 'ar' ? 'الرجاء إدخال الاسم الكامل' : 'Please enter full name',
      });
      return;
    }

    if (!trimmedUsername) {
      setOwnerFeedback({
        type: 'error',
        message: language === 'ar' ? 'الرجاء إدخال اسم المستخدم' : 'Please enter username',
      });
      return;
    }

    const duplicate = users.find(
      (u) => u.id !== currentUser.id && u.username.toLowerCase() === trimmedUsername
    );
    if (duplicate) {
      setOwnerFeedback({
        type: 'error',
        message: language === 'ar' ? 'اسم المستخدم هذا محجوز مسبقاً لمستخدم آخر' : 'This username is already taken',
      });
      return;
    }

    const updatedOwner: User = {
      ...currentUser,
      name: trimmedName,
      username: trimmedUsername,
      password: trimmedPassword || currentUser.password || 'password123',
      email: trimmedEmail || undefined,
      phone: trimmedPhone || currentUser.phone || '+968 99 000 000',
      companyName: trimmedComp || currentUser.companyName,
    };

    updateUser(updatedOwner);
    setOwnerFeedback({
      type: 'success',
      message: language === 'ar' ? 'تم حفظ وتحديث بيانات المالك العام بنجاح!' : 'Owner profile updated successfully!',
    });
  };

  // Handlers for Company Profiles
  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compNameEn.trim() || !compNameAr.trim()) return;

    if (editingCompanyId) {
      updateCompanyProfile({
        id: editingCompanyId,
        nameEn: compNameEn.trim(),
        nameAr: compNameAr.trim(),
        currency: compCurrency || DEFAULT_CURRENCY,
        crNumber: compCr.trim() || undefined,
        vatNumber: compVat.trim() || undefined,
        phone: compPhone.trim() || undefined,
        email: compEmail.trim() || undefined,
        address: compAddress.trim() || undefined,
        assignedAdminId: compAdminId || undefined,
        createdAt: companies.find((c) => c.id === editingCompanyId)?.createdAt || new Date().toISOString().substring(0, 10),
      });

      if (compAdminId) {
        assignCompanyToAdmin(editingCompanyId, compAdminId);
      } else {
        assignCompanyToAdmin(editingCompanyId, undefined);
      }

      setEditingCompanyId(null);
      alert(language === 'ar' ? 'تم تحديث ملف الشركة وتعيين العملة بنجاح' : 'Company profile & currency updated successfully');
    } else {
      const created = createCompanyProfile({
        nameEn: compNameEn.trim(),
        nameAr: compNameAr.trim(),
        currency: compCurrency || DEFAULT_CURRENCY,
        crNumber: compCr.trim() || undefined,
        vatNumber: compVat.trim() || undefined,
        phone: compPhone.trim() || undefined,
        email: compEmail.trim() || undefined,
        address: compAddress.trim() || undefined,
        assignedAdminId: compAdminId || undefined,
      });

      if (compAdminId) {
        assignCompanyToAdmin(created.id, compAdminId);
      }

      alert(language === 'ar' ? 'تم إنشاء ملف الشركة بالعملة المحددة بنجاح' : 'Company profile created with selected currency successfully');
    }

    setCompNameEn('');
    setCompNameAr('');
    setCompCurrency(DEFAULT_CURRENCY);
    setCompCr('');
    setCompVat('');
    setCompPhone('');
    setCompEmail('');
    setCompAddress('');
    setCompAdminId('');
  };

  const handleStartEditCompany = (comp: CompanyProfile) => {
    setEditingCompanyId(comp.id);
    setCompNameEn(comp.nameEn);
    setCompNameAr(comp.nameAr);
    setCompCurrency(comp.currency || DEFAULT_CURRENCY);
    setCompCr(comp.crNumber || '');
    setCompVat(comp.vatNumber || '');
    setCompPhone(comp.phone || '');
    setCompEmail(comp.email || '');
    setCompAddress(comp.address || '');
    setCompAdminId(comp.assignedAdminId || '');
  };

  const handleAddBranchToCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCompanyForBranch || !newBranchEn.trim() || !newBranchAr.trim()) return;

    createBranch({
      companyId: targetCompanyForBranch.id,
      nameEn: newBranchEn.trim(),
      nameAr: newBranchAr.trim(),
      addressEn: newBranchAddrEn.trim() || targetCompanyForBranch.address || 'Muscat, Oman',
      addressAr: newBranchAddrAr.trim() || targetCompanyForBranch.address || 'مسقط، عمان',
      phone: newBranchPhone.trim() || targetCompanyForBranch.phone || '+968 24 000 000',
      taxNumber: newBranchVat.trim() || targetCompanyForBranch.vatNumber || 'OM1100223344',
    });

    setShowAddBranchModal(false);
    setTargetCompanyForBranch(null);
    setNewBranchEn('');
    setNewBranchAr('');
    setNewBranchAddrEn('');
    setNewBranchAddrAr('');
    setNewBranchPhone('');
    setNewBranchVat('');

    alert(language === 'ar' ? 'تمت إضافة الفرع للشركة بنجاح' : 'Branch added to company successfully');
  };

  // Handlers for User Creation (Admin / Cashier)
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserUsername.trim() || !newUserPassword.trim()) return;

    let targetCompId = selectedCompanyIdForUser;
    let targetCompName = '';

    if (selectedCompanyIdForUser === 'new_custom') {
      if (!customCompanyName.trim()) {
        alert(language === 'ar' ? 'الرجاء إدخال اسم الشركة الجديد' : 'Please enter the new company name');
        return;
      }
      const createdComp = createCompanyProfile({
        nameEn: customCompanyName.trim(),
        nameAr: customCompanyName.trim(),
      });
      targetCompId = createdComp.id;
      targetCompName = createdComp.nameEn;
    } else if (selectedCompanyIdForUser) {
      const found = companies.find((c) => c.id === selectedCompanyIdForUser);
      if (found) {
        targetCompName = found.nameEn;
      }
    }

    const targetComp = targetCompId ? companies.find((c) => c.id === targetCompId) : undefined;
    const targetCurrency = targetComp?.currency || DEFAULT_CURRENCY;

    // STRICT CHECK: An Admin cannot be created without a valid Company Profile
    if (newUserRole === 'admin') {
      if (!targetCompId) {
        alert(
          language === 'ar'
            ? 'غير مسموح بإنشاء حساب مدير بدون ملف شركة. يرجى إنشاء ملف الشركة أولاً من تبويب الشركات أو اختياره من القائمة.'
            : 'Creating an Admin without a Company Profile is not allowed. Please create a Company Profile first or select an existing one.'
        );
        return;
      }

      const companyBranches = branches.filter((b) => b.companyId === targetCompId).map((b) => b.id);
      createUser({
        name: newUserName.trim(),
        username: newUserUsername.trim().toLowerCase(),
        password: newUserPassword.trim(),
        email: newUserEmail.trim() || undefined,
        phone: newUserPhone.trim() || '+968 91 234 567',
        role: 'admin',
        currency: targetCurrency,
        companyId: targetCompId,
        companyName: targetCompName,
        branchIds: companyBranches,
        maxBranchesLimit: newUserBranchLimitMode === 'custom' ? Math.max(1, Number(newUserBranchLimit) || 1) : undefined,
        adminPermissions: {
          canManagePricing: true,
          canViewFinancials: true,
          canManageCashiers: true,
          canManageInventory: true,
          canIssueDiscounts: true,
          canDeleteOrders: true,
        },
      });

      if (targetCompId) {
        const newAdminUser = users.find((u) => u.username === newUserUsername.trim().toLowerCase());
        if (newAdminUser) {
          assignCompanyToAdmin(targetCompId, newAdminUser.id);
        }
      }
      alert(language === 'ar' ? 'تم إنشاء حساب مدير الشركة وتعيينه للملف بنجاح' : 'Admin account created & assigned to company profile successfully');
    } else {
      let cashierCurrency = targetCurrency;
      if ((!targetCompId || !cashierCurrency) && selectedBranchIdForCashier) {
        const br = branches.find((b) => b.id === selectedBranchIdForCashier);
        if (br?.companyId) {
          const comp = companies.find((c) => c.id === br.companyId);
          if (comp?.currency) cashierCurrency = comp.currency;
        }
      }

      createUser({
        name: newUserName.trim(),
        username: newUserUsername.trim().toLowerCase(),
        password: newUserPassword.trim(),
        email: newUserEmail.trim() || undefined,
        phone: newUserPhone.trim() || '+968 96 000 000',
        role: 'cashier',
        currency: cashierCurrency || DEFAULT_CURRENCY,
        companyId: targetCompId || undefined,
        companyName: targetCompName || 'Laundry Group',
        branchIds: selectedBranchIdForCashier ? [selectedBranchIdForCashier] : [branches[0]?.id || 'b1'],
        cashierPermissions: {
          canIssueDiscounts: true,
          canCancelOrders: false,
          canEditReadyOrders: true,
          canViewDailySummary: true,
          canCreatePromoCodes: false,
          canAddItems: false,
          canManageInventory: false,
          canManageClients: false,
        },
      });
      alert(language === 'ar' ? 'تم إنشاء حساب الكاشير بنجاح' : 'Cashier account created successfully');
    }

    setNewUserName('');
    setNewUserUsername('');
    setNewUserPassword('');
    setNewUserEmail('');
    setNewUserPhone('');
    setSelectedCompanyIdForUser('');
    setCustomCompanyName('');
    setSelectedBranchIdForCashier('');
  };

  const handleStartEditAdmin = (admin: User) => {
    setEditingAdmin(admin);
    setEditAdminName(admin.name);
    setEditAdminUsername(admin.username);
    setEditAdminPassword(admin.password || '');
    setEditAdminEmail(admin.email || '');
    setEditAdminPhone(admin.phone || '');
    setEditAdminCompanyId(admin.companyId || '');
    if (typeof admin.maxBranchesLimit === 'number' && admin.maxBranchesLimit > 0) {
      setEditAdminBranchLimitMode('custom');
      setEditAdminBranchLimit(admin.maxBranchesLimit);
    } else {
      setEditAdminBranchLimitMode('unlimited');
      setEditAdminBranchLimit(3);
    }
  };

  const handleSaveAdminEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin || !editAdminName.trim() || !editAdminUsername.trim()) return;

    let targetCompName = editingAdmin.companyName;
    let targetCurrency = editingAdmin.currency;
    if (editAdminCompanyId) {
      const comp = companies.find((c) => c.id === editAdminCompanyId);
      if (comp) {
        targetCompName = comp.nameEn;
        if (comp.currency) targetCurrency = comp.currency;
      }
    }

    const compBranches = branches.filter((b) => b.companyId === editAdminCompanyId).map((b) => b.id);

    const updatedUser: User = {
      ...editingAdmin,
      name: editAdminName.trim(),
      username: editAdminUsername.trim().toLowerCase(),
      password: editAdminPassword.trim() || editingAdmin.password,
      email: editAdminEmail.trim() || undefined,
      phone: editAdminPhone.trim() || '+968 90 000 000',
      currency: targetCurrency,
      companyId: editAdminCompanyId || undefined,
      companyName: targetCompName,
      branchIds: compBranches.length > 0 ? compBranches : editingAdmin.branchIds,
      maxBranchesLimit: editAdminBranchLimitMode === 'custom' ? Math.max(1, Number(editAdminBranchLimit) || 1) : undefined,
    };

    updateUser(updatedUser);

    if (editAdminCompanyId) {
      assignCompanyToAdmin(editAdminCompanyId, editingAdmin.id);
    }

    setEditingAdmin(null);
    alert(language === 'ar' ? 'تم تحديث الحساب بنجاح' : 'Account updated successfully');
  };

  const handleSaveGlobalTax = (e: React.FormEvent) => {
    e.preventDefault();
    updateTaxSettings({
      taxRatePercent: vatRateInput,
      isTaxEnabled: isVatEnabled,
      vatRegistrationNumber: vatNumberInput.trim() || undefined,
      receiptTaxNoteAr: receiptFooterInput.trim() || undefined,
    });
    alert(language === 'ar' ? 'تم حفظ إعدادات الضريبة والنظام بنجاح' : 'Global tax & system settings saved successfully');
  };

  return (
    <div className="space-y-6">
      
      {/* OWNER HERO STRIP - OVERALL APP CONTROL */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6 border border-amber-800/40 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2.5">
            <Crown className="w-4 h-4 text-amber-400" />
            <span>{language === 'ar' ? 'التحكم الشامل بالنظام • المالك العام' : 'Overall System Boss • Superadmin Access'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{t(language, 'ownerTitle')}</h2>
          <p className="text-xs sm:text-sm text-amber-100/80 max-w-2xl mt-1.5 leading-relaxed">
            {language === 'ar'
              ? 'بصفتك المالك العام، لديك كامل الصلاحيات والسيطرة الشاملة على كافة الشركات، الفروع، الحسابات، الأسعار، المخزون، والتقارير المالية بدون قيود.'
              : 'As the System Owner, you have complete global authority over all laundry companies, branch networks, accounts, master pricing, inventory, and system-wide financials.'}
          </p>
        </div>

        {/* Quick System-Wide Counter Badges & Edit Profile Shortcut */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold relative z-10">
          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2.5 px-4 py-2.5 bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-100 hover:text-white rounded-2xl transition-all cursor-pointer shadow-lg group backdrop-blur-xs"
            title={language === 'ar' ? 'تعديل بيانات الحساب والملف الشخصي' : 'Edit my profile information & credentials'}
          >
            <UserCog className="w-5 h-5 text-amber-300 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <div className="text-xs font-black text-white flex items-center gap-1">
                <span>{language === 'ar' ? 'تعديل بياناتي' : 'Edit My Profile'}</span>
                <Edit3 className="w-3 h-3 text-amber-300" />
              </div>
              <div className="text-[10px] text-amber-200/80 font-normal">@{currentUser?.username || 'owner'}</div>
            </div>
          </button>

          <div className="bg-slate-900/90 border border-slate-700/80 px-4 py-3 rounded-2xl text-center shadow-md">
            <div className="text-amber-400 font-mono text-lg font-black">{companies.length}</div>
            <div className="text-[10px] text-slate-400">{language === 'ar' ? 'الشركات' : 'Companies'}</div>
          </div>
          <div className="bg-slate-900/90 border border-slate-700/80 px-4 py-3 rounded-2xl text-center shadow-md">
            <div className="text-indigo-400 font-mono text-lg font-black">{branches.length}</div>
            <div className="text-[10px] text-slate-400">{language === 'ar' ? 'الفروع' : 'Branches'}</div>
          </div>
          <div className="bg-slate-900/90 border border-slate-700/80 px-4 py-3 rounded-2xl text-center shadow-md">
            <div className="text-emerald-400 font-mono text-lg font-black">{adminUsers.length + cashierUsers.length}</div>
            <div className="text-[10px] text-slate-400">{language === 'ar' ? 'المستخدمين' : 'Staff'}</div>
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE OWNER NAVIGATION TABS */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-200 flex flex-wrap items-center gap-1.5 sm:gap-2">
        
        <button
          onClick={() => setActiveTab('companies')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'companies'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{t(language, 'tabCompanies')}</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'users'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{language === 'ar' ? 'المستخدمين والصلاحيات' : 'Users & Access'}</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>{t(language, 'ownerProfile')}</span>
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'catalog'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Shirt className="w-4 h-4" />
          <span>{language === 'ar' ? 'الخدمات والأسعار' : 'Master Catalog'}</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'inventory'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          <span>{language === 'ar' ? 'المخزون العام' : 'Inventory'}</span>
        </button>

        <button
          onClick={() => setActiveTab('clients')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'clients'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>{language === 'ar' ? 'دليل العملاء' : 'Clients & VIP'}</span>
        </button>

        <button
          onClick={() => setActiveTab('promos')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'promos'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>{language === 'ar' ? 'أكواد الخصم' : 'Promo Codes'}</span>
        </button>

        <button
          onClick={() => setActiveTab('financials')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'financials'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{t(language, 'tabFinancials')}</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'settings'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{language === 'ar' ? 'إعدادات النظام والضريبة' : 'System & VAT'}</span>
        </button>

        <button
          onClick={() => setActiveTab('pos')}
          className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'pos'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
              : 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{language === 'ar' ? 'شاشة الكاشير (POS)' : 'Cashier POS'}</span>
        </button>

      </div>

      {/* ==================== TAB 1: COMPANIES & MULTI-BRANCH NETWORK ==================== */}
      {activeTab === 'companies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-200">
          
          {/* Create / Edit Company Profile Form (5 COLS) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-600" />
                {editingCompanyId ? t(language, 'editCompanyProfile') : t(language, 'createCompanyProfile')}
              </h3>
              {editingCompanyId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCompanyId(null);
                    setCompNameEn('');
                    setCompNameAr('');
                    setCompCurrency(DEFAULT_CURRENCY);
                    setCompCr('');
                    setCompVat('');
                    setCompPhone('');
                    setCompEmail('');
                    setCompAddress('');
                    setCompAdminId('');
                  }}
                  className="text-xs text-rose-600 hover:underline"
                >
                  {language === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
                </button>
              )}
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'companyNameEn')} *</label>
                  <input
                    type="text"
                    value={compNameEn}
                    onChange={(e) => setCompNameEn(e.target.value)}
                    placeholder="e.g. Clean&Bright Group"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'companyNameAr')} *</label>
                  <input
                    type="text"
                    value={compNameAr}
                    onChange={(e) => setCompNameAr(e.target.value)}
                    placeholder="مجموعة النظافة عمان"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* CURRENCY SELECTOR FOR COMPANY PROFILE */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1.5">
                <label className="block font-bold text-amber-950 mb-0.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-600" />
                    {language === 'ar' ? 'العملة المعتمدة للشركة *' : 'Company Default Currency *'}
                  </span>
                  <span className="text-[10px] text-amber-800 font-semibold bg-amber-100/90 px-2 py-0.5 rounded-md border border-amber-300">
                    {language === 'ar' ? 'تُطبّق تلقائياً على كافة مستخدمي الشركة' : 'Inherited by all company users'}
                  </span>
                </label>
                <select
                  value={compCurrency}
                  onChange={(e) => setCompCurrency(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-lg px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-amber-600 text-xs shadow-2xs"
                  required
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} - {language === 'ar' ? c.nameAr : c.nameEn} ({language === 'ar' ? c.symbolAr : c.symbolEn})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-amber-800 leading-normal">
                  {language === 'ar'
                    ? 'عند تعيين هذه العملة، سيتم تطبيقها تلقائياً على كافة المدراء والكاشيرية التابعين لملف هذه الشركة في شاشات البيع والتقارير والفواتير.'
                    : 'Setting this currency will automatically assign it to all admin and cashier users linked to this company profile for POS, receipts, and reports.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'crNumber')}</label>
                  <input
                    type="text"
                    value={compCr}
                    onChange={(e) => setCompCr(e.target.value)}
                    placeholder="CR-1029384"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'vatNumber')}</label>
                  <input
                    type="text"
                    value={compVat}
                    onChange={(e) => setCompVat(e.target.value)}
                    placeholder="OM1100223344"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'companyPhone')}</label>
                  <input
                    type="tel"
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                    placeholder="+968 24 XXX XXX"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'companyEmail')}</label>
                  <input
                    type="email"
                    value={compEmail}
                    onChange={(e) => setCompEmail(e.target.value)}
                    placeholder="info@company.om"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'companyAddress')}</label>
                <input
                  type="text"
                  value={compAddress}
                  onChange={(e) => setCompAddress(e.target.value)}
                  placeholder="e.g. Sultan Qaboos St, Muscat, Oman"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* ASSIGN TO ADMIN ACCOUNT DROPDOWN */}
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 space-y-1">
                <label className="block font-bold text-amber-950 mb-1 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-amber-700" />
                  {t(language, 'assignAdmin')}
                </label>
                <select
                  value={compAdminId}
                  onChange={(e) => setCompAdminId(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:border-amber-600"
                >
                  <option value="">-- {t(language, 'unassignedAdmin')} --</option>
                  {adminUsers.map((admin) => (
                    <option key={admin.id} value={admin.id}>
                      {admin.name} ({admin.username})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-amber-800 italic">
                  {language === 'ar'
                    ? 'سيتم ربط هذا المدير بهذه الشركة وكافة الفروع التابعة لها وتعيين عملتها له'
                    : 'Assigning an admin links this company profile, its branches, and its currency to their account.'}
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all mt-2 flex items-center justify-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                {editingCompanyId ? t(language, 'editCompanyProfile') : t(language, 'createCompanyProfile')}
              </button>
            </form>
          </div>

          {/* LIST OF COMPANY PROFILES (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Header & Search Bar Row */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-600" />
                  <span>{t(language, 'companyProfilesTitle')}</span>
                </h3>
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono font-bold">
                  {companies.length} {language === 'ar' ? 'شركات مسجلة' : 'Companies registered'}
                </span>
              </div>

              {/* SEARCH BAR IN COMPANY PROFILES */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={companySearchQuery}
                  onChange={(e) => setCompanySearchQuery(e.target.value)}
                  placeholder={
                    language === 'ar'
                      ? 'بحث بالاسم، السجل التجاري، الضريبة، الهاتف، العملة، أو المدير...'
                      : 'Search companies by name, CR, VAT, phone, email, currency, admin...'
                  }
                  className="w-full bg-white border border-slate-200 rounded-xl ps-9 pe-9 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 shadow-2xs placeholder:text-slate-400"
                />
                {companySearchQuery && (
                  <button
                    type="button"
                    onClick={() => setCompanySearchQuery('')}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Search Result Count Chip */}
              {companySearchQuery.trim() && (
                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span>
                    {language === 'ar'
                      ? `تم العثور على ${
                          companies.filter((c) => {
                            const q = companySearchQuery.toLowerCase().trim();
                            const assignedAdmin = adminUsers.find((u) => u.id === c.assignedAdminId || u.companyId === c.id);
                            return (
                              c.nameEn.toLowerCase().includes(q) ||
                              c.nameAr.toLowerCase().includes(q) ||
                              (c.crNumber && c.crNumber.toLowerCase().includes(q)) ||
                              (c.vatNumber && c.vatNumber.toLowerCase().includes(q)) ||
                              (c.phone && c.phone.toLowerCase().includes(q)) ||
                              (c.email && c.email.toLowerCase().includes(q)) ||
                              (c.address && c.address.toLowerCase().includes(q)) ||
                              (c.currency && c.currency.toLowerCase().includes(q)) ||
                              (assignedAdmin && (assignedAdmin.name.toLowerCase().includes(q) || assignedAdmin.username.toLowerCase().includes(q)))
                            );
                          }).length
                        } من أصل ${companies.length} شركة`
                      : `Showing ${
                          companies.filter((c) => {
                            const q = companySearchQuery.toLowerCase().trim();
                            const assignedAdmin = adminUsers.find((u) => u.id === c.assignedAdminId || u.companyId === c.id);
                            return (
                              c.nameEn.toLowerCase().includes(q) ||
                              c.nameAr.toLowerCase().includes(q) ||
                              (c.crNumber && c.crNumber.toLowerCase().includes(q)) ||
                              (c.vatNumber && c.vatNumber.toLowerCase().includes(q)) ||
                              (c.phone && c.phone.toLowerCase().includes(q)) ||
                              (c.email && c.email.toLowerCase().includes(q)) ||
                              (c.address && c.address.toLowerCase().includes(q)) ||
                              (c.currency && c.currency.toLowerCase().includes(q)) ||
                              (assignedAdmin && (assignedAdmin.name.toLowerCase().includes(q) || assignedAdmin.username.toLowerCase().includes(q)))
                            );
                          }).length
                        } of ${companies.length} companies`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompanySearchQuery('')}
                    className="text-amber-600 hover:underline font-semibold"
                  >
                    {language === 'ar' ? 'إعادة التعيين' : 'Clear search'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {(() => {
                const filteredCompanies = companies.filter((comp) => {
                  if (!companySearchQuery.trim()) return true;
                  const q = companySearchQuery.toLowerCase().trim();
                  const assignedAdmin = adminUsers.find((u) => u.id === comp.assignedAdminId || u.companyId === comp.id);
                  return (
                    comp.nameEn.toLowerCase().includes(q) ||
                    comp.nameAr.toLowerCase().includes(q) ||
                    (comp.crNumber && comp.crNumber.toLowerCase().includes(q)) ||
                    (comp.vatNumber && comp.vatNumber.toLowerCase().includes(q)) ||
                    (comp.phone && comp.phone.toLowerCase().includes(q)) ||
                    (comp.email && comp.email.toLowerCase().includes(q)) ||
                    (comp.address && comp.address.toLowerCase().includes(q)) ||
                    (comp.currency && comp.currency.toLowerCase().includes(q)) ||
                    (assignedAdmin && (assignedAdmin.name.toLowerCase().includes(q) || assignedAdmin.username.toLowerCase().includes(q)))
                  );
                });

                if (filteredCompanies.length === 0) {
                  return (
                    <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                        <Search className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        {language === 'ar' ? 'لا توجد شركات مطابقة للبحث' : 'No matching company profiles'}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        {language === 'ar'
                          ? `لم يتم العثور على أي نتائج لكلمة البحث "${companySearchQuery}". جرب كلمة بحث أخرى.`
                          : `No company matched "${companySearchQuery}". Try adjusting your search term.`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setCompanySearchQuery('')}
                        className="px-4 py-1.5 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded-xl text-xs font-bold transition-all"
                      >
                        {language === 'ar' ? 'مسح البحث' : 'Clear search'}
                      </button>
                    </div>
                  );
                }

                return filteredCompanies.map((comp) => {
                  const assignedAdmin = adminUsers.find((u) => u.id === comp.assignedAdminId || u.companyId === comp.id);
                  const companyBranches = branches.filter((b) => b.companyId === comp.id);
                  const currencyInfo = getCurrencyInfo(comp.currency);

                  return (
                    <div
                      key={comp.id}
                      className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4 hover:border-amber-300 transition-all"
                    >
                      
                      {/* Header Row */}
                      <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Building2 className="w-5 h-5 text-amber-600" />
                            <h4 className="font-black text-slate-900 text-base">{comp.nameEn}</h4>
                            <span className="text-xs font-bold text-slate-500">/ {comp.nameAr}</span>
                            
                            {/* CURRENCY BADGE */}
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold font-mono shadow-2xs"
                              title={language === 'ar' ? 'العملة المعتمدة لهذه الشركة' : 'Company Assigned Currency'}
                            >
                              <span>{currencyInfo.flag}</span>
                              <span>{currencyInfo.code}</span>
                              <span className="text-[10px] text-amber-700 font-normal">
                                ({language === 'ar' ? currencyInfo.symbolAr : currencyInfo.symbolEn})
                              </span>
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                            {comp.crNumber && <span>{t(language, 'crNumber')}: <strong className="font-mono text-slate-800">{comp.crNumber}</strong></span>}
                            {comp.vatNumber && <span>{t(language, 'vatNumber')}: <strong className="font-mono text-slate-800">{comp.vatNumber}</strong></span>}
                            {comp.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {comp.phone}</span>}
                            {comp.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {comp.email}</span>}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStartEditCompany(comp)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            {language === 'ar' ? 'تعديل' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget({
                                type: 'company',
                                id: comp.id,
                                name: `${comp.nameEn} / ${comp.nameAr}`,
                                warning: language === 'ar'
                                  ? 'سيتم حذف ملف الشركة وإلغاء ربط الحسابات والفروع التابعة لها.'
                                  : 'This will delete the company profile and unlink associated accounts and branches.'
                              });
                            }}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg cursor-pointer transition-all"
                            title={language === 'ar' ? 'حذف ملف الشركة' : 'Delete Company Profile'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* ASSIGNED ADMIN BADGE & REASSIGN DROPDOWN */}
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          {assignedAdmin ? (
                            <div className="flex items-center gap-2">
                              <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                                <UserCheck className="w-4 h-4" />
                              </span>
                              <div>
                                <div className="font-bold text-slate-900">{assignedAdmin.name} ({assignedAdmin.username})</div>
                                <div className="text-[11px] text-slate-500">{assignedAdmin.email || assignedAdmin.phone}</div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-amber-800">
                              <span className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                                <UserX className="w-4 h-4" />
                              </span>
                              <div>
                                <span className="font-bold">{t(language, 'unassignedAdmin')}</span>
                                <div className="text-[10px] text-amber-700">
                                  {language === 'ar' ? 'لم يتم تعيين مدير لهذا الملف بعد' : 'No admin assigned yet'}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Quick Admin Reassignment Select & Add Admin Button */}
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-slate-500 font-semibold">{t(language, 'assignAdmin')}:</span>
                            <select
                              value={assignedAdmin?.id || ''}
                              onChange={(e) => assignCompanyToAdmin(comp.id, e.target.value || undefined)}
                              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-600"
                            >
                              <option value="">-- {t(language, 'unassignedAdmin')} --</option>
                              {adminUsers.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name} ({a.username})
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCompanyIdForUser(comp.id);
                              setNewUserRole('admin');
                              setActiveTab('users');
                            }}
                            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                            title="Create and assign a new Admin directly for this Company"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{language === 'ar' ? 'إنشاء مدير للشركة' : '+ Add Company Admin'}</span>
                          </button>
                        </div>
                      </div>

                      {/* COMPANY BRANCHES NETWORK */}
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <div className="font-bold text-slate-700 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                            {t(language, 'companyBranches')} ({companyBranches.length})
                          </div>
                          <button
                            onClick={() => {
                              setTargetCompanyForBranch(comp);
                              setShowAddBranchModal(true);
                            }}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                          >
                            <Plus className="w-3 h-3" />
                            {t(language, 'addBranch')}
                          </button>
                        </div>

                        {companyBranches.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-3 text-center text-slate-400 text-xs">
                            {language === 'ar' ? 'لا يوجد فروع مسجلة لهذه الشركة بعد. انقر على "إضافة فرع جديد" لإضافة فرع.' : 'No branches assigned to this company yet. Click "Add Branch" above.'}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {companyBranches.map((b) => (
                              <div key={b.id} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs space-y-0.5 relative group">
                                <div className="flex justify-between items-start">
                                  <div className="font-bold text-slate-900">{language === 'ar' ? b.nameAr : b.nameEn}</div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteTarget({
                                        type: 'branch',
                                        id: b.id,
                                        name: `${b.nameEn} / ${b.nameAr}`,
                                        warning: language === 'ar'
                                          ? 'سيتم حذف هذا الفرع نهائياً من سجلات الشركة.'
                                          : 'This will permanently delete this branch from the company records.'
                                      });
                                    }}
                                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer"
                                    title={language === 'ar' ? 'حذف الفرع' : 'Delete Branch'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="text-[11px] text-slate-500">{language === 'ar' ? b.addressAr : b.addressEn}</div>
                                <div className="text-[10px] text-slate-400 font-mono">📞 {b.phone} | VAT: {b.taxNumber}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  );
                });
              })()}
            </div>
          </div>

        </div>
      )}

      {/* ==================== TAB 2: USERS & GRANULAR ACCESS MATRIX ==================== */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-200">
          
          {/* Create User Form (5 COLS) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-600" />
                {language === 'ar' ? 'إضافة مستخدم جديد' : 'Create New User Account'}
              </h3>
              
              {/* Role Toggle: Admin / Cashier */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setNewUserRole('admin')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    newUserRole === 'admin' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => setNewUserRole('cashier')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    newUserRole === 'cashier' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Cashier
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'ar' ? 'الاسم الكامل' : 'Full Name'} *
                </label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder={newUserRole === 'admin' ? 'e.g. Salim Al-Habsi' : 'e.g. Ahmed Al-Balushi'}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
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
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    placeholder="e.g. user_muscat"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'ar' ? 'كلمة المرور' : 'Password'} *
                  </label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Company Selection */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>
                    {t(language, 'tabCompanies')} / {t(language, 'companyName')} *
                  </span>
                  {newUserRole === 'admin' && (
                    <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {language === 'ar' ? 'مطلوب للمدير' : 'Mandatory for Admin'}
                    </span>
                  )}
                </label>

                {companies.length === 0 && newUserRole === 'admin' ? (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 space-y-2 mb-2">
                    <div className="flex items-start gap-2 text-xs text-amber-900 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        {language === 'ar'
                          ? 'لا يوجد أي ملف شركة مسجل حالياً. يجب إنشاء ملف الشركة أولاً ثم تعيين المدير له.'
                          : 'No Company Profile exists yet. You must create a Company Profile first before creating an Admin.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('companies')}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'انتقل لإنشاء ملف شركة الآن' : 'Go Create Company Profile First'}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <select
                      value={selectedCompanyIdForUser}
                      onChange={(e) => setSelectedCompanyIdForUser(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:border-amber-500 mb-2"
                      required
                    >
                      <option value="">-- {language === 'ar' ? 'اختر ملف شركة (إلزامي)' : 'Select Company Profile (Required)'} --</option>
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameEn} ({c.nameAr})
                        </option>
                      ))}
                      <option value="new_custom">+ {language === 'ar' ? 'إنشاء ملف شركة جديد وتعيينه' : '+ Create New Company Profile & Assign'}</option>
                    </select>

                    {selectedCompanyIdForUser === 'new_custom' && (
                      <div className="space-y-1 mb-2">
                        <label className="block text-[11px] font-bold text-amber-900">
                          {language === 'ar' ? 'اسم الشركة الجديدة' : 'New Company Name'} *
                        </label>
                        <input
                          type="text"
                          value={customCompanyName}
                          onChange={(e) => setCustomCompanyName(e.target.value)}
                          placeholder="e.g. Modern Pearl Laundry LLC"
                          className="w-full bg-amber-50/80 border border-amber-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                          required
                        />
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Branch Selection for Cashier */}
              {newUserRole === 'cashier' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'ar' ? 'الفرع المخصص للكاشير' : 'Assigned Branch'} *
                  </label>
                  <select
                    value={selectedBranchIdForCashier}
                    onChange={(e) => setSelectedBranchIdForCashier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
                    required
                  >
                    <option value="">-- {language === 'ar' ? 'اختر الفرع' : 'Select Branch'} --</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {language === 'ar' ? b.nameAr : b.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {t(language, 'adminEmail')} <span className="text-slate-400 font-normal">({language === 'ar' ? 'اختياري' : 'Optional'})</span>
                  </label>
                  <input
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="user@laundry.om"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierPhone')}</label>
                  <input
                    type="tel"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    placeholder="+968 9X XXX XXX"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* BRANCH CREATION LIMIT FOR ADMIN */}
              {newUserRole === 'admin' && (
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                      <Building2 className="w-3.5 h-3.5 text-amber-600" />
                      {t(language, 'branchLimit')}
                    </label>
                    <span className="text-[10px] text-amber-700 font-medium">
                      {newUserBranchLimitMode === 'unlimited'
                        ? (language === 'ar' ? 'فروع غير محدودة' : 'Unlimited')
                        : `${newUserBranchLimit} ${language === 'ar' ? 'فروع كحد أقصى' : 'branches max'}`}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {t(language, 'branchLimitDesc')}
                  </p>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setNewUserBranchLimitMode('custom')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                        newUserBranchLimitMode === 'custom'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t(language, 'customBranchLimit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewUserBranchLimitMode('unlimited')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                        newUserBranchLimitMode === 'unlimited'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t(language, 'unlimitedBranches')}
                    </button>
                  </div>

                  {newUserBranchLimitMode === 'custom' && (
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNewUserBranchLimit((prev) => Math.max(1, prev - 1))}
                          className="w-8 h-8 rounded-lg bg-white border border-amber-300 font-black text-amber-900 hover:bg-amber-100 flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={newUserBranchLimit}
                          onChange={(e) => setNewUserBranchLimit(Math.max(1, parseInt(e.target.value) || 1))}
                          className="flex-1 text-center bg-white border border-amber-300 rounded-lg py-1.5 text-sm font-black text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setNewUserBranchLimit((prev) => prev + 1)}
                          className="w-8 h-8 rounded-lg bg-amber-600 font-black text-white hover:bg-amber-500 flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Quick Presets */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[1, 2, 3, 5, 10].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setNewUserBranchLimit(preset)}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                              newUserBranchLimit === preset
                                ? 'bg-amber-700 text-white shadow-xs'
                                : 'bg-white/80 text-amber-900 border border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            {preset} {language === 'ar' ? 'فروع' : 'br'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all mt-2"
              >
                {newUserRole === 'admin' ? t(language, 'createAdminAccount') : (language === 'ar' ? 'إنشاء حساب كاشير' : 'Create Cashier Account')}
              </button>
            </form>
          </div>

          {/* User Directory & Access Matrix (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            {(() => {
              const allAdminUsers = users.filter((u) => u.role === 'admin');
              const totalCashiersCount = users.filter((u) => u.role === 'cashier').length;

              const getCashiersForAdmin = (admin: User): User[] => {
                return users.filter((u) => {
                  if (u.role !== 'cashier') return false;
                  // 1. Explicit createdBy
                  if (u.createdBy && u.createdBy === admin.id) return true;
                  // 2. Matching companyId
                  if (admin.companyId && u.companyId && u.companyId === admin.companyId) return true;
                  // 3. Company assigned admin
                  const adminCompany = companies.find((c) => c.assignedAdminId === admin.id || c.id === admin.companyId);
                  if (adminCompany && u.companyId && u.companyId === adminCompany.id) return true;
                  // 4. Overlapping branches
                  if (adminCompany && u.branchIds && branches.some((b) => u.branchIds?.includes(b.id) && b.companyId === adminCompany.id)) {
                    return true;
                  }
                  if (admin.branchIds && admin.branchIds.length > 0 && u.branchIds && u.branchIds.length > 0) {
                    if (u.branchIds.some((bId) => admin.branchIds?.includes(bId))) return true;
                  }
                  // 5. Fallback company name match
                  if (admin.companyName && u.companyName && admin.companyName.trim().toLowerCase() === u.companyName.trim().toLowerCase()) return true;
                  return false;
                });
              };

              const assignedCashierIds = new Set<string>();
              allAdminUsers.forEach((admin) => {
                getCashiersForAdmin(admin).forEach((c) => assignedCashierIds.add(c.id));
              });
              const allUnassignedCashiers = users.filter((u) => u.role === 'cashier' && !assignedCashierIds.has(u.id));

              // Search & filter matching logic
              const userMatchesSearch = (u: User) => {
                if (!userSearchQuery.trim()) return true;
                const q = userSearchQuery.toLowerCase().trim();
                const uCompany = companies.find((c) => c.id === u.companyId || c.assignedAdminId === u.id);
                const uCurrency = resolveUserCurrency(u, companies, users);
                const userBranches = branches.filter((b) => u.branchIds?.includes(b.id));
                return (
                  u.name.toLowerCase().includes(q) ||
                  u.username.toLowerCase().includes(q) ||
                  (u.email && u.email.toLowerCase().includes(q)) ||
                  (u.phone && u.phone.toLowerCase().includes(q)) ||
                  (u.companyName && u.companyName.toLowerCase().includes(q)) ||
                  (uCompany && (uCompany.nameEn.toLowerCase().includes(q) || uCompany.nameAr.toLowerCase().includes(q))) ||
                  uCurrency.toLowerCase().includes(q) ||
                  userBranches.some((b) => b.nameEn.toLowerCase().includes(q) || b.nameAr.toLowerCase().includes(q))
                );
              };

              const userMatchesRole = (u: User) => {
                if (userRoleFilter === 'all') return true;
                if (userRoleFilter === 'admin') return u.role === 'admin';
                if (userRoleFilter === 'cashier') return u.role === 'cashier';
                if (userRoleFilter === 'blocked') return u.isBlocked === true;
                return true;
              };

              // Filter Admins & Determine Display
              const filteredAdminUsers = allAdminUsers.filter((admin) => {
                const adminMatchesRole = userRoleFilter === 'all' || userRoleFilter === 'admin' || (userRoleFilter === 'blocked' && admin.isBlocked);
                const adminDirectMatch = userMatchesSearch(admin) && adminMatchesRole;
                const cashiers = getCashiersForAdmin(admin);
                const matchingCashiers = cashiers.filter((c) => userMatchesSearch(c) && userMatchesRole(c));

                if (userRoleFilter === 'cashier') {
                  return matchingCashiers.length > 0;
                }
                return adminDirectMatch || matchingCashiers.length > 0;
              });

              // Filter Unassigned Cashiers
              const filteredUnassignedCashiers = allUnassignedCashiers.filter(
                (c) => userMatchesSearch(c) && userMatchesRole(c) && (userRoleFilter === 'all' || userRoleFilter === 'cashier' || (userRoleFilter === 'blocked' && c.isBlocked))
              );

              // Owner Superadmin display
              const showOwnerMaster =
                (userRoleFilter === 'all' || userRoleFilter === 'admin') &&
                (userMatchesSearch(currentUser) || !userSearchQuery.trim());

              const totalResultsCount =
                (showOwnerMaster ? 1 : 0) +
                filteredAdminUsers.filter((a) => userMatchesSearch(a) && userMatchesRole(a)).length +
                users.filter((u) => u.role === 'cashier' && userMatchesSearch(u) && userMatchesRole(u)).length;

              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                        <Users className="w-5 h-5 text-amber-600" />
                        <span>{language === 'ar' ? 'هيكل الحسابات وصلاحيات الوصول' : 'Staff Hierarchy & Permissions Matrix'}</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {language === 'ar'
                          ? 'حسابات الكاشير مرتبة تحت مدراء الشركات مع إمكانية الطي والإسقاط عبر الأسهم'
                          : 'Cashier accounts organized under their respective admins with collapsible dropdowns'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span>🛡️ {allAdminUsers.length} {language === 'ar' ? 'مدراء' : 'Admins'}</span>
                        <span>•</span>
                        <span>🏪 {totalCashiersCount} {language === 'ar' ? 'كاشير' : 'Cashiers'}</span>
                      </div>

                      {allAdminUsers.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const anyOpen = allAdminUsers.some(
                              (a) => (expandedAdminCashiers[a.id] !== undefined ? expandedAdminCashiers[a.id] : true)
                            );
                            handleToggleAllAdminCashiers(!anyOpen);
                          }}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>
                            {allAdminUsers.some((a) => (expandedAdminCashiers[a.id] !== undefined ? expandedAdminCashiers[a.id] : true))
                              ? (language === 'ar' ? 'طي الكاشيرات' : 'Collapse All')
                              : (language === 'ar' ? 'توسيع الكاشيرات' : 'Expand All')}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* SEARCH BAR & ROLE FILTER PILLS FOR USERS */}
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        placeholder={
                          language === 'ar'
                            ? 'بحث بالاسم، اسم المستخدم، الهاتف، البريد، اسم الشركة، الفرع، أو العملة...'
                            : 'Search staff by name, username, phone, email, company, branch, currency...'
                        }
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-9 pe-9 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 shadow-2xs placeholder:text-slate-400"
                      />
                      {userSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setUserSearchQuery('')}
                          className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Quick Role Filter Tabs & Result Stats */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUserRoleFilter('all')}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                            userRoleFilter === 'all'
                              ? 'bg-amber-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {language === 'ar' ? 'الكل' : 'All'} ({users.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserRoleFilter('admin')}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            userRoleFilter === 'admin'
                              ? 'bg-amber-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>🛡️ {language === 'ar' ? 'المدراء' : 'Admins'}</span>
                          <span>({allAdminUsers.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserRoleFilter('cashier')}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            userRoleFilter === 'cashier'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>🏪 {language === 'ar' ? 'الكاشيرات' : 'Cashiers'}</span>
                          <span>({totalCashiersCount})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserRoleFilter('blocked')}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            userRoleFilter === 'blocked'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>🔒 {language === 'ar' ? 'المحظورين' : 'Blocked'}</span>
                          <span>({users.filter((u) => u.isBlocked).length})</span>
                        </button>
                      </div>

                      {/* Active query indicator */}
                      {(userSearchQuery.trim() || userRoleFilter !== 'all') && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>
                            {language === 'ar'
                              ? `تم العثور على ${totalResultsCount} حساب`
                              : `Showing ${totalResultsCount} accounts`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUserSearchQuery('');
                              setUserRoleFilter('all');
                            }}
                            className="text-amber-600 hover:underline font-bold"
                          >
                            {language === 'ar' ? 'إلغاء الفلترة' : 'Reset'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Empty search results state */}
                    {!showOwnerMaster && filteredAdminUsers.length === 0 && filteredUnassignedCashiers.length === 0 && (
                      <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                          <Search className="w-6 h-6" />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">
                          {language === 'ar' ? 'لا توجد حسابات مطابقة للبحث أو الفلتر' : 'No matching staff accounts found'}
                        </h4>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          {language === 'ar'
                            ? `لم يتم العثور على أي مدير أو كاشير مطابق لـ "${userSearchQuery}".`
                            : `No admin or cashier matched your search criteria.`}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setUserSearchQuery('');
                            setUserRoleFilter('all');
                          }}
                          className="px-4 py-1.5 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded-xl text-xs font-bold transition-all"
                        >
                          {language === 'ar' ? 'مسح الفلتر والبحث' : 'Clear search & filters'}
                        </button>
                      </div>
                    )}

                    {/* OWNER SUPERADMIN MASTER ACCOUNT CARD */}
                    {showOwnerMaster && (
                      <div className="bg-gradient-to-br from-amber-500/10 via-slate-900 to-amber-950/90 text-white rounded-2xl p-5 shadow-md border border-amber-500/30 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-black text-white text-base">{currentUser.name}</h4>
                              <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                                <Crown className="w-3 h-3" />
                                {language === 'ar' ? 'المالك العام (Superadmin)' : 'Owner / Superadmin'}
                              </span>

                              {/* Superadmin Currency Indicator */}
                              {(() => {
                                const currCode = resolveUserCurrency(currentUser, companies, users);
                                const currInfo = getCurrencyInfo(currCode);
                                return (
                                  <span
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/40 text-[10px] font-bold font-mono"
                                    title={language === 'ar' ? 'العملة الافتراضية العامة' : 'Global Default Currency'}
                                  >
                                    <Coins className="w-3 h-3 text-amber-400" />
                                    <span>{currInfo.flag}</span>
                                    <span>{currInfo.code}</span>
                                  </span>
                                );
                              })()}
                            </div>
                            <div className="text-xs text-amber-200/80 mt-0.5 flex flex-wrap items-center gap-2">
                              <span>@{currentUser.username}</span>
                              <span>•</span>
                              <span>{currentUser.email || (language === 'ar' ? 'بدون بريد' : 'No email')}</span>
                              <span>•</span>
                              <span>{currentUser.phone || '+968 99 000 000'}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => setActiveTab('profile')}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'تعديل بياناتي' : 'Edit My Profile'}</span>
                          </button>
                        </div>

                        <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-[11px] flex flex-wrap items-center justify-between gap-2 text-slate-300">
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-emerald-400" />
                            <span>{language === 'ar' ? 'صلاحيات مطلقة وشاملة لكافة أقسام النظام' : 'Unrestricted Global Access Authority'}</span>
                          </div>
                          <span className="text-amber-300 font-mono text-[10px]">
                            {language === 'ar' ? 'لا يتبع أي فرع • إشراف كامل' : 'Global Scope • Not Branch-Restricted'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* ADMIN ACCOUNTS LIST WITH NESTED COLLAPSIBLE CASHIERS */}
                    {filteredAdminUsers.map((adminUser) => {
                      const userComp = companies.find((c) => c.id === adminUser.companyId || c.assignedAdminId === adminUser.id);
                      const allAdminCashiers = getCashiersForAdmin(adminUser);
                      const filteredAdminCashiers = allAdminCashiers.filter(
                        (c) => userMatchesSearch(c) && userMatchesRole(c)
                      );
                      
                      // Auto-expand if searching and matching cashiers exist
                      const isSearching = Boolean(userSearchQuery.trim() || userRoleFilter === 'cashier');
                      const manualExpand = expandedAdminCashiers[adminUser.id] !== undefined ? expandedAdminCashiers[adminUser.id] : true;
                      const isExpanded = isSearching ? (filteredAdminCashiers.length > 0 || manualExpand) : manualExpand;

                      // Active Currency for this Admin (inherited from assigned company profile)
                      const adminCurrencyCode = resolveUserCurrency(adminUser, companies, users);
                      const adminCurrencyInfo = getCurrencyInfo(adminCurrencyCode);

                      return (
                        <div
                          key={adminUser.id}
                          className={`bg-white rounded-2xl p-5 shadow-sm border transition-all space-y-4 ${
                            adminUser.isBlocked ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200 hover:border-amber-300'
                          }`}
                        >
                          {/* Admin Header */}
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-black text-slate-900 text-base">{adminUser.name}</h4>
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                                  🛡️ {language === 'ar' ? 'مدير شركة' : 'Admin'} • {userComp ? (language === 'ar' ? userComp.nameAr || userComp.nameEn : userComp.nameEn) : adminUser.companyName || 'Group'}
                                </span>

                                {/* Admin Currency Badge */}
                                <span
                                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold font-mono shadow-2xs"
                                  title={
                                    userComp
                                      ? (language === 'ar' ? `العملة موروثة من شركة: ${userComp.nameAr || userComp.nameEn}` : `Currency inherited from: ${userComp.nameEn}`)
                                      : (language === 'ar' ? 'العملة المعتمدة' : 'Assigned Currency')
                                  }
                                >
                                  <Coins className="w-3 h-3 text-amber-600" />
                                  <span>{adminCurrencyInfo.flag}</span>
                                  <span>{adminCurrencyInfo.code}</span>
                                  <span className="text-amber-700 font-semibold">
                                    ({language === 'ar' ? adminCurrencyInfo.symbolAr : adminCurrencyInfo.symbolEn})
                                  </span>
                                </span>

                                {adminUser.isBlocked && (
                                  <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    {language === 'ar' ? 'محظور' : 'Blocked'}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                @{adminUser.username} • {adminUser.email || adminUser.phone}
                              </div>
                            </div>

                            {/* Action Buttons: Edit, Block, Delete */}
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleStartEditAdmin(adminUser)}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                title="Edit Admin"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                              </button>

                              <button
                                onClick={() => toggleUserBlock(adminUser.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                  adminUser.isBlocked
                                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {adminUser.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                {adminUser.isBlocked ? t(language, 'unblock') : t(language, 'block')}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (adminUser.role === 'owner') return;
                                  setDeleteTarget({
                                    type: 'user',
                                    id: adminUser.id,
                                    name: `${adminUser.name} (@${adminUser.username})`,
                                    warning: language === 'ar'
                                      ? 'سيتم حذف حساب هذا المدير نهائياً من النظام.'
                                      : 'This will permanently remove this admin account from the system.'
                                  });
                                }}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title={language === 'ar' ? 'حذف المدير' : 'Delete Admin'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Admin Granular Permissions Toggles */}
                          {adminUser.adminPermissions && (
                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                              <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                                {t(language, 'permissions')}
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canManagePricing}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canManagePricing: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permManagePricing')}</span>
                                </label>

                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canViewFinancials}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canViewFinancials: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permViewFinancials')}</span>
                                </label>

                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canManageCashiers}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canManageCashiers: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permManageCashiers')}</span>
                                </label>

                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canManageInventory}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canManageInventory: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permManageInventory')}</span>
                                </label>

                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canIssueDiscounts}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canIssueDiscounts: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permIssueDiscounts')}</span>
                                </label>

                                <label className="flex items-center gap-2 text-slate-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={adminUser.adminPermissions.canDeleteOrders}
                                    onChange={(e) =>
                                      updateAdminPermissions(adminUser.id, {
                                        ...adminUser.adminPermissions!,
                                        canDeleteOrders: e.target.checked,
                                      })
                                    }
                                    className="accent-amber-600 rounded"
                                  />
                                  <span>{t(language, 'permDeleteOrders')}</span>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* Admin Branch Creation Limit / Quota Management */}
                          <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/90 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-amber-700" />
                                <span className="font-bold text-amber-950 text-xs">
                                  {t(language, 'branchLimit')}
                                </span>
                              </div>

                              {/* Status Badge */}
                              {typeof adminUser.maxBranchesLimit === 'number' && adminUser.maxBranchesLimit > 0 ? (
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    branches.filter(b => (adminUser.companyId && b.companyId === adminUser.companyId) || (adminUser.branchIds && adminUser.branchIds.includes(b.id)) || (b.createdBy && b.createdBy === adminUser.id)).length >= adminUser.maxBranchesLimit
                                      ? 'bg-rose-100 text-rose-900 border border-rose-200'
                                      : 'bg-amber-100 text-amber-900 border border-amber-200'
                                  }`}>
                                    {branches.filter(b => (adminUser.companyId && b.companyId === adminUser.companyId) || (adminUser.branchIds && adminUser.branchIds.includes(b.id)) || (b.createdBy && b.createdBy === adminUser.id)).length} / {adminUser.maxBranchesLimit} {language === 'ar' ? 'فروع نشطة' : 'Branches'}
                                  </span>
                                </div>
                              ) : (
                                <span className="bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1">
                                  <Sparkles className="w-3 h-3 text-emerald-600" />
                                  {t(language, 'unlimitedBranches')}
                                </span>
                              )}
                            </div>

                            {/* Progress bar and remaining notice if limited */}
                            {typeof adminUser.maxBranchesLimit === 'number' && adminUser.maxBranchesLimit > 0 ? (
                              <div className="space-y-1.5">
                                {(() => {
                                  const currentCount = branches.filter(b => (adminUser.companyId && b.companyId === adminUser.companyId) || (adminUser.branchIds && adminUser.branchIds.includes(b.id)) || (b.createdBy && b.createdBy === adminUser.id)).length;
                                  const limit = adminUser.maxBranchesLimit!;
                                  const percent = Math.min(100, Math.round((currentCount / limit) * 100));
                                  const isFull = currentCount >= limit;

                                  return (
                                    <>
                                      <div className="w-full bg-amber-200/60 rounded-full h-2 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full transition-all duration-500 ${
                                            isFull ? 'bg-rose-500' : percent > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                                          }`}
                                          style={{ width: `${percent}%` }}
                                        />
                                      </div>
                                      <div className="flex items-center justify-between text-[11px] text-slate-600 font-medium">
                                        <span>
                                          {isFull
                                            ? (language === 'ar' ? '⚠️ استنفد المدير كامل سعة الفروع المسموح بها' : '⚠️ Branch limit reached for this admin')
                                            : `${language === 'ar' ? 'متبقي له' : 'Remaining capacity:'} ${limit - currentCount} ${language === 'ar' ? 'فروع يمكن إنشاؤها' : 'branches'}`}
                                        </span>
                                        <span className="font-bold text-slate-800">{percent}%</span>
                                      </div>
                                    </>
                                  );
                                })()}
                              </div>
                            ) : (
                              <p className="text-[11px] text-slate-600">
                                {language === 'ar'
                                  ? 'هذا المدير يمتلك صلاحية إنشاء عدد غير محدود من الفروع التابعة لشركته.'
                                  : 'This admin has permission to create an unlimited number of company branches.'}
                              </p>
                            )}

                            {/* Owner Quick Limit Adjusters */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200/60 text-xs">
                              <span className="text-[11px] text-slate-600 font-semibold">
                                {language === 'ar' ? 'تعديل الحد المسموح سريعاً:' : 'Quick adjust limit:'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {typeof adminUser.maxBranchesLimit === 'number' && adminUser.maxBranchesLimit > 0 && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, Math.max(1, (adminUser.maxBranchesLimit || 1) - 1))}
                                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                      title="Decrease Limit by 1"
                                    >
                                      -1
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, (adminUser.maxBranchesLimit || 1) + 1)}
                                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                      title="Increase Limit by 1"
                                    >
                                      +1
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, undefined)}
                                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                                    >
                                      <Sparkles className="w-3 h-3" />
                                      {language === 'ar' ? 'جعل غير محدود' : 'Make Unlimited'}
                                    </button>
                                  </>
                                )}

                                {(!adminUser.maxBranchesLimit || adminUser.maxBranchesLimit <= 0) && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, 1)}
                                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                    >
                                      1 {language === 'ar' ? 'فرع' : 'br'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, 3)}
                                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                    >
                                      3 {language === 'ar' ? 'فروع' : 'br'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateAdminBranchLimit(adminUser.id, 5)}
                                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                    >
                                      5 {language === 'ar' ? 'فروع' : 'br'}
                                    </button>
                                  </>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleStartEditAdmin(adminUser)}
                                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  {language === 'ar' ? 'تخصيص' : 'Custom'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* --- COLLAPSIBLE CASHIERS SECTION (DROPDOWN ARROW) --- */}
                          <div className="pt-3 border-t border-slate-200/80 space-y-3">
                            <div
                              onClick={() => toggleAdminCashiers(adminUser.id)}
                              className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer select-none ${
                                isExpanded
                                  ? 'bg-gradient-to-r from-amber-500/10 via-indigo-50/40 to-slate-50 border-amber-300 shadow-2xs'
                                  : 'bg-slate-50 hover:bg-amber-50/50 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-colors ${
                                  isExpanded ? 'bg-amber-600 text-white shadow-xs' : 'bg-indigo-100 text-indigo-700'
                                }`}>
                                  <Store className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                      {language === 'ar' ? 'حسابات الكاشير التابعة لهذا المدير' : 'Cashiers Under This Admin'}
                                    </span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                                      allAdminCashiers.length > 0
                                        ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                                        : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}>
                                      {userSearchQuery ? `${filteredAdminCashiers.length} / ${allAdminCashiers.length}` : allAdminCashiers.length} {language === 'ar' ? 'كاشير' : (allAdminCashiers.length === 1 ? 'Cashier' : 'Cashiers')}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-0.5">
                                    {language === 'ar'
                                      ? (isExpanded ? 'اضغط على السهم لإخفاء قائمة الكاشيرات' : 'اضغط على السهم لإظهار وتوسيع قائمة الكاشيرات')
                                      : (isExpanded ? 'Click arrow to hide cashiers' : 'Click arrow to drop down and show cashiers')}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-600 hidden sm:inline">
                                  {isExpanded ? (language === 'ar' ? 'إخفاء' : 'Hide') : (language === 'ar' ? 'عرض الكاشير' : 'Show')}
                                </span>
                                <div
                                  className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
                                    isExpanded
                                      ? 'rotate-180 bg-amber-600 text-white border-amber-600 shadow-xs'
                                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                                  }`}
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </div>
                              </div>
                            </div>

                            {/* Dropdown Content */}
                            {isExpanded && (
                              <div className="ps-2 sm:ps-5 border-s-2 border-amber-300 space-y-3 pt-1 animate-in fade-in-50 duration-150">
                                {filteredAdminCashiers.length > 0 ? (
                                  filteredAdminCashiers.map((cashier) => {
                                    const assignedBranches = branches.filter((b) => cashier.branchIds?.includes(b.id));
                                    const cashierCurrencyCode = resolveUserCurrency(cashier, companies, users);
                                    const cashierCurrencyInfo = getCurrencyInfo(cashierCurrencyCode);

                                    return (
                                      <div
                                        key={cashier.id}
                                        className={`bg-slate-50/90 hover:bg-white rounded-2xl p-4 border transition-all space-y-3 ${
                                          cashier.isBlocked
                                            ? 'border-rose-300 bg-rose-50/30'
                                            : 'border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                                        }`}
                                      >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                          <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                              <h5 className="font-extrabold text-slate-900 text-sm">{cashier.name}</h5>
                                              <span className="bg-indigo-100 text-indigo-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                                <Store className="w-3 h-3" />
                                                {language === 'ar' ? 'كاشير' : 'Cashier'}
                                              </span>

                                              {/* Cashier Currency Badge */}
                                              <span
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold font-mono"
                                                title={
                                                  userComp
                                                    ? (language === 'ar' ? `العملة موروثة من شركة: ${userComp.nameAr || userComp.nameEn}` : `Currency from company: ${userComp.nameEn}`)
                                                    : (language === 'ar' ? 'العملة المعتمدة للكاشير' : 'Cashier Currency')
                                                }
                                              >
                                                <span>{cashierCurrencyInfo.flag}</span>
                                                <span>{cashierCurrencyInfo.code}</span>
                                                <span className="text-indigo-700">
                                                  ({language === 'ar' ? cashierCurrencyInfo.symbolAr : cashierCurrencyInfo.symbolEn})
                                                </span>
                                              </span>

                                              {cashier.isBlocked ? (
                                                <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                  {language === 'ar' ? 'محظور' : 'Blocked'}
                                                </span>
                                              ) : (
                                                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                  {language === 'ar' ? 'نشط' : 'Active'}
                                                </span>
                                              )}
                                            </div>
                                            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                                              <span className="font-mono font-medium text-slate-700">@{cashier.username}</span>
                                              <span>•</span>
                                              <span>{cashier.phone}</span>
                                              {cashier.email && (
                                                <>
                                                  <span>•</span>
                                                  <span>{cashier.email}</span>
                                                </>
                                              )}
                                            </div>

                                            {/* Branch Assignment Badge */}
                                            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                                              <span className="text-slate-500 font-semibold">{language === 'ar' ? 'الفرع:' : 'Branch:'}</span>
                                              {assignedBranches.length > 0 ? (
                                                assignedBranches.map((b) => (
                                                  <span
                                                    key={b.id}
                                                    className="bg-white border border-slate-200 text-slate-800 px-2.5 py-0.5 rounded-lg font-bold flex items-center gap-1 text-[11px] shadow-2xs"
                                                  >
                                                    <MapPin className="w-3 h-3 text-indigo-600" />
                                                    {language === 'ar' ? b.nameAr : b.nameEn}
                                                  </span>
                                                ))
                                              ) : (
                                                <span className="text-slate-400 italic text-[11px]">
                                                  {language === 'ar' ? 'لم يتم تعيين فرع' : 'No branch assigned'}
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          {/* Cashier Actions: Permissions, Edit, Block, Delete */}
                                          <div className="flex items-center gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setSelectedCashierForPerms(cashier);
                                                setIsCashierPermsModalOpen(true);
                                              }}
                                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                              title="Configure Cashier Permissions"
                                            >
                                              <Sliders className="w-3.5 h-3.5" />
                                              <span className="hidden sm:inline">{language === 'ar' ? 'الصلاحيات' : 'Perms'}</span>
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => handleStartEditAdmin(cashier)}
                                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                              title="Edit Cashier"
                                            >
                                              <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => toggleUserBlock(cashier.id)}
                                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                                cashier.isBlocked
                                                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                              }`}
                                            >
                                              {cashier.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => {
                                                setDeleteTarget({
                                                  type: 'user',
                                                  id: cashier.id,
                                                  name: `${cashier.name} (@${cashier.username})`,
                                                  warning: language === 'ar'
                                                    ? 'سيتم حذف حساب هذا الكاشير نهائياً من النظام.'
                                                    : 'This will permanently remove this cashier account from the system.'
                                                });
                                              }}
                                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                              title={language === 'ar' ? 'حذف الكاشير' : 'Delete Cashier'}
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>

                                        {/* Cashier Permissions Granted Badges */}
                                        {cashier.cashierPermissions && (
                                          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-wrap items-center gap-1.5 text-[10px]">
                                            <span className="font-bold text-slate-600 me-1">
                                              {language === 'ar' ? 'الصلاحيات النشطة:' : 'Active Permissions:'}
                                            </span>
                                            {cashier.cashierPermissions.canIssueDiscounts && (
                                              <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'خصومات' : 'Discounts'}
                                              </span>
                                            )}
                                            {cashier.cashierPermissions.canCancelOrders && (
                                              <span className="bg-rose-50 border border-rose-200 text-rose-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'إلغاء الطلبات' : 'Cancel Orders'}
                                              </span>
                                            )}
                                            {cashier.cashierPermissions.canCreatePromoCodes && (
                                              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'أكواد الخصم' : 'Promo Codes'}
                                              </span>
                                            )}
                                            {cashier.cashierPermissions.canAddItems && (
                                              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'إضافة أصناف' : 'Add Items'}
                                              </span>
                                            )}
                                            {cashier.cashierPermissions.canManageInventory && (
                                              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'المخزون' : 'Inventory'}
                                              </span>
                                            )}
                                            {cashier.cashierPermissions.canManageClients && (
                                              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md font-semibold">
                                                ✓ {language === 'ar' ? 'العملاء' : 'Clients'}
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                ) : (
                                  <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-4 text-center space-y-2">
                                    <p className="text-xs text-slate-500 font-medium">
                                      {allAdminCashiers.length > 0 && userSearchQuery
                                        ? (language === 'ar' ? 'لا يوجد كاشير مطابق لكلمة البحث تحت هذا المدير.' : 'No cashiers match search under this admin.')
                                        : (language === 'ar' ? 'لا توجد حسابات كاشير مسجلة تحت هذا المدير حتى الآن.' : 'No cashier accounts registered under this admin yet.')}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setNewUserRole('cashier');
                                        if (adminUser.companyId) {
                                          setSelectedCompanyIdForUser(adminUser.companyId);
                                        }
                                        const compBranches = branches.filter((b) => b.companyId === adminUser.companyId || (adminUser.branchIds && adminUser.branchIds.includes(b.id)));
                                        if (compBranches.length > 0) {
                                          setSelectedBranchIdForCashier(compBranches[0].id);
                                        }
                                      }}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      <span>{language === 'ar' ? 'إنشاء كاشير تحت هذا المدير' : 'Create Cashier for this Admin'}</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}

                    {/* UNASSIGNED / GENERAL CASHIERS (IF ANY) */}
                    {filteredUnassignedCashiers.length > 0 && (
                      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
                        <div
                          onClick={() => setExpandedUnassignedCashiers(!expandedUnassignedCashiers)}
                          className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 cursor-pointer select-none transition-all"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
                              <Store className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-extrabold text-slate-900 text-sm">
                                  {language === 'ar' ? 'حسابات كاشير عامة / غير مرتبطة بمدير' : 'General / Independent Cashiers'}
                                </h4>
                                <span className="bg-slate-200 text-slate-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                                  {filteredUnassignedCashiers.length}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {language === 'ar' ? 'حسابات كاشير مستقلة بدون مدير وسيط' : 'Cashier accounts without intermediate admin'}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                              expandedUnassignedCashiers ? 'rotate-180 bg-slate-800 text-white' : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </div>
                        </div>

                        {expandedUnassignedCashiers && (
                          <div className="space-y-3 pt-1">
                            {filteredUnassignedCashiers.map((cashier) => {
                              const assignedBranches = branches.filter((b) => cashier.branchIds?.includes(b.id));
                              const cashierCurrencyCode = resolveUserCurrency(cashier, companies, users);
                              const cashierCurrencyInfo = getCurrencyInfo(cashierCurrencyCode);

                              return (
                                <div
                                  key={cashier.id}
                                  className={`bg-slate-50/90 hover:bg-white rounded-2xl p-4 border transition-all space-y-3 ${
                                    cashier.isBlocked
                                      ? 'border-rose-300 bg-rose-50/30'
                                      : 'border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <h5 className="font-extrabold text-slate-900 text-sm">{cashier.name}</h5>
                                        <span className="bg-indigo-100 text-indigo-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                          <Store className="w-3 h-3" />
                                          {language === 'ar' ? 'كاشير' : 'Cashier'}
                                        </span>

                                        {/* Unassigned Cashier Currency */}
                                        <span
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold font-mono"
                                          title={language === 'ar' ? 'العملة المعتمدة للكاشير' : 'Cashier Currency'}
                                        >
                                          <span>{cashierCurrencyInfo.flag}</span>
                                          <span>{cashierCurrencyInfo.code}</span>
                                          <span className="text-indigo-700">
                                            ({language === 'ar' ? cashierCurrencyInfo.symbolAr : cashierCurrencyInfo.symbolEn})
                                          </span>
                                        </span>

                                        {cashier.isBlocked && (
                                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                            {language === 'ar' ? 'محظور' : 'Blocked'}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                                        <span className="font-mono font-medium text-slate-700">@{cashier.username}</span>
                                        <span>•</span>
                                        <span>{cashier.phone}</span>
                                      </div>
                                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                                        <span className="text-slate-500 font-semibold">{language === 'ar' ? 'الفرع:' : 'Branch:'}</span>
                                        {assignedBranches.length > 0 ? (
                                          assignedBranches.map((b) => (
                                            <span
                                              key={b.id}
                                              className="bg-white border border-slate-200 text-slate-800 px-2.5 py-0.5 rounded-lg font-bold flex items-center gap-1 text-[11px]"
                                            >
                                              <MapPin className="w-3 h-3 text-indigo-600" />
                                              {language === 'ar' ? b.nameAr : b.nameEn}
                                            </span>
                                          ))
                                        ) : (
                                          <span className="text-slate-400 italic text-[11px]">
                                            {language === 'ar' ? 'لم يتم تعيين فرع' : 'No branch assigned'}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedCashierForPerms(cashier);
                                          setIsCashierPermsModalOpen(true);
                                        }}
                                        className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                      >
                                        <Sliders className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">{language === 'ar' ? 'الصلاحيات' : 'Perms'}</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleStartEditAdmin(cashier)}
                                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => toggleUserBlock(cashier.id)}
                                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                          cashier.isBlocked
                                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                      >
                                        {cashier.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setDeleteTarget({
                                            type: 'user',
                                            id: cashier.id,
                                            name: `${cashier.name} (@${cashier.username})`,
                                            warning: language === 'ar'
                                              ? 'سيتم حذف حساب هذا الكاشير نهائياً من النظام.'
                                              : 'This will permanently remove this cashier account from the system.'
                                          });
                                        }}
                                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {allAdminUsers.length === 0 && allUnassignedCashiers.length === 0 && (
                      <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center space-y-2">
                        <p className="text-sm text-slate-500 font-medium">
                          {language === 'ar' ? 'لا توجد حسابات مسجلة حتى الآن.' : 'No staff accounts registered yet.'}
                        </p>
                      </div>
                    )}

                  </div>
                </>
              );
            })()}
          </div>

        </div>
      )}

      {/* ==================== TAB: OWNER PROFILE & CREDENTIALS ==================== */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-200">
          {/* Profile Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <UserCog className="w-6 h-6 text-amber-600" />
                  <span>{language === 'ar' ? 'تعديل الملف الشخصي وبيانات الدخول' : 'Owner Profile & Access Credentials'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {language === 'ar'
                    ? 'يمكنك تحديث بياناتك الشخصية، اسم المستخدم، كلمة المرور، ورقم الهاتف لمتابعة إدارة النظام.'
                    : 'Update your personal details, master username, secure password, and contact phone number.'}
                </p>
              </div>
              <span className="bg-amber-100 text-amber-900 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-amber-600" />
                <span>Superadmin</span>
              </span>
            </div>

            {ownerFeedback && (
              <div
                className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 transition-all ${
                  ownerFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {ownerFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{ownerFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveOwnerProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-700">
                    {language === 'ar' ? 'الاسم الكامل للمالك' : 'Owner Full Name'} *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Master System Owner"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 rtl:pr-9 rtl:pl-3.5"
                      required
                    />
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:right-3 rtl:left-auto" />
                  </div>
                </div>

                {/* Username */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-700">
                    {language === 'ar' ? 'اسم مستخدم الدخول (Username)' : 'Login Username'} *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={ownerUsername}
                      onChange={(e) => setOwnerUsername(e.target.value)}
                      placeholder="e.g. owner"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 rtl:pr-9 rtl:pl-3.5 lowercase"
                      required
                    />
                    <span className="text-slate-400 font-bold absolute left-3 top-2.5 text-sm rtl:right-3 rtl:left-auto">@</span>
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  {language === 'ar' ? 'كلمة المرور' : 'Master Password'} *
                </label>
                <div className="relative">
                  <input
                    type={showOwnerPassword ? 'text' : 'password'}
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 pr-10 rtl:pr-9 rtl:pl-10"
                    required
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:right-3 rtl:left-auto" />
                  <button
                    type="button"
                    onClick={() => setShowOwnerPassword(!showOwnerPassword)}
                    className="absolute right-3 top-2.5 rtl:left-3 rtl:right-auto text-slate-400 hover:text-slate-700 p-0.5"
                    tabIndex={-1}
                  >
                    {showOwnerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  {language === 'ar'
                    ? 'يتم استخدام كلمة المرور هذه لتسجيل الدخول كمالك للنظام بصلاحيات شاملة.'
                    : 'This password grants master administrative access to all companies and branches.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-700">
                    {t(language, 'cashierPhone')}
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      placeholder="+968 99 000 000"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 rtl:pr-9 rtl:pl-3.5"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:right-3 rtl:left-auto" />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-700">
                    {t(language, 'adminEmail')}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder="owner@laundry.om"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 rtl:pr-9 rtl:pl-3.5"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:right-3 rtl:left-auto" />
                  </div>
                </div>
              </div>

              {/* Group / Enterprise Title */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  {language === 'ar' ? 'اسم المؤسسة / المجموعة القابضة' : 'Enterprise / Group Organization Name'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={ownerCompanyName}
                    onChange={(e) => setOwnerCompanyName(e.target.value)}
                    placeholder="e.g. Master Laundry Group"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-all pl-9 rtl:pr-9 rtl:pl-3.5"
                  />
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 rtl:right-3 rtl:left-auto" />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-amber-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{language === 'ar' ? 'حفظ وتحديث بيانات المالك' : 'Save & Update Owner Credentials'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Superadmin Live Identity Card (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-amber-500/30 relative overflow-hidden space-y-6">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Avatar & Header */}
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-lg flex items-center justify-center shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-amber-400 font-black text-2xl">
                    <Crown className="w-8 h-8" />
                  </div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>{language === 'ar' ? 'حساب المالك العام' : 'Master System Owner'}</span>
                  </div>
                  <h4 className="text-lg font-black text-white mt-1 leading-tight">{ownerName || currentUser.name}</h4>
                  <div className="text-xs text-amber-200/80 font-mono">@{ownerUsername || currentUser.username}</div>
                </div>
              </div>

              {/* Credentials Summary */}
              <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">{language === 'ar' ? 'الرتبة في النظام' : 'System Role'}:</span>
                  <span className="font-bold text-amber-400 font-mono">Superadmin (Owner)</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">{language === 'ar' ? 'رقم الهاتف' : 'Contact Phone'}:</span>
                  <span className="font-bold text-slate-200">{ownerPhone || currentUser.phone || '+968 99 000 000'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}:</span>
                  <span className="font-bold text-slate-200">{ownerEmail || (language === 'ar' ? 'غير مسجل' : 'Not set')}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">{language === 'ar' ? 'المؤسسة' : 'Organization'}:</span>
                  <span className="font-bold text-slate-200">{ownerCompanyName || currentUser.companyName || 'Master Group'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">{language === 'ar' ? 'نطاق الإشراف' : 'Branch Scope'}:</span>
                  <span className="font-bold text-emerald-400">{language === 'ar' ? 'شامل لكافة الفروع (All Branches)' : 'Global Unrestricted'}</span>
                </div>
              </div>

              {/* Master Privileges Checkmarks */}
              <div className="space-y-2 text-xs">
                <div className="font-bold text-amber-300 text-[11px] uppercase tracking-wider">
                  {language === 'ar' ? 'صلاحيات المالك العام المفعلة' : 'Active Master Privileges'}
                </div>
                <div className="grid grid-cols-1 gap-1.5 text-[11px] text-slate-300">
                  <div className="flex items-center gap-2 bg-slate-950/40 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{language === 'ar' ? 'التحكم بالشركات والفروع وإدارتها' : 'Manage all companies and branch networks'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950/40 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{language === 'ar' ? 'إنشاء حسابات المدراء والكاشير وتحديد الصلاحيات' : 'Create admins & cashiers with custom permissions'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950/40 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{language === 'ar' ? 'كتالوج الخدمات المركزي والأسعار الشاملة' : 'Full master catalog & global pricing rules'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950/40 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{language === 'ar' ? 'التقارير المالية والأرباح لجميع الفروع' : 'Consolidated financial reports & revenue'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: MASTER CATALOG & PRICING ==================== */}
      {activeTab === 'catalog' && (
        <div className="animate-in fade-in duration-200">
          <CatalogManager isCashierView={false} />
        </div>
      )}

      {/* ==================== TAB 5: MASTER INVENTORY ==================== */}
      {activeTab === 'inventory' && (
        <div className="animate-in fade-in duration-200">
          <InventoryManager isCashierView={false} />
        </div>
      )}

      {/* ==================== TAB 6: MASTER CLIENTS & VIP DISCOUNTS ==================== */}
      {activeTab === 'clients' && (
        <div className="animate-in fade-in duration-200">
          <ClientsManager isCashierView={false} />
        </div>
      )}

      {/* ==================== TAB 7: MASTER PROMO CODES ==================== */}
      {activeTab === 'promos' && (
        <div className="animate-in fade-in duration-200">
          <PromosManager isCashierView={false} />
        </div>
      )}

      {/* ==================== TAB 8: GLOBAL FINANCIALS & AUDIT ANALYTICS ==================== */}
      {activeTab === 'financials' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-xs font-bold text-slate-400 uppercase">{t(language, 'totalRevenue')}</div>
              <div className="text-3xl font-black text-slate-900 mt-1">
                {formatPrice(totalSystemRevenue)}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-xs font-bold text-slate-400 uppercase">{t(language, 'totalOrdersCount')}</div>
              <div className="text-3xl font-black text-indigo-900 mt-1">{totalSystemOrders}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-xs font-bold text-slate-400 uppercase">{t(language, 'averageOrderValue')}</div>
              <div className="text-3xl font-black text-emerald-700 mt-1">
                {totalSystemOrders > 0 ? formatPrice(totalSystemRevenue / totalSystemOrders) : formatPrice(0)}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-xs font-bold text-slate-400 uppercase">
                {language === 'ar' ? 'إجمالي الضريبة المحصلة' : 'Tax Collected'}
              </div>
              <div className="text-3xl font-black text-amber-700 mt-1">
                {formatPrice(totalSystemRevenue * (taxSettings.taxRatePercent / 100))}
              </div>
            </div>
          </div>

          {/* Revenue by Company Profiles */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-600" />
              {language === 'ar' ? 'الإيرادات حسب الشركات' : 'Revenue by Company Profile'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {companies.map((comp) => {
                const companyBranches = branches.filter((b) => b.companyId === comp.id);
                const branchIds = companyBranches.map((b) => b.id);
                const compOrders = orders.filter((o) => branchIds.includes(o.branchId));
                const compRev = compOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);

                return (
                  <div key={comp.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="font-bold text-slate-900 text-sm">{comp.nameEn} ({comp.nameAr})</div>
                      <div className="font-black text-indigo-900 text-sm">{formatPrice(compRev)}</div>
                    </div>
                    <div className="text-xs text-slate-500 flex justify-between">
                      <span>{companyBranches.length} {t(language, 'companyBranches')}</span>
                      <span>{compOrders.length} {language === 'ar' ? 'طلبات' : 'Orders'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* All Branches Revenue Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">{t(language, 'revenueByBranch')}</h3>

            <div className="space-y-3">
              {branches.map((b) => {
                const bOrders = orders.filter((o) => o.branchId === b.id);
                const bRev = bOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
                const pct = totalSystemRevenue > 0 ? (bRev / totalSystemRevenue) * 100 : 0;

                return (
                  <div key={b.id} className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{language === 'ar' ? b.nameAr : b.nameEn} ({bOrders.length} Orders)</span>
                      <span>{formatPrice(bRev)} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* ==================== TAB 9: PLATFORM VAT & SETTINGS ==================== */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6 animate-in fade-in duration-200">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-600" />
              {language === 'ar' ? 'إعدادات النظام وضريبة القيمة المضافة' : 'Global Platform VAT & Settings'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'ar'
                ? 'تطبيق نسبة الضريبة العامة على مستوى النظام، الرقم الضريبي، وتذييل الفواتير المطبوعة'
                : 'Configure system-wide VAT rate, tax registration number, and receipt invoice defaults.'}
            </p>
          </div>

          <form onSubmit={handleSaveGlobalTax} className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <div className="font-bold text-slate-900 text-sm">
                  {language === 'ar' ? 'تفعيل ضريبة القيمة المضافة (VAT)' : 'Enable Value Added Tax (VAT)'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {language === 'ar' ? 'تطبيق النسبة المئوية على إجمالي فواتير الغسيل تلقائياً' : 'Automatically calculate and print VAT on customer invoices'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={isVatEnabled}
                onChange={(e) => setIsVatEnabled(e.target.checked)}
                className="w-5 h-5 accent-amber-600 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'نسبة الضريبة المئوية (%)' : 'VAT Tax Rate (%)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={vatRateInput}
                  onChange={(e) => setVatRateInput(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold text-sm focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t(language, 'vatNumber')}
                </label>
                <input
                  type="text"
                  value={vatNumberInput}
                  onChange={(e) => setVatNumberInput(e.target.value)}
                  placeholder="OM1100223344"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {language === 'ar' ? 'ملاحظة أسفل الفاتورة الضريبية' : 'Receipt Tax Invoice Footer Note'}
              </label>
              <textarea
                rows={2}
                value={receiptFooterInput}
                onChange={(e) => setReceiptFooterInput(e.target.value)}
                placeholder="الأسعار تشمل ضريبة القيمة المضافة 5% وفق قوانين سلطنة عمان"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'ar' ? 'حفظ إعدادات النظام' : 'Save Global Settings'}</span>
            </button>
          </form>
        </div>
      )}

      {/* ==================== TAB 10: CASHIER POS ACCESS ==================== */}
      {activeTab === 'pos' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-emerald-950 text-white rounded-2xl p-4 shadow-sm border border-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl font-bold shadow-md">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {language === 'ar' ? 'نظام الكاشير الكامل لمالك النظام' : 'Full Cashier POS Capabilities (Owner Access)'}
                </h3>
                <p className="text-xs text-emerald-200 mt-0.5">
                  {language === 'ar'
                    ? 'بصفتك المالك العام، يمكنك تقديم طلبات الغسيل، تحصيل المبالغ، طباعة الفواتير والملصقات، وإرسال تنبيهات الواتساب لأي فرع.'
                    : 'As system owner, create orders, take payments, generate tags & invoices, and send WhatsApp alerts for any branch.'}
                </p>
              </div>
            </div>
          </div>

          <CashierDashboard />
        </div>
      )}

      {/* MODAL FOR ADDING BRANCH TO COMPANY */}
      {showAddBranchModal && targetCompanyForBranch && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Plus className="w-5 h-5 text-amber-600" />
                  {t(language, 'addBranch')}
                </h3>
                <p className="text-xs text-slate-500">{targetCompanyForBranch.nameEn}</p>
              </div>
              <button
                onClick={() => {
                  setShowAddBranchModal(false);
                  setTargetCompanyForBranch(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBranchToCompanySubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameEn')} *</label>
                <input
                  type="text"
                  value={newBranchEn}
                  onChange={(e) => setNewBranchEn(e.target.value)}
                  placeholder="e.g. Clean&Bright - Bawshar Branch"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchNameAr')} *</label>
                <input
                  type="text"
                  value={newBranchAr}
                  onChange={(e) => setNewBranchAr(e.target.value)}
                  placeholder="مغسلة النظافة - فرع بوشر"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchAddressEn')}</label>
                  <input
                    type="text"
                    value={newBranchAddrEn}
                    onChange={(e) => setNewBranchAddrEn(e.target.value)}
                    placeholder="Bawshar, Muscat"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchAddressAr')}</label>
                  <input
                    type="text"
                    value={newBranchAddrAr}
                    onChange={(e) => setNewBranchAddrAr(e.target.value)}
                    placeholder="بوشر، مسقط"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'branchPhone')}</label>
                  <input
                    type="tel"
                    value={newBranchPhone}
                    onChange={(e) => setNewBranchPhone(e.target.value)}
                    placeholder="+968 24 XXX XXX"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'vatNumber')}</label>
                  <input
                    type="text"
                    value={newBranchVat}
                    onChange={(e) => setNewBranchVat(e.target.value)}
                    placeholder="OM1100223344"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddBranchModal(false);
                    setTargetCompanyForBranch(null);
                  }}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-500 shadow-md"
                >
                  {t(language, 'addBranch')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER / ADMIN MODAL */}
      {editingAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-amber-600" />
                  {language === 'ar' ? 'تعديل بيانات المستخدم' : 'Edit User Account'}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">@{editingAdmin.username}</p>
              </div>
              <button
                onClick={() => setEditingAdmin(null)}
                className="text-slate-400 hover:text-slate-600 p-1 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdminEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'الاسم' : 'Name'} *</label>
                <input
                  type="text"
                  value={editAdminName}
                  onChange={(e) => setEditAdminName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'اسم المستخدم' : 'Username'} *</label>
                  <input
                    type="text"
                    value={editAdminUsername}
                    onChange={(e) => setEditAdminUsername(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}</label>
                  <input
                    type="text"
                    value={editAdminPassword}
                    onChange={(e) => setEditAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t(language, 'tabCompanies')} / {t(language, 'companyName')}</label>
                <select
                  value={editAdminCompanyId}
                  onChange={(e) => setEditAdminCompanyId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- {t(language, 'unassignedAdmin')} --</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} ({c.nameAr})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'adminEmail')}</label>
                  <input
                    type="email"
                    value={editAdminEmail}
                    onChange={(e) => setEditAdminEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t(language, 'cashierPhone')}</label>
                  <input
                    type="tel"
                    value={editAdminPhone}
                    onChange={(e) => setEditAdminPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* BRANCH LIMIT CONTROLS FOR EDITING ADMIN */}
              {editingAdmin?.role === 'admin' && (
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                      <Building2 className="w-3.5 h-3.5 text-amber-600" />
                      {t(language, 'branchLimit')}
                    </label>
                    <span className="text-[10px] text-amber-700 font-medium">
                      {editAdminBranchLimitMode === 'unlimited'
                        ? (language === 'ar' ? 'فروع غير محدودة' : 'Unlimited')
                        : `${editAdminBranchLimit} ${language === 'ar' ? 'فروع كحد أقصى' : 'branches max'}`}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {t(language, 'branchLimitDesc')}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditAdminBranchLimitMode('custom')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                        editAdminBranchLimitMode === 'custom'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t(language, 'customBranchLimit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditAdminBranchLimitMode('unlimited')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                        editAdminBranchLimitMode === 'unlimited'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t(language, 'unlimitedBranches')}
                    </button>
                  </div>

                  {editAdminBranchLimitMode === 'custom' && (
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditAdminBranchLimit((prev) => Math.max(1, prev - 1))}
                          className="w-8 h-8 rounded-lg bg-white border border-amber-300 font-black text-amber-900 hover:bg-amber-100 flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={editAdminBranchLimit}
                          onChange={(e) => setEditAdminBranchLimit(Math.max(1, parseInt(e.target.value) || 1))}
                          className="flex-1 text-center bg-white border border-amber-300 rounded-lg py-1.5 text-sm font-black text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setEditAdminBranchLimit((prev) => prev + 1)}
                          className="w-8 h-8 rounded-lg bg-amber-600 font-black text-white hover:bg-amber-500 flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Quick Presets */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[1, 2, 3, 5, 10].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setEditAdminBranchLimit(preset)}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                              editAdminBranchLimit === preset
                                ? 'bg-amber-700 text-white shadow-xs'
                                : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            {preset} {language === 'ar' ? 'فروع' : 'br'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                >
                  {t(language, 'closeModal')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-500 shadow-md"
                >
                  {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CASHIER PERMISSIONS MODAL */}
      <CashierPermissionsModal
        cashier={selectedCashierForPerms}
        isOpen={isCashierPermsModalOpen}
        onClose={() => {
          setIsCashierPermsModalOpen(false);
          setSelectedCashierForPerms(null);
        }}
      />

      {/* IN-APP DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'تأكيد الحذف النهائي' : 'Confirm Deletion'}
                </h3>
                <p className="text-xs text-slate-500">
                  {deleteTarget.type === 'company'
                    ? (language === 'ar' ? 'حذف ملف الشركة' : 'Delete Company Profile')
                    : deleteTarget.type === 'user'
                    ? (language === 'ar' ? 'حذف حساب المستخدم' : 'Delete User Account')
                    : (language === 'ar' ? 'حذف الفرع' : 'Delete Branch')}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2">
              <div className="font-bold text-slate-900 break-words">
                {deleteTarget.name}
              </div>
              {deleteTarget.warning && (
                <div className="text-[11px] text-rose-700 font-medium">
                  {deleteTarget.warning}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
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
