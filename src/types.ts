export type Language = 'en' | 'ar';

export type UserRole = 'owner' | 'admin' | 'cashier';

export interface AdminPermissions {
  canManagePricing: boolean;
  canViewFinancials: boolean;
  canManageCashiers: boolean;
  canManageInventory: boolean;
  canIssueDiscounts: boolean;
  canDeleteOrders: boolean;
}

export interface CashierPermissions {
  canIssueDiscounts: boolean;
  canCancelOrders: boolean;
  canEditReadyOrders: boolean;
  canViewDailySummary: boolean;
  canCreatePromoCodes?: boolean;
  canAddItems?: boolean;
  canManageInventory?: boolean;
  canManageClients?: boolean;
}

export interface BrandTheme {
  logoUrl?: string; // Base64 data URL or image URL
  themeColor: string; // Hex color e.g. #4f46e5
  themePreset: string; // 'indigo' | 'emerald' | 'sky' | 'rose' | 'amber' | 'purple' | 'slate' | 'custom'
  companyNameEn: string;
  companyNameAr: string;
  taglineEn?: string;
  taglineAr?: string;
  crNumber?: string;
  vatNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  receiptHeader?: string;
  receiptFooter?: string;
  website?: string;
  instagram?: string;
}

export interface CompanyProfile {
  id: string;
  nameEn: string;
  nameAr: string;
  crNumber?: string;
  vatNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  assignedAdminId?: string; // ID of the assigned Admin account
  logoUrl?: string; // Base64 data URL or external URL for company logo
  primaryColor?: string; // Hex color code e.g. #4f46e5
  secondaryColor?: string;
  themePreset?: string; // 'indigo' | 'emerald' | 'sky' | 'rose' | 'amber' | 'purple' | 'slate'
  taglineEn?: string;
  taglineAr?: string;
  receiptHeader?: string;
  receiptFooter?: string;
  website?: string;
  instagram?: string;
  currency?: string; // Currency code e.g. OMR, SAR, AED, etc.
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  email?: string; // Email address is optional
  phone: string;
  role: UserRole;
  currency?: string; // Assigned currency from company profile e.g. OMR, SAR, etc.
  companyId?: string;
  companyName?: string;
  companyNameAr?: string;
  companyLogo?: string; // Admin or Company custom logo (Base64 data URL or URL)
  themeColor?: string; // Custom primary brand color (e.g. #4f46e5)
  themePreset?: string; // Preset theme identifier
  tagline?: string; // Company slogan/tagline in English
  taglineAr?: string; // Company slogan/tagline in Arabic
  crNumber?: string; // Commercial Registration Number
  vatNumber?: string; // Tax/VAT Identification Number
  address?: string; // Physical headquarters or shop address
  receiptHeaderNote?: string; // Custom announcement or motto at receipt top
  receiptFooterNote?: string; // Custom thank you or policy note at receipt bottom
  website?: string;
  instagram?: string;
  createdBy?: string; // ID of the user (Admin/Owner) who created this user
  branchIds?: string[]; // Branches assigned to Admin or Cashier
  maxBranchesLimit?: number; // Maximum number of branches this admin is permitted to create/manage (undefined or <= 0 = unlimited)
  isBlocked: boolean;
  adminPermissions?: AdminPermissions;
  cashierPermissions?: CashierPermissions;
  createdAt: string;
}

export interface Branch {
  id: string;
  companyId?: string;
  createdBy?: string; // ID of admin or owner who created the branch
  nameEn: string;
  nameAr: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  taxNumber: string;
  isActive: boolean;
}

export type ServiceType =
  | 'wash_iron'
  | 'dry_clean'
  | 'iron_only'
  | 'urgent_wash'
  | 'urgent_iron';

export type PricingType = 'per_piece' | 'per_size';

export interface ServiceItem {
  id: string;
  nameEn: string;
  nameAr: string;
  categoryEn: string;
  categoryAr: string;
  pricingType?: PricingType; // 'per_piece' (default) or 'per_size'
  prices: {
    wash_iron: number;
    dry_clean: number;
    iron_only: number;
    urgent_wash: number;
    urgent_iron: number;
  };
  isActive: boolean;
  branchIds?: string[]; // Branch IDs where this item is available (empty or undefined = all branches)
  companyId?: string;
}

export interface OrderItem {
  id: string;
  serviceItemId: string;
  nameEn: string;
  nameAr: string;
  serviceType: ServiceType;
  unitPrice: number;
  quantity: number;
  pricingType?: PricingType; // 'per_piece' or 'per_size'
  length?: number; // length in meters or cm (e.g. 3.5)
  width?: number; // width in meters or cm (e.g. 2.0)
  area?: number; // length * width (e.g. 7.0)
  notes?: string;
  totalPrice: number;
}

export type OrderStatus = 'received' | 'in_progress' | 'ready' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'partially_paid';
export type PaymentMethod = 'cash' | 'card' | 'mada' | 'visa' | 'transfer';

export interface Order {
  id: string;
  receiptNumber: string;
  clientName: string;
  clientPhone: string;
  branchId: string;
  cashierId: string;
  cashierName: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number; // 15% VAT default or configurable
  discountAmount: number;
  appliedPromoCode?: string;
  appliedClientDiscountPercent?: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  notes?: string;
  isExpress: boolean; // e.g., 50% surge for 2-hour service
  createdAt: string;
  readyByTime: string;
  deliveredAt?: string;
  whatsappNotificationSent: boolean;
}

export type PromoType = 'percentage' | 'fixed';

export interface PromoCode {
  id: string;
  code: string;
  type: PromoType;
  value: number; // percentage (e.g., 15 for 15%) or OMR amount (e.g. 2.500)
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  companyId?: string;
  branchIds?: string[];
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  companyId?: string;
  branchId?: string; // Branch where client belongs / registered
  branchIds?: string[];
  discountPercent: number; // e.g. 15 for 15% discount
  notes?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  branchId: string;
  nameEn: string;
  nameAr: string;
  quantity: number;
  unit: string;
  reorderThreshold: number;
  lastUpdated: string;
}

export interface SystemStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  activeBranchesCount: number;
  activeAdminsCount: number;
  activeCashiersCount: number;
}

export interface TaxSettings {
  isVatEnabled: boolean; // Whether VAT is enabled and added to orders
  vatPercentage: number; // VAT percentage rate (e.g. 5 for 5% in Oman, 15 for 15% in KSA)
  vatNumber?: string; // Tax/VAT Registration Number
  taxInclusive?: boolean; // Prices already include tax vs tax added at checkout
  customReceiptNote?: string;
}

