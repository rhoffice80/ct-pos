import React from 'react';

export interface ThemePresetOption {
  id: string;
  nameKey: string;
  nameEn: string;
  nameAr: string;
  hex: string;
  gradient: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  lightBgClass: string;
  badgeBgClass: string;
}

export const THEME_PRESETS: ThemePresetOption[] = [
  {
    id: 'indigo',
    nameKey: 'themePresetIndigo',
    nameEn: 'Royal Indigo (Default)',
    nameAr: 'النيلي الملكي (افتراضي)',
    hex: '#4f46e5',
    gradient: 'from-indigo-600 to-indigo-800',
    bgClass: 'bg-indigo-600 hover:bg-indigo-700',
    textClass: 'text-indigo-600',
    borderClass: 'border-indigo-200',
    lightBgClass: 'bg-indigo-50',
    badgeBgClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    id: 'emerald',
    nameKey: 'themePresetEmerald',
    nameEn: 'Eco Emerald Green',
    nameAr: 'الأخضر الزمردي البيئي',
    hex: '#059669',
    gradient: 'from-emerald-600 to-emerald-800',
    bgClass: 'bg-emerald-600 hover:bg-emerald-700',
    textClass: 'text-emerald-600',
    borderClass: 'border-emerald-200',
    lightBgClass: 'bg-emerald-50',
    badgeBgClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  {
    id: 'sky',
    nameKey: 'themePresetSky',
    nameEn: 'Ocean Sky Blue',
    nameAr: 'أزرق المحيط السماوي',
    hex: '#0284c7',
    gradient: 'from-sky-600 to-sky-800',
    bgClass: 'bg-sky-600 hover:bg-sky-700',
    textClass: 'text-sky-600',
    borderClass: 'border-sky-200',
    lightBgClass: 'bg-sky-50',
    badgeBgClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  {
    id: 'rose',
    nameKey: 'themePresetRose',
    nameEn: 'Ruby Rose Modern',
    nameAr: 'الياقوت الوردي العصري',
    hex: '#e11d48',
    gradient: 'from-rose-600 to-rose-800',
    bgClass: 'bg-rose-600 hover:bg-rose-700',
    textClass: 'text-rose-600',
    borderClass: 'border-rose-200',
    lightBgClass: 'bg-rose-50',
    badgeBgClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  {
    id: 'amber',
    nameKey: 'themePresetAmber',
    nameEn: 'Golden Amber Luxury',
    nameAr: 'العنبر الذهبي الفاخر',
    hex: '#d97706',
    gradient: 'from-amber-600 to-amber-800',
    bgClass: 'bg-amber-600 hover:bg-amber-700',
    textClass: 'text-amber-600',
    borderClass: 'border-amber-200',
    lightBgClass: 'bg-amber-50',
    badgeBgClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    id: 'purple',
    nameKey: 'themePresetPurple',
    nameEn: 'Imperial Violet',
    nameAr: 'البنفسجي الإمبراطوري',
    hex: '#7c3aed',
    gradient: 'from-purple-600 to-purple-800',
    bgClass: 'bg-purple-600 hover:bg-purple-700',
    textClass: 'text-purple-600',
    borderClass: 'border-purple-200',
    lightBgClass: 'bg-purple-50',
    badgeBgClass: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  {
    id: 'slate',
    nameKey: 'themePresetSlate',
    nameEn: 'Midnight Slate / Charcoal',
    nameAr: 'حجر السليت / الأسود الفحمي',
    hex: '#334155',
    gradient: 'from-slate-700 to-slate-900',
    bgClass: 'bg-slate-800 hover:bg-slate-900',
    textClass: 'text-slate-800',
    borderClass: 'border-slate-300',
    lightBgClass: 'bg-slate-100',
    badgeBgClass: 'bg-slate-200 text-slate-900 border-slate-300',
  },
];

export interface LogoPreset {
  id: string;
  nameKey: string;
  nameEn: string;
  nameAr: string;
  iconSvg: string; // SVG data URI
}

// Crisp inline SVG data URLs for high-res laundry brand presets
export const PRESET_LOGOS: LogoPreset[] = [
  {
    id: 'preset-eco-washer',
    nameKey: 'logoPresetLaundry1',
    nameEn: 'Eco Washing Machine',
    nameAr: 'غسالة صديقة للبيئة',
    iconSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="24" fill="%23059669"/><circle cx="50" cy="56" r="26" stroke="white" stroke-width="6" fill="%2310b981"/><circle cx="50" cy="56" r="16" stroke="white" stroke-width="4" stroke-dasharray="8 4" fill="%23047857"/><circle cx="34" cy="22" r="5" fill="white"/><circle cx="48" cy="22" r="5" fill="white"/><rect x="62" y="18" width="22" height="8" rx="4" fill="white"/></svg>`,
  },
  {
    id: 'preset-royal-sparkle',
    nameKey: 'logoPresetLaundry2',
    nameEn: 'Royal Sparkle Clean',
    nameAr: 'نظافة براقة ملكية',
    iconSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="24" fill="%234f46e5"/><path d="M50 18 L55 36 L73 41 L55 46 L50 64 L45 46 L27 41 L45 36 Z" fill="white"/><path d="M72 60 L75 69 L84 72 L75 75 L72 84 L69 75 L60 72 L69 69 Z" fill="%23fbbf24"/><circle cx="28" cy="72" r="8" stroke="white" stroke-width="3" fill="%23818cf8"/></svg>`,
  },
  {
    id: 'preset-express-iron',
    nameKey: 'logoPresetLaundry3',
    nameEn: 'Express Iron Shield',
    nameAr: 'درع الكي السريع',
    iconSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="24" fill="%230284c7"/><path d="M26 65 L74 65 C74 48 60 46 52 46 L40 46 C32 46 26 52 26 65 Z" fill="white"/><path d="M40 34 L62 34 C66 34 68 36 68 40" stroke="white" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="56" r="3" fill="%230284c7"/><circle cx="48" cy="56" r="3" fill="%230284c7"/><circle cx="60" cy="56" r="3" fill="%230284c7"/></svg>`,
  },
  {
    id: 'preset-deluxe-garment',
    nameKey: 'logoPresetLaundry4',
    nameEn: 'Deluxe Garment Care',
    nameAr: 'العناية الفاخرة بالملابس',
    iconSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="24" fill="%237c3aed"/><path d="M50 20 C45 20 42 24 45 28 C48 32 52 34 50 38 L25 55 C23 56 24 60 27 60 L73 60 C76 60 77 56 75 55 L50 38" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 65 L38 82 L62 82 L62 65" stroke="white" stroke-width="4" fill="%23a78bfa"/></svg>`,
  },
];

export function getThemePreset(presetId?: string, customColor?: string): ThemePresetOption {
  if (presetId) {
    const found = THEME_PRESETS.find((p) => p.id === presetId);
    if (found) return found;
  }
  if (customColor) {
    // If a custom color is provided that matches one of the presets
    const match = THEME_PRESETS.find((p) => p.hex.toLowerCase() === customColor.toLowerCase());
    if (match) return match;
  }
  return THEME_PRESETS[0]; // Default Indigo
}
