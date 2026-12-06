import React, { useState } from 'react';
import { useApp, getUserAssignedBranches } from '../context/AppContext';
import { t } from '../translations';
import { UserRole } from '../types';
import { Globe, Building2, Crown, Shield, Store, LogOut, Check, LogIn, UserCog, Edit3, Lock, LayoutDashboard } from 'lucide-react';
import { LoginModal } from './LoginModal';
import { EditProfileModal } from './EditProfileModal';
import { ActiveBranchDropdown } from './ActiveBranchDropdown';
import { CashDrawerButton } from './CashDrawerButton';
import { useMembersRoute } from '../lib/membersRoute';

export const Navbar: React.FC = () => {
  const {
    language,
    setLanguage,
    currentUser,
    setCurrentUserRole,
    activeBranchId,
    setActiveBranchId,
    branches,
    resetToDefaults,
    logoutUser,
    activeBranding,
  } = useApp();

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const { isMembersView, setMembersView } = useMembersRoute();

  if (!currentUser) return null;

  // Filter branches visible/assigned to active user
  const availableBranches = getUserAssignedBranches(currentUser, branches);

  const displayCompanyName = language === 'ar'
    ? activeBranding?.companyNameAr || activeBranding?.companyNameEn || t(language, 'appName')
    : activeBranding?.companyNameEn || activeBranding?.companyNameAr || t(language, 'appName');

  const displayTagline = language === 'ar'
    ? activeBranding?.taglineAr || activeBranding?.taglineEn || t(language, 'appSubtitle')
    : activeBranding?.taglineEn || activeBranding?.taglineAr || t(language, 'appSubtitle');

  return (
    <>
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 print:hidden shadow-md">
        {/* Top User Status & Language Strip */}
        <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="text-[11px] font-medium text-slate-400">
              {language === 'ar' ? 'المستخدم الحالي:' : 'Active Account:'}
            </span>
            <button
              onClick={() => setIsEditProfileOpen(true)}
              className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer group"
              title={language === 'ar' ? 'انقر لتعديل بياناتك' : 'Click to edit your info'}
            >
              {currentUser.role === 'owner' && <Crown className="w-3 h-3 text-amber-400" />}
              {currentUser.role === 'admin' && <Shield className="w-3 h-3 text-indigo-400" />}
              {currentUser.role === 'cashier' && <Store className="w-3 h-3 text-emerald-400" />}
              <span className="font-bold text-white text-[11px] group-hover:text-amber-300 transition-colors">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-slate-400 capitalize">
                ({t(language, currentUser.role === 'owner' ? 'roleOwner' : currentUser.role === 'admin' ? 'roleAdmin' : 'roleCashier')})
              </span>
              <Edit3 className="w-2.5 h-2.5 text-slate-400 group-hover:text-amber-400 ml-0.5" />
            </button>
          </div>

          {/* Right side: Language Switcher & Reset Demo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t(language, 'switchLanguage')}</span>
            </button>

            <button
              onClick={resetToDefaults}
              className="text-[11px] text-slate-400 hover:text-rose-400 underline transition-colors cursor-pointer"
              title="Reset data back to default preset"
            >
              Reset Demo
            </button>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          
          {/* Brand & Title */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg overflow-hidden bg-white p-0.5"
              style={{
                boxShadow: `0 8px 16px -4px ${activeBranding?.themeColor || '#4f46e5'}40`,
              }}
            >
              {activeBranding?.logoUrl ? (
                <img
                  src={activeBranding.logoUrl}
                  alt="Logo"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-xl">🧺</span>
              )}
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight flex items-center gap-2">
                <span>{displayCompanyName}</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {displayTagline}
              </p>
            </div>
          </div>

          {/* Branch Selector & Logged User Info */}
          <div className="flex items-center gap-3 text-xs">
            
            {/* Active Branch Selector or Owner Overall Control Badge */}
            {currentUser.role === 'owner' ? (
              <div className="flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 rounded-xl px-3 py-1.5 text-amber-300">
                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[9px] text-amber-400 font-bold uppercase tracking-wider">
                    {language === 'ar' ? 'نطاق الوصول' : 'Access Scope'}
                  </span>
                  <span className="text-white text-xs font-black flex items-center gap-1">
                    {language === 'ar' ? 'التحكم الشامل بالنظام' : 'Overall App Control'}
                  </span>
                </div>
              </div>
            ) : (
              <ActiveBranchDropdown variant="navbar" />
            )}

            {/* Members-only page toggle */}
            {!currentUser.isBlocked && (
              <button
                onClick={() => setMembersView(!isMembersView)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
                  isMembersView
                    ? 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-200 hover:border-indigo-400/60 hover:text-white'
                }`}
                title={language === 'ar' ? 'صفحة الأعضاء' : 'Members-only page'}
              >
                {isMembersView ? <LayoutDashboard className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">
                  {isMembersView
                    ? (language === 'ar' ? 'لوحة التحكم' : 'Dashboard')
                    : (language === 'ar' ? 'الأعضاء' : 'Members')}
                </span>
              </button>
            )}

            {/* Quick Open Cash Drawer Button in Navbar */}
            <CashDrawerButton variant="inline" className="hidden lg:inline-flex" />

            {/* User Profile Badge -> Opens EditProfileModal */}
            <button
              onClick={() => setIsEditProfileOpen(true)}
              className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/60 rounded-xl px-3 py-1.5 flex items-center gap-2.5 text-left transition-all cursor-pointer group shadow-xs"
              title={language === 'ar' ? 'تعديل بيانات الحساب' : 'Edit profile info'}
            >
              <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center font-bold">
                {currentUser.role === 'owner' ? <Crown className="w-3.5 h-3.5 text-amber-400" /> : currentUser.name.charAt(0)}
              </div>
              <div className="hidden md:block">
                <div className="font-bold text-slate-200 group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <span>{currentUser.name}</span>
                  <Edit3 className="w-2.5 h-2.5 text-slate-500 group-hover:text-amber-400" />
                </div>
                <div className="text-[10px] text-amber-400 capitalize flex items-center gap-1">
                  {currentUser.role === 'owner' && <Crown className="w-2.5 h-2.5 text-amber-400" />}
                  {t(language, currentUser.role === 'owner' ? 'roleOwner' : currentUser.role === 'admin' ? 'roleAdmin' : 'roleCashier')}
                </div>
              </div>
            </button>

            {/* Logout Button */}
            <button
              onClick={logoutUser}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/40 hover:bg-rose-600 border border-rose-800/60 text-rose-300 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
              title={language === 'ar' ? 'تسجيل الخروج والعودة لصفحة الدخول' : 'Log out and return to login page'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'ar' ? 'تسجيل الخروج' : 'Log Out'}</span>
            </button>

          </div>

        </div>
      </header>

      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
};


