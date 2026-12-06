import { Language, User, CompanyProfile, Branch } from '../types';

export interface CurrencyInfo {
  code: string;
  nameEn: string;
  nameAr: string;
  symbolEn: string;
  symbolAr: string;
  decimals: number;
  flag: string;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  {
    code: 'OMR',
    nameEn: 'Omani Rial',
    nameAr: 'ريال عماني',
    symbolEn: 'OMR',
    symbolAr: 'ر.ع.',
    decimals: 3,
    flag: '🇴🇲',
  },
  {
    code: 'SAR',
    nameEn: 'Saudi Riyal',
    nameAr: 'ريال سعودي',
    symbolEn: 'SAR',
    symbolAr: 'ر.س',
    decimals: 2,
    flag: '🇸🇦',
  },
  {
    code: 'AED',
    nameEn: 'UAE Dirham',
    nameAr: 'درهم إماراتي',
    symbolEn: 'AED',
    symbolAr: 'د.إ',
    decimals: 2,
    flag: '🇦🇪',
  },
  {
    code: 'KWD',
    nameEn: 'Kuwaiti Dinar',
    nameAr: 'دينار كويتي',
    symbolEn: 'KWD',
    symbolAr: 'د.ك',
    decimals: 3,
    flag: '🇰🇼',
  },
  {
    code: 'QAR',
    nameEn: 'Qatari Riyal',
    nameAr: 'ريال قطري',
    symbolEn: 'QAR',
    symbolAr: 'ر.ق',
    decimals: 2,
    flag: '🇶🇦',
  },
  {
    code: 'BHD',
    nameEn: 'Bahraini Dinar',
    nameAr: 'دينار بحريني',
    symbolEn: 'BHD',
    symbolAr: 'د.ب',
    decimals: 3,
    flag: '🇧🇭',
  },
  {
    code: 'USD',
    nameEn: 'US Dollar',
    nameAr: 'دولار أمريكي',
    symbolEn: '$',
    symbolAr: '$',
    decimals: 2,
    flag: '🇺🇸',
  },
  {
    code: 'EUR',
    nameEn: 'Euro',
    nameAr: 'يورو',
    symbolEn: '€',
    symbolAr: '€',
    decimals: 2,
    flag: '🇪🇺',
  },
  {
    code: 'GBP',
    nameEn: 'British Pound',
    nameAr: 'جنيه إسترليني',
    symbolEn: '£',
    symbolAr: '£',
    decimals: 2,
    flag: '🇬🇧',
  },
  {
    code: 'EGP',
    nameEn: 'Egyptian Pound',
    nameAr: 'جنيه مصري',
    symbolEn: 'EGP',
    symbolAr: 'ج.م',
    decimals: 2,
    flag: '🇪🇬',
  },
  {
    code: 'JOD',
    nameEn: 'Jordanian Dinar',
    nameAr: 'دينار أردني',
    symbolEn: 'JOD',
    symbolAr: 'د.أ',
    decimals: 3,
    flag: '🇯🇴',
  },
];

export const DEFAULT_CURRENCY = 'OMR';

export function getCurrencyInfo(code?: string): CurrencyInfo {
  if (!code) return SUPPORTED_CURRENCIES[0];
  const upper = code.trim().toUpperCase();
  return SUPPORTED_CURRENCIES.find((c) => c.code === upper) || {
    code: upper,
    nameEn: upper,
    nameAr: upper,
    symbolEn: upper,
    symbolAr: upper,
    decimals: 2,
    flag: '💱',
  };
}

export function getCurrencySymbol(code?: string, language: Language = 'en'): string {
  const info = getCurrencyInfo(code);
  return language === 'ar' ? info.symbolAr : info.symbolEn;
}

export function formatCurrency(
  amount: number | undefined | null,
  currencyCode: string = DEFAULT_CURRENCY,
  language: Language = 'en'
): string {
  const val = Number(amount) || 0;
  const info = getCurrencyInfo(currencyCode);
  const formattedNum = val.toFixed(info.decimals);
  const symbol = language === 'ar' ? info.symbolAr : info.symbolEn;
  return `${formattedNum} ${symbol}`;
}

export function isUserAssignedToCompany(
  user?: User | null,
  company?: CompanyProfile | null,
  allUsers?: User[],
  allBranches?: Branch[]
): boolean {
  if (!user || !company) return false;
  // 1. Direct companyId link
  if (user.companyId === company.id) return true;
  // 2. Direct assigned admin link
  if (company.assignedAdminId === user.id) return true;
  // 3. User created by the assigned admin or created by an admin of this company
  if (company.assignedAdminId && user.createdBy === company.assignedAdminId) return true;
  if (user.createdBy && allUsers) {
    const creator = allUsers.find((u) => u.id === user.createdBy);
    if (creator && (creator.companyId === company.id || creator.id === company.assignedAdminId)) {
      return true;
    }
  }
  // 4. Overlapping branches belonging to this company
  if (user.branchIds && user.branchIds.length > 0 && allBranches) {
    const compBranchIds = allBranches.filter((b) => b.companyId === company.id).map((b) => b.id);
    if (user.branchIds.some((bId) => compBranchIds.includes(bId))) return true;
  }
  // 5. Fallback company name match (case-insensitive)
  if (
    user.companyName &&
    (user.companyName.trim().toLowerCase() === company.nameEn.trim().toLowerCase() ||
      user.companyName.trim().toLowerCase() === (company.nameAr || '').trim().toLowerCase())
  ) {
    return true;
  }
  return false;
}

export function resolveUserCurrency(
  user?: User | null,
  companies?: CompanyProfile[],
  users?: User[],
  branches?: Branch[]
): string {
  if (!user) {
    if (companies && companies.length > 0 && companies[0].currency) {
      return companies[0].currency;
    }
    return DEFAULT_CURRENCY;
  }

  // 1. If user is directly or hierarchically assigned to a company profile, company currency is the absolute source of truth
  if (companies && companies.length > 0) {
    const matchingCompany = companies.find((c) => isUserAssignedToCompany(user, c, users, branches));
    if (matchingCompany?.currency) return matchingCompany.currency;
  }

  // 2. If user has explicit currency assigned to their profile
  if (user.currency) return user.currency;

  // 3. If cashier created by or under an admin, resolve from creator admin
  if (user.createdBy && users) {
    const creator = users.find((u) => u.id === user.createdBy);
    if (creator) {
      return resolveUserCurrency(creator, companies, users, branches);
    }
  }

  // 4. If user has branches, resolve company currency from branches
  if (user.branchIds && user.branchIds.length > 0 && branches && companies) {
    for (const bId of user.branchIds) {
      const br = branches.find((b) => b.id === bId);
      if (br?.companyId) {
        const comp = companies.find((c) => c.id === br.companyId);
        if (comp?.currency) return comp.currency;
      }
    }
  }

  // 5. Fallback to first company's currency or default
  if (companies && companies.length > 0 && companies[0].currency) {
    return companies[0].currency;
  }

  return DEFAULT_CURRENCY;
}
