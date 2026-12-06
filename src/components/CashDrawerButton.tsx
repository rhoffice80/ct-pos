import React, { useState, useEffect, useCallback, useId } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import {
  sendDrawerKickToPrinter,
  getSavedDrawerConfig,
  saveDrawerConfig,
  getDrawerLogs,
  CashDrawerConfig,
  DrawerOpenEvent,
} from '../utils/cashDrawer';
import {
  DollarSign,
  Printer,
  Volume2,
  VolumeX,
  Settings,
  History,
  CheckCircle2,
  Sparkles,
  ChevronUp,
  X,
  Sliders,
  Shield,
  Clock,
  Layers,
  Zap,
} from 'lucide-react';

interface CashDrawerButtonProps {
  variant?: 'floating' | 'inline' | 'navbar';
  className?: string;
  showAuditLogModal?: boolean;
}

export const CashDrawerButton: React.FC<CashDrawerButtonProps> = ({
  variant = 'floating',
  className = '',
}) => {
  const { language, currentUser, activeBranchId, branches } = useApp();

  const [isOpening, setIsOpening] = useState(false);
  const [lastKickInfo, setLastKickInfo] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [config, setConfig] = useState<CashDrawerConfig>(getSavedDrawerConfig);
  const [recentLogs, setRecentLogs] = useState<DrawerOpenEvent[]>(getDrawerLogs);
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [isMinimized, setIsMinimized] = useState(false);

  const titleId = useId();

  const currentBranch = branches.find((b) => b.id === activeBranchId);
  const branchName = currentBranch
    ? language === 'ar'
      ? currentBranch.nameAr
      : currentBranch.nameEn
    : undefined;

  // Refresh logs when audit modal opens
  useEffect(() => {
    if (showAuditModal || showSettings) {
      setRecentLogs(getDrawerLogs());
    }
  }, [showAuditModal, showSettings]);

  // Primary function: Send order to printer to open the cash drawer
  const handleOpenCashDrawer = useCallback(
    async (customReason?: string) => {
      if (isOpening) return;
      setIsOpening(true);

      const reason =
        customReason ||
        selectedReason ||
        (language === 'ar' ? 'فتح يدوي / بدون بيع' : 'Manual Open / No Sale');

      try {
        const result = await sendDrawerKickToPrinter({
          cashierName: currentUser?.name || 'Cashier',
          cashierId: currentUser?.id || 'cashier_1',
          branchName: branchName || 'Main Branch',
          branchId: activeBranchId,
          pin: config.pin,
          reason,
        });

        setLastKickInfo(result.message);
        setShowToast(true);
        setRecentLogs(getDrawerLogs());

        // Auto hide toast after 4.5 seconds
        setTimeout(() => {
          setShowToast(false);
        }, 4500);
      } catch (err) {
        console.error('Error sending cash drawer order to printer:', err);
      } finally {
        setTimeout(() => {
          setIsOpening(false);
        }, 400);
      }
    },
    [isOpening, selectedReason, language, currentUser, branchName, activeBranchId, config.pin]
  );

  // Global Keyboard shortcut: F12 or Ctrl+Shift+D or Ctrl+Alt+O
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent shortcut if an input is being typed and key is not F12
      const isInput =
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA';

      if (e.key === 'F12') {
        e.preventDefault();
        handleOpenCashDrawer();
      } else if (
        (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) ||
        (e.ctrlKey && e.altKey && (e.key === 'O' || e.key === 'o'))
      ) {
        if (!isInput) {
          e.preventDefault();
          handleOpenCashDrawer();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleOpenCashDrawer]);

  const handleTogglePin = (newPin: 2 | 5) => {
    const updated = { ...config, pin: newPin };
    setConfig(updated);
    saveDrawerConfig(updated);
  };

  const handleToggleSound = () => {
    const updated = { ...config, soundEnabled: !config.soundEnabled };
    setConfig(updated);
    saveDrawerConfig(updated);
  };

  // Toast notification for user confirmation
  const toastNotification = showToast && (
    <div
      id="cash-drawer-toast"
      role="alert"
      className="fixed bottom-24 end-6 z-50 max-w-sm bg-slate-900/95 backdrop-blur-md border-2 border-emerald-500/80 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200"
    >
      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
      </div>
      <div className="flex-1 text-xs">
        <div className="font-bold text-white flex items-center gap-1.5 text-sm">
          <span>{t(language, 'drawerKickSent')}</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        </div>
        <p className="text-emerald-300 mt-1 font-mono text-[11px] leading-relaxed">
          {t(language, 'drawerKickSuccessDetail')} • Pin {config.pin}
        </p>
        <p className="text-slate-400 mt-0.5 text-[10px]">
          {language === 'ar' ? 'تم إرسال الأمر إلى طابعة الإيصالات' : 'Kick order dispatched to thermal receipt printer'}
        </p>
      </div>
      <button
        onClick={() => setShowToast(false)}
        className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  // Settings & Options Popover
  const settingsPopover = showSettings && (
    <div
      id="cash-drawer-settings-popover"
      className="fixed bottom-24 end-6 z-50 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-5 text-white space-y-4 animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm">{t(language, 'drawerSettings')}</h4>
            <p className="text-[11px] text-slate-400">
              {language === 'ar' ? 'تكوين طابعة درج النقود والكاشير' : 'Thermal printer DK pulse config'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowSettings(false)}
          className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          aria-label="Close settings"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Reason Picker */}
      <div className="space-y-1.5 text-xs">
        <label className="text-slate-300 font-semibold flex items-center justify-between">
          <span>{t(language, 'drawerOpenReason')}</span>
          <span className="text-[10px] text-slate-500 font-normal">
            {language === 'ar' ? 'لتوثيق الجرد' : 'For audit trail'}
          </span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'no_sale', label: t(language, 'drawerReasonNoSale') },
            { id: 'change', label: t(language, 'drawerReasonChange') },
            { id: 'count', label: t(language, 'drawerReasonCount') },
            { id: 'emergency', label: t(language, 'drawerReasonEmergency') },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedReason(item.label)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium border text-left rtl:text-right transition-all cursor-pointer ${
                selectedReason === item.label
                  ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 font-bold'
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Printer RJ11 Pin Selection */}
      <div className="space-y-1.5 text-xs">
        <label className="text-slate-300 font-semibold">{t(language, 'printerKickMode')}</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTogglePin(2)}
            className={`p-2 rounded-xl text-xs border text-left rtl:text-right transition-all cursor-pointer ${
              config.pin === 2
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300 font-bold'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/90'
            }`}
          >
            <div className="font-bold">{t(language, 'drawerPin2')}</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">ESC p 0 25 250</div>
          </button>
          <button
            type="button"
            onClick={() => handleTogglePin(5)}
            className={`p-2 rounded-xl text-xs border text-left rtl:text-right transition-all cursor-pointer ${
              config.pin === 5
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300 font-bold'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/90'
            }`}
          >
            <div className="font-bold">{t(language, 'drawerPin5')}</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">ESC p 1 25 250</div>
          </button>
        </div>
      </div>

      {/* Sound Chime Toggle */}
      <div className="flex items-center justify-between bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2">
          {config.soundEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-500" />
          )}
          <span>{t(language, 'drawerSound')}</span>
        </div>
        <button
          type="button"
          onClick={handleToggleSound}
          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            config.soundEnabled
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-700 text-slate-400'
          }`}
        >
          {config.soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Action Buttons in Popover */}
      <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-800">
        <button
          type="button"
          onClick={() => {
            setShowSettings(false);
            setShowAuditModal(true);
          }}
          className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium border border-slate-700 transition-all cursor-pointer"
        >
          <History className="w-3.5 h-3.5 text-amber-400" />
          <span>{t(language, 'drawerAuditLog')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            handleOpenCashDrawer();
            setShowSettings(false);
          }}
          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-emerald-200" />
          <span>{t(language, 'drawerTestKick')}</span>
        </button>
      </div>
    </div>
  );

  // Audit History Modal
  const auditModal = showAuditModal && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowAuditModal(false);
      }}
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg p-6 text-white space-y-4 my-auto animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">{t(language, 'drawerAuditLog')}</h3>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'سجل عمليات فتح درج النقدية عبر الطابعة وتوثيق الكاشير'
                  : 'Cash drawer openings sent to printer with cashier timestamps'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAuditModal(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close audit log"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logs list */}
        <div className="max-h-80 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-800/60">
          {recentLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              {t(language, 'noDrawerLogs')}
            </div>
          ) : (
            recentLogs.map((log) => (
              <div key={log.id} className="pt-2.5 first:pt-0 flex items-start justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <span>{log.cashierName}</span>
                    {log.branchName && (
                      <span className="text-[10px] text-slate-400 font-normal">
                        • {log.branchName}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium">
                    {log.reason || 'Manual Open / No Sale'}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Pin {log.pin} • {log.method}
                  </div>
                </div>
                <div className="text-right rtl:text-left text-[11px] text-slate-400 shrink-0 font-mono">
                  {new Date(log.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-mono">
            {recentLogs.length} {language === 'ar' ? 'عملية مسجلة' : 'records logged'}
          </span>
          <button
            onClick={() => setShowAuditModal(false)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            {t(language, 'closeModal')}
          </button>
        </div>
      </div>
    </div>
  );

  // Variant: Floating Action Button (ALWAYS VISIBLE EVEN WHEN SCROLLING)
  if (variant === 'floating') {
    return (
      <>
        {/* Floating container fixed at bottom-right (LTR) / bottom-left (RTL) */}
        <div
          id="floating-cash-drawer-container"
          className={`fixed bottom-6 end-6 z-40 print:hidden flex items-center gap-2 select-none ${className}`}
        >
          {isMinimized ? (
            /* Minimized Icon Pill */
            <button
              type="button"
              id="btn-open-cash-drawer-minimized"
              onClick={() => handleOpenCashDrawer()}
              onContextMenu={(e) => {
                e.preventDefault();
                setShowSettings(true);
              }}
              title={`${t(language, 'openCashDrawer')} (F12)`}
              className={`group flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white shadow-2xl border-2 border-emerald-400/50 hover:border-emerald-300 transition-all duration-200 cursor-pointer active:scale-95 ${
                isOpening ? 'scale-95 ring-4 ring-emerald-400/50 brightness-125' : ''
              }`}
            >
              <div className="relative">
                <DollarSign className="w-6 h-6 text-white" />
                <Printer className="w-3.5 h-3.5 text-emerald-200 absolute -bottom-1 -right-1.5" />
              </div>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(false);
                }}
                className="absolute -top-1.5 -left-1.5 w-5 h-5 bg-slate-900 text-slate-300 rounded-full border border-slate-700 flex items-center justify-center text-[10px] hover:bg-slate-800"
                title="Expand button"
              >
                +
              </span>
            </button>
          ) : (
            /* Full Floating Tactile POS Cash Drawer Button */
            <div
              id="cash-drawer-main-wrapper"
              className="flex items-center rounded-2xl bg-slate-950/90 backdrop-blur-md p-1 border-2 border-emerald-500/70 shadow-2xl hover:border-emerald-400 transition-all duration-200 group"
            >
              {/* Primary Action Button: Open Cash Drawer */}
              <button
                type="button"
                id="btn-open-cash-drawer"
                onClick={() => handleOpenCashDrawer()}
                disabled={isOpening}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:via-teal-500 hover:to-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all duration-150 cursor-pointer active:scale-95 disabled:opacity-90 ${
                  isOpening ? 'ring-4 ring-emerald-400/60 scale-98 brightness-125' : ''
                }`}
                title={`${t(language, 'openCashDrawerDesc')} • Shortcut: F12`}
              >
                <div className="relative w-6 h-6 rounded-lg bg-emerald-950/40 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <DollarSign className="w-4 h-4 text-emerald-200" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                </div>

                <div className="flex flex-col text-left rtl:text-right">
                  <span className="font-extrabold tracking-tight leading-tight flex items-center gap-1">
                    <span>{t(language, 'openCashDrawer')}</span>
                  </span>
                  <span className="text-[10px] text-emerald-200 font-medium font-mono leading-none">
                    {language === 'ar' ? 'أمر الطابعة (DK Pulse)' : 'Send to Printer (DK)'}
                  </span>
                </div>

                {/* Keyboard Shortcut Indicator */}
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 bg-black/40 border border-white/20 rounded text-[10px] font-mono text-emerald-200 ml-1">
                  {t(language, 'cashDrawerShortcut')}
                </span>
              </button>

              {/* Options & Settings Button */}
              <button
                type="button"
                id="btn-cash-drawer-settings"
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors ml-0.5 cursor-pointer"
                title={t(language, 'drawerSettings')}
                aria-label={t(language, 'drawerSettings')}
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Minimize icon */}
              <button
                type="button"
                id="btn-cash-drawer-minimize"
                onClick={() => setIsMinimized(true)}
                className="p-1.5 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800/50 transition-colors"
                title="Minimize"
                aria-label="Minimize drawer button"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Notifications & Modals */}
        {toastNotification}
        {settingsPopover}
        {auditModal}
      </>
    );
  }

  // Variant: Inline button for Navbar or Checkout summary bar
  return (
    <>
      <button
        type="button"
        id="btn-open-cash-drawer-inline"
        onClick={() => handleOpenCashDrawer()}
        disabled={isOpening}
        className={`flex items-center gap-2 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 hover:border-emerald-400 text-emerald-300 hover:text-white rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-xs ${
          isOpening ? 'scale-95 ring-2 ring-emerald-400' : ''
        } ${className}`}
        title={`${t(language, 'openCashDrawerDesc')} (F12)`}
      >
        <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
        <span>{t(language, 'openCashDrawer')}</span>
        <Printer className="w-3 h-3 text-emerald-400" />
      </button>

      {toastNotification}
      {auditModal}
    </>
  );
};
