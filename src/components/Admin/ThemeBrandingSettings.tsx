import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { t } from '../../translations';
import { THEME_PRESETS, PRESET_LOGOS, getThemePreset } from '../../lib/brandingPresets';
import {
  Palette,
  Upload,
  Image as ImageIcon,
  Trash2,
  Check,
  Sparkles,
  Building2,
  Receipt,
  Eye,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Phone,
  Mail,
  MapPin,
  FileText,
  Store,
  Printer,
  Layers,
  Globe,
  Sliders,
  Shield,
} from 'lucide-react';

export const ThemeBrandingSettings: React.FC = () => {
  const { language, currentUser, activeBranding, updateAdminBranding, formatPrice } = useApp();

  // Local editable state
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [themeColor, setThemeColor] = useState<string>('#4f46e5');
  const [themePreset, setThemePreset] = useState<string>('indigo');
  const [companyNameEn, setCompanyNameEn] = useState<string>('');
  const [companyNameAr, setCompanyNameAr] = useState<string>('');
  const [taglineEn, setTaglineEn] = useState<string>('');
  const [taglineAr, setTaglineAr] = useState<string>('');
  const [crNumber, setCrNumber] = useState<string>('');
  const [vatNumber, setVatNumber] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [receiptHeader, setReceiptHeader] = useState<string>('');
  const [receiptFooter, setReceiptFooter] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [instagram, setInstagram] = useState<string>('');

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [previewTab, setPreviewTab] = useState<'pos' | 'receipt'>('pos');
  const [errorMsg, setErrorMsg] = useState('');

  // Sync state with activeBranding on mount / change
  useEffect(() => {
    if (activeBranding) {
      setLogoUrl(activeBranding.logoUrl || '');
      setThemeColor(activeBranding.themeColor || '#4f46e5');
      setThemePreset(activeBranding.themePreset || 'indigo');
      setCompanyNameEn(activeBranding.companyNameEn || '');
      setCompanyNameAr(activeBranding.companyNameAr || '');
      setTaglineEn(activeBranding.taglineEn || '');
      setTaglineAr(activeBranding.taglineAr || '');
      setCrNumber(activeBranding.crNumber || '');
      setVatNumber(activeBranding.vatNumber || '');
      setPhone(activeBranding.phone || '');
      setEmail(activeBranding.email || '');
      setAddress(activeBranding.address || '');
      setReceiptHeader(activeBranding.receiptHeader || '');
      setReceiptFooter(activeBranding.receiptFooter || '');
      setWebsite(activeBranding.website || '');
      setInstagram(activeBranding.instagram || '');
    }
  }, [activeBranding]);

  // Handle Logo Upload
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg(language === 'ar' ? 'حجم الصورة يجب أن لا يتجاوز 2 ميجابايت' : 'Image size must not exceed 2MB');
      return;
    }

    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setLogoUrl(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPresetLogo = (svgData: string) => {
    setLogoUrl(svgData);
  };

  const handleSelectThemePreset = (preset: typeof THEME_PRESETS[0]) => {
    setThemePreset(preset.id);
    setThemeColor(preset.hex);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!companyNameEn.trim() && !companyNameAr.trim()) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال اسم الشركة بالعربية أو الإنجليزية' : 'Please enter company name in English or Arabic');
      return;
    }

    updateAdminBranding({
      adminId: currentUser?.id,
      logoUrl: logoUrl.trim() || undefined,
      themeColor: themeColor.trim() || '#4f46e5',
      themePreset: themePreset,
      companyNameEn: companyNameEn.trim() || 'Royal Modern Laundry',
      companyNameAr: companyNameAr.trim() || 'مغسلة رويال الحديثة',
      taglineEn: taglineEn.trim(),
      taglineAr: taglineAr.trim(),
      crNumber: crNumber.trim(),
      vatNumber: vatNumber.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      receiptHeader: receiptHeader.trim(),
      receiptFooter: receiptFooter.trim(),
      website: website.trim(),
      instagram: instagram.trim(),
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  const currentPresetObj = getThemePreset(themePreset, themeColor);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${themeColor}dd 0%, #0f172a 100%)`,
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold border border-white/20">
              <Palette className="w-3.5 h-3.5" />
              <span>{t(language, 'tabThemeBranding')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t(language, 'themeBrandingTitle')}
            </h2>
            <p className="text-sm text-slate-200 max-w-2xl">
              {t(language, 'themeBrandingSubtitle')}
            </p>
          </div>

          {/* Quick Active Badge Preview */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center gap-4 self-start md:self-auto">
            <div className="w-14 h-14 rounded-2xl bg-white p-1 shadow-md flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Company Logo"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-2xl">🧺</span>
              )}
            </div>
            <div>
              <div className="text-xs text-white/70 font-semibold uppercase tracking-wider">
                {language === 'ar' ? 'الهوية النشطة' : 'Active Brand'}
              </div>
              <div className="text-base font-bold text-white leading-snug">
                {language === 'ar' ? companyNameAr || companyNameEn || 'مغسلة رويال' : companyNameEn || companyNameAr || 'Royal Laundry'}
              </div>
              <div className="text-xs text-white/80 flex items-center gap-1.5 mt-0.5">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: themeColor }}></span>
                <span>{currentPresetObj.nameEn}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div
          className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: themeColor }}
        ></div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-4 rounded-2xl flex items-center justify-between shadow-sm animate-in slide-in-from-top-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">{t(language, 'themeSavedSuccess')}</p>
              <p className="text-xs text-emerald-700">
                {language === 'ar'
                  ? 'تم تطبيق الشعار والألوان على لوحة المدير، شاشات الكاشير، والفواتير المطبوعة.'
                  : 'Logo and theme colors are now live on Admin dashboard, Cashier screens, and printed receipts.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSavedSuccess(false)}
            className="text-xs font-bold text-emerald-800 hover:text-emerald-950 px-2 py-1"
          >
            ✕
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-900 px-5 py-4 rounded-2xl flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
          <p className="text-sm font-semibold">{errorMsg}</p>
        </div>
      )}

      {/* Main Grid: Form Inputs (Left/Right) & Live Preview (Right/Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Settings Form (7 cols on lg) */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          
          {/* SECTION 1: Logo & Preset Badges */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                style={{ backgroundColor: themeColor }}
              >
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">{t(language, 'companyLogoLabel')}</h3>
                <p className="text-xs text-slate-500">{t(language, 'uploadLogoPrompt')}</p>
              </div>
            </div>

            {/* Logo Preview & Upload Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center p-2 shadow-inner overflow-hidden relative group shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Logo"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-center p-2 text-slate-400">
                    <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                    <span className="text-[10px] block font-medium">No Logo</span>
                  </div>
                )}
              </div>

              <div className="space-y-3 flex-1 text-center sm:text-left">
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <label
                    htmlFor="logo-file-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white shadow-md cursor-pointer transition-transform active:scale-95"
                    style={{ backgroundColor: themeColor }}
                  >
                    <Upload className="w-4 h-4" />
                    <span>{t(language, 'uploadLogoButton')}</span>
                  </label>
                  <input
                    id="logo-file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileUpload}
                    className="hidden"
                  />

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t(language, 'removeLogoButton')}</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  {language === 'ar'
                    ? 'يدعم صيغ PNG, JPG, WebP, SVG بأبعاد موصى بها 512×512 بكسل بخلفية شفافة.'
                    : 'Supports PNG, JPG, WebP, SVG. Recommended 512x512px with transparent background.'}
                </p>
              </div>
            </div>

            {/* Or Choose Preset Laundry Badges */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-700 block">
                {t(language, 'choosePresetLogo')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PRESET_LOGOS.map((preset) => {
                  const isSelected = logoUrl === preset.iconSvg;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPresetLogo(preset.iconSvg)}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/80 shadow-md ring-2 ring-indigo-500'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm bg-white p-1 flex items-center justify-center">
                        <img
                          src={preset.iconSvg}
                          alt={preset.nameEn}
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        {language === 'ar' ? preset.nameAr : preset.nameEn}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700">
                          <Check className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SECTION 2: Color Palette & Preset Theme */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                style={{ backgroundColor: themeColor }}
              >
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">{t(language, 'themeColorLabel')}</h3>
                <p className="text-xs text-slate-500">{t(language, 'themeColorDesc')}</p>
              </div>
            </div>

            {/* Presets Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {THEME_PRESETS.map((preset) => {
                const isSelected = themePreset === preset.id || themeColor.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectThemePreset(preset)}
                    className={`p-3 rounded-2xl border text-left rtl:text-right transition-all flex flex-col justify-between gap-2.5 cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 shadow-md ring-2 ring-slate-800'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div
                        className="w-8 h-8 rounded-xl shadow-md border border-white/40 flex items-center justify-center text-white"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-500">
                        {preset.hex}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 leading-snug">
                        {language === 'ar' ? preset.nameAr : preset.nameEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Color Input */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4">
              <label className="text-xs font-bold text-slate-700">
                {t(language, 'customColorInput')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={themeColor}
                  onChange={(e) => {
                    setThemeColor(e.target.value);
                    setThemePreset('custom');
                  }}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300 p-0.5 bg-white"
                />
                <input
                  type="text"
                  value={themeColor}
                  onChange={(e) => {
                    setThemeColor(e.target.value);
                    setThemePreset('custom');
                  }}
                  className="font-mono text-xs font-bold px-3 py-2 border border-slate-300 rounded-xl w-28 uppercase bg-slate-50 focus:bg-white"
                  placeholder="#4f46e5"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: Company Profile Details */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                style={{ backgroundColor: themeColor }}
              >
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">{t(language, 'companyDetailsSection')}</h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar'
                    ? 'يتم عرض هذه البيانات على شاشات الكاشير وفي أعلى الفواتير وسندات الاستلام.'
                    : 'Displayed on Cashier screens, printed receipt headers, and customer reports.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'companyNameEnLabel')} *
                </label>
                <input
                  type="text"
                  value={companyNameEn}
                  onChange={(e) => setCompanyNameEn(e.target.value)}
                  placeholder="e.g. Royal Modern Laundry"
                  className="w-full text-sm font-semibold px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'companyNameArLabel')} *
                </label>
                <input
                  type="text"
                  value={companyNameAr}
                  onChange={(e) => setCompanyNameAr(e.target.value)}
                  placeholder="مثال: مغسلة رويال الحديثة"
                  className="w-full text-sm font-semibold px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'companyTaglineEn')}
                </label>
                <input
                  type="text"
                  value={taglineEn}
                  onChange={(e) => setTaglineEn(e.target.value)}
                  placeholder="e.g. Express Dry Cleaning & Garment Care"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'companyTaglineAr')}
                </label>
                <input
                  type="text"
                  value={taglineAr}
                  onChange={(e) => setTaglineAr(e.target.value)}
                  placeholder="مثال: خدمات الغسيل والكي والتعقيم السريع"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'crNumberLabel')}
                </label>
                <input
                  type="text"
                  value={crNumber}
                  onChange={(e) => setCrNumber(e.target.value)}
                  placeholder="e.g. 10998877"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'taxNumberLabel')}
                </label>
                <input
                  type="text"
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  placeholder="e.g. OM1100223344"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'adminPhoneLabel')}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+968 9123 4567"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'adminEmailLabel')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@royallaundry.om"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                {language === 'ar' ? 'العنوان والموقع الرئيسي' : 'Physical Address / Headquarters'}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Muscat, Al Khuwair Main Commercial Street, Sultanate of Oman"
                className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* SECTION 4: Receipt & Invoice Header/Footer Notes */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                style={{ backgroundColor: themeColor }}
              >
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">{t(language, 'receiptBrandingSection')}</h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar'
                    ? 'رسائل الترحيب والشروط التي تُطبع مباشرة على فواتير العملاء الورقية والـ PDF.'
                    : 'Custom announcement and terms printed on customer receipts and WhatsApp invoices.'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'receiptHeaderCustomNote')}
                </label>
                <input
                  type="text"
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  placeholder="★ أهلاً بكم في مغسلتنا • خدمات التوصيل السريع متاحة ★"
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {t(language, 'receiptFooterCustomNote')}
                </label>
                <textarea
                  rows={2}
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  placeholder="شكراً لاختياركم خدماتنا. المغسلة غير مسؤولة عن الملابس المتروكة لأكثر من 30 يوماً."
                  className="w-full text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm text-white shadow-xl shadow-slate-900/20 hover:opacity-95 transition-all transform active:scale-98 cursor-pointer"
              style={{ backgroundColor: themeColor }}
            >
              <Save className="w-5 h-5" />
              <span>{t(language, 'saveThemeChanges')}</span>
            </button>
          </div>
        </form>

        {/* Live Simulation Preview (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-24 space-y-4">
            
            {/* Tab selector for preview */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 px-2">
                <Eye className="w-4 h-4 text-indigo-600" />
                <span>{t(language, 'livePreviewTitle')}</span>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewTab('pos')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    previewTab === 'pos'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {language === 'ar' ? 'شاشة الكاشير' : 'Cashier POS'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('receipt')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    previewTab === 'receipt'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {language === 'ar' ? 'الفاتورة المطبوعة' : 'Printed Receipt'}
                </button>
              </div>
            </div>

            {/* PREVIEW: CASHIER POS VIEW */}
            {previewTab === 'pos' && (
              <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-2xl border border-slate-800 space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                  <span className="flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Cashier Simulation Screen</span>
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono text-[10px]">
                    LIVE SYNC
                  </span>
                </div>

                {/* Simulated Cashier Header */}
                <div
                  className="rounded-2xl p-4 text-white shadow-lg flex items-center justify-between gap-3"
                  style={{
                    background: `linear-gradient(135deg, ${themeColor} 0%, #0f172a 100%)`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white p-1 shadow-md flex items-center justify-center overflow-hidden shrink-0">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt="Logo"
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="text-xl">🧺</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-white leading-tight">
                        {language === 'ar' ? companyNameAr || companyNameEn || 'مغسلة رويال' : companyNameEn || companyNameAr || 'Royal Modern Laundry'}
                      </h4>
                      <p className="text-[11px] text-white/80 line-clamp-1">
                        {language === 'ar' ? taglineAr || taglineEn || 'عناية فائقة بالملابس' : taglineEn || taglineAr || 'Premium Garment Care'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/20 text-white font-bold text-[10px] uppercase tracking-wider backdrop-blur-xs">
                    Branch POS
                  </span>
                </div>

                {/* Simulated POS Card Mockup */}
                <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Order #ORD-1049</span>
                    <span className="font-bold text-white">3 Items</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-700/60 text-slate-300">
                      <span>Dishdasha / Thobe (Wash & Press)</span>
                      <span className="font-mono text-white">{formatPrice(0.5)}</span>
                    </div>
                    <div className="flex justify-between py-1 text-slate-300">
                      <span>Suit 2-Piece (Dry Clean)</span>
                      <span className="font-mono text-white">{formatPrice(2.5)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="w-full py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all mt-2"
                    style={{ backgroundColor: themeColor }}
                  >
                    + Place & Handover Order ({formatPrice(3.0)})
                  </button>
                </div>

                <div className="text-[11px] text-slate-400 text-center bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  {language === 'ar'
                    ? '✨ يتم تطبيق هذا الشعار والألوان تلقائياً لجميع الكاشيرات التابعين لشركتك!'
                    : '✨ This custom branding applies instantly to all Cashiers under your administration!'}
                </div>
              </div>
            )}

            {/* PREVIEW: PRINTED THERMAL RECEIPT VIEW */}
            {previewTab === 'receipt' && (
              <div className="bg-white rounded-3xl p-6 text-slate-900 shadow-2xl border border-slate-300 font-mono text-xs space-y-4 animate-in fade-in duration-150 relative">
                {/* Paper Serrated top border simulation */}
                <div className="text-center space-y-2 pb-3 border-b-2 border-dashed border-slate-300">
                  {logoUrl ? (
                    <div className="w-16 h-16 mx-auto rounded-xl p-1 border border-slate-200 flex items-center justify-center overflow-hidden bg-white shadow-xs">
                      <img
                        src={logoUrl}
                        alt="Receipt Logo"
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ) : (
                    <div className="text-2xl">🧺</div>
                  )}

                  <div className="font-black text-sm uppercase tracking-wide text-slate-900">
                    {companyNameEn || 'ROYAL LAUNDRY'}
                  </div>
                  {companyNameAr && (
                    <div className="font-bold text-xs text-slate-800">
                      {companyNameAr}
                    </div>
                  )}

                  {(taglineEn || taglineAr) && (
                    <div className="text-[10px] text-slate-500 italic">
                      {taglineEn || taglineAr}
                    </div>
                  )}

                  {receiptHeader && (
                    <div
                      className="text-[10px] font-bold p-1 rounded-md text-white my-1"
                      style={{ backgroundColor: themeColor }}
                    >
                      {receiptHeader}
                    </div>
                  )}

                  <div className="text-[10px] text-slate-600 space-y-0.5">
                    {crNumber && <div>CR: {crNumber}</div>}
                    {vatNumber && <div>VAT: {vatNumber}</div>}
                    {phone && <div>Tel: {phone}</div>}
                    {address && <div>{address}</div>}
                  </div>
                </div>

                {/* Receipt Details Mock */}
                <div className="text-[11px] space-y-1 border-b border-dashed border-slate-300 pb-2">
                  <div className="flex justify-between">
                    <span>Order: #ORD-2026-981</span>
                    <span>Date: 18/08/2026</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer: Ahmed Al-Busaidi</span>
                    <span>Branch: Main HQ</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1 text-[11px] border-b border-dashed border-slate-300 pb-2">
                  <div className="flex justify-between font-bold">
                    <span>Item</span>
                    <span>Total</span>
                  </div>
                  <div className="flex justify-between">
                    <span>2x Thobe (Iron)</span>
                    <span>{formatPrice(1.0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>1x Blanket King (Wash)</span>
                    <span>{formatPrice(3.5)}</span>
                  </div>
                </div>

                {/* Totals */}
                <div className="space-y-1 text-[11px] font-bold">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatPrice(4.5)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-normal">
                    <span>VAT (5%):</span>
                    <span>{formatPrice(0.225)}</span>
                  </div>
                  <div
                    className="flex justify-between text-sm p-1.5 rounded-lg text-white font-black"
                    style={{ backgroundColor: themeColor }}
                  >
                    <span>NET TOTAL:</span>
                    <span>{formatPrice(4.725)}</span>
                  </div>
                </div>

                {/* Receipt Footer */}
                <div className="text-center pt-2 text-[10px] text-slate-500 border-t-2 border-dashed border-slate-300 space-y-1">
                  {receiptFooter ? (
                    <div className="font-semibold text-slate-700">{receiptFooter}</div>
                  ) : (
                    <div>Thank you for your visit! We appreciate your trust.</div>
                  )}
                  <div className="text-[9px] text-slate-400 font-sans">
                    Powered by Modern Laundry POS
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
