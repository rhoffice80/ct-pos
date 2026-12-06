import React, { useState, useRef, useEffect } from 'react';
import { useApp, getUserAssignedBranches } from '../context/AppContext';
import { t } from '../translations';
import { Building2, Store, Check, CheckSquare, Square, ChevronDown, ChevronUp, Layers, Sparkles } from 'lucide-react';

interface ActiveBranchDropdownProps {
  variant?: 'navbar' | 'dashboard' | 'compact';
  className?: string;
}

export const ActiveBranchDropdown: React.FC<ActiveBranchDropdownProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  const {
    language,
    currentUser,
    branches,
    activeBranchId,
    setActiveBranchId,
    activeBranchIds,
    setActiveBranchIds,
    toggleActiveBranchId,
    selectAllActiveBranches,
    activeBranding,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!currentUser) return null;

  // Filter branches assigned to current user
  const availableBranches = getUserAssignedBranches(currentUser, branches);

  if (availableBranches.length === 0) return null;

  // Selected branches within available branches
  const selectedInAvailable = activeBranchIds.filter((id) => availableBranches.some((b) => b.id === id));
  const isAllSelected = selectedInAvailable.length === availableBranches.length;
  const isSingle = selectedInAvailable.length === 1;

  // Primary label display
  const getDisplayText = () => {
    if (isAllSelected) {
      return language === 'ar'
        ? `جميع الفروع (${availableBranches.length})`
        : `All Branches (${availableBranches.length})`;
    }
    if (isSingle) {
      const singleBranch = availableBranches.find((b) => b.id === selectedInAvailable[0]);
      if (singleBranch) {
        return language === 'ar' ? singleBranch.nameAr : singleBranch.nameEn;
      }
    }
    if (selectedInAvailable.length > 1) {
      return language === 'ar'
        ? `${selectedInAvailable.length} فروع نشطة`
        : `${selectedInAvailable.length} Active Branches`;
    }
    return language === 'ar' ? 'حدد الفروع' : 'Select Branches';
  };

  const handleSelectAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    const allAvailableIds = availableBranches.map((b) => b.id);
    setActiveBranchIds(allAvailableIds);
  };

  const handleSelectOnly = (e: React.MouseEvent, branchId: string) => {
    e.stopPropagation();
    setActiveBranchIds([branchId]);
    setActiveBranchId(branchId);
  };

  const handleToggle = (branchId: string) => {
    if (selectedInAvailable.includes(branchId)) {
      if (selectedInAvailable.length === 1) {
        // Keep at least one branch or toggle to all
        return;
      }
      const next = selectedInAvailable.filter((id) => id !== branchId);
      setActiveBranchIds(next);
    } else {
      const next = [...selectedInAvailable, branchId];
      setActiveBranchIds(next);
    }
  };

  if (variant === 'dashboard') {
    return (
      <div className={`relative inline-block ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 bg-white/15 hover:bg-white/25 active:bg-white/30 backdrop-blur-md border border-white/25 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-xs select-none"
          title={language === 'ar' ? 'انقر لتحديد الفروع النشطة' : 'Click to select active branches'}
        >
          <Layers className="w-4 h-4 text-white shrink-0" />
          <div className="flex flex-col text-left rtl:text-right">
            <span className="text-[10px] text-white/80 leading-none">
              {language === 'ar' ? 'الفروع النشطة' : 'Active Branches'}
            </span>
            <span className="text-xs font-black leading-tight mt-0.5">{getDisplayText()}</span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5 text-white/80 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
          )}
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute top-full mt-2 left-0 rtl:left-auto rtl:right-0 w-80 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-3 z-50 animate-fade-in backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
              <div className="font-extrabold text-slate-200 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-indigo-400" />
                <span>{language === 'ar' ? 'تحديد الفروع النشطة' : 'Active Branches'}</span>
              </div>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
              >
                {t(language, 'selectAllBranches')}
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1 rtl:pr-0 rtl:pl-1">
              {availableBranches.map((b) => {
                const isSelected = selectedInAvailable.includes(b.id);
                return (
                  <div
                    key={b.id}
                    onClick={() => handleToggle(b.id)}
                    className={`group flex items-center justify-between p-2 rounded-xl text-xs transition-all cursor-pointer select-none border ${
                      isSelected
                        ? 'bg-indigo-950/70 border-indigo-500/50 text-white'
                        : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'border border-slate-600 bg-slate-800'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-xs leading-tight">
                          {language === 'ar' ? b.nameAr : b.nameEn}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {b.phone || (language === 'ar' ? b.addressAr : b.addressEn) || ''}
                        </span>
                      </div>
                    </div>

                    {availableBranches.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleSelectOnly(e, b.id)}
                        className="opacity-0 group-hover:opacity-100 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-700 hover:bg-indigo-600 text-slate-200 hover:text-white transition-all cursor-pointer"
                        title={language === 'ar' ? 'تحديد هذا الفرع فقط' : 'Focus only this branch'}
                      >
                        {t(language, 'selectOnlyThisBranch')}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 mt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{language === 'ar' ? 'المحدد:' : 'Selected:'}</span>
              <span className="font-bold text-indigo-300">
                {selectedInAvailable.length} / {availableBranches.length} {language === 'ar' ? 'فرع' : 'branches'}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Navbar Default Variant
  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 bg-slate-800/95 hover:bg-slate-700/90 active:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl px-3 py-1.5 text-xs text-white transition-all cursor-pointer shadow-xs select-none group"
        title={language === 'ar' ? 'انقر لاختيار الفروع النشطة' : 'Click to select active branches'}
      >
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs"
          style={{ backgroundColor: activeBranding?.themeColor || '#4f46e5' }}
        >
          <Building2 className="w-3.5 h-3.5" />
        </div>

        <div className="flex flex-col text-left rtl:text-right">
          <span className="text-[9px] text-slate-400 leading-none">
            {language === 'ar' ? 'الفروع النشطة' : 'Active Branches'}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="font-extrabold text-xs text-white leading-tight max-w-[140px] truncate">
              {getDisplayText()}
            </span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isAllSelected ? 'bg-emerald-400' : 'bg-indigo-400'
              }`}
            />
          </div>
        </div>

        {isOpen ? (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0 transition-colors ml-1 rtl:mr-1 rtl:ml-0" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0 transition-colors ml-1 rtl:mr-1 rtl:ml-0" />
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-80 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 p-3 z-50 animate-fade-in backdrop-blur-xl">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
            <div className="font-extrabold text-slate-200 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-indigo-400" />
              <span>{language === 'ar' ? 'تحديد الفروع النشطة' : 'Active Branches'}</span>
            </div>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
            >
              {t(language, 'selectAllBranches')}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1 rtl:pr-0 rtl:pl-1">
            {availableBranches.map((b) => {
              const isSelected = selectedInAvailable.includes(b.id);
              return (
                <div
                  key={b.id}
                  onClick={() => handleToggle(b.id)}
                  className={`group flex items-center justify-between p-2 rounded-xl text-xs transition-all cursor-pointer select-none border ${
                    isSelected
                      ? 'bg-indigo-950/70 border-indigo-500/50 text-white'
                      : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-600 bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs leading-tight">
                        {language === 'ar' ? b.nameAr : b.nameEn}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {b.phone || (language === 'ar' ? b.addressAr : b.addressEn) || ''}
                      </span>
                    </div>
                  </div>

                  {availableBranches.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleSelectOnly(e, b.id)}
                      className="opacity-0 group-hover:opacity-100 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-700 hover:bg-indigo-600 text-slate-200 hover:text-white transition-all cursor-pointer"
                      title={language === 'ar' ? 'تحديد هذا الفرع فقط' : 'Focus only this branch'}
                    >
                      {t(language, 'selectOnlyThisBranch')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 mt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>{language === 'ar' ? 'المحدد:' : 'Selected:'}</span>
            <span className="font-bold text-indigo-300">
              {selectedInAvailable.length} / {availableBranches.length} {language === 'ar' ? 'فرع' : 'branches'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
