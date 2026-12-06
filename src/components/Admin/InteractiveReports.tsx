import React, { useState, useMemo } from 'react';
import { useApp, getUserAssignedBranches } from '../../context/AppContext';
import { t } from '../../translations';
import { Order, ServiceType, OrderStatus, PaymentStatus, PaymentMethod } from '../../types';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Calendar,
  Filter,
  Download,
  Search,
  RotateCcw,
  TrendingUp,
  CheckCircle2,
  Clock,
  DollarSign,
  Layers,
  Building2,
  Shirt,
  Sparkles,
  ShoppingBag,
  ArrowUpRight,
  PieChart,
  User,
  AlertCircle,
  X,
} from 'lucide-react';

interface InteractiveReportsProps {
  selectedBranchIds?: string[];
  onToggleBranch?: (branchId: string) => void;
  onSelectAllBranches?: () => void;
  onClearBranches?: () => void;
}

export const InteractiveReports: React.FC<InteractiveReportsProps> = ({
  selectedBranchIds: propSelectedBranchIds,
}) => {
  const { language, currentUser, branches, orders, serviceItems, formatPrice, activeCurrencySymbol, activeCurrency } = useApp();

  // Filter branches strictly assigned to this admin
  const adminBranches = useMemo(() => {
    return getUserAssignedBranches(currentUser, branches);
  }, [branches, currentUser]);

  const adminBranchIds = useMemo(() => adminBranches.map((b) => b.id), [adminBranches]);

  // Effective branches to display based on selectedBranchIds filter
  const effectiveBranchIds = useMemo(() => {
    if (propSelectedBranchIds !== undefined) {
      return propSelectedBranchIds;
    }
    return adminBranchIds;
  }, [propSelectedBranchIds, adminBranchIds]);

  // Default dates: This month (from 1st of current month to today)
  const todayStr = useMemo(() => new Date().toISOString().substring(0, 10), []);
  const firstOfMonthStr = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().substring(0, 10);
  }, []);

  // Filter States
  const [datePreset, setDatePreset] = useState<'today' | 'yesterday' | 'last7' | 'this_month' | 'last_month' | 'all' | 'custom'>('this_month');
  const [startDate, setStartDate] = useState<string>(firstOfMonthStr);
  const [endDate, setEndDate] = useState<string>(todayStr);

  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all'); // 'all', 'standard', 'express'
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [activeReportTab, setActiveReportTab] = useState<'orders' | 'services' | 'daily' | 'branches'>('orders');

  // Handle Preset Date Changes
  const handlePresetChange = (preset: 'today' | 'yesterday' | 'last7' | 'this_month' | 'last_month' | 'all' | 'custom') => {
    setDatePreset(preset);
    const now = new Date();

    if (preset === 'today') {
      const today = now.toISOString().substring(0, 10);
      setStartDate(today);
      setEndDate(today);
    } else if (preset === 'yesterday') {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      const yStr = y.toISOString().substring(0, 10);
      setStartDate(yStr);
      setEndDate(yStr);
    } else if (preset === 'last7') {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      setStartDate(d.toISOString().substring(0, 10));
      setEndDate(now.toISOString().substring(0, 10));
    } else if (preset === 'this_month') {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(d.toISOString().substring(0, 10));
      setEndDate(now.toISOString().substring(0, 10));
    } else if (preset === 'last_month') {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(first.toISOString().substring(0, 10));
      setEndDate(last.toISOString().substring(0, 10));
    } else if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    }
  };

  // Filter Orders Logic
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Must belong to admin's managed branches and currently selected/active branch filter
      if (!effectiveBranchIds.includes(o.branchId)) return false;

      // Branch filter
      if (selectedBranchId !== 'all' && o.branchId !== selectedBranchId) return false;

      // Date Range filter
      if (datePreset !== 'all') {
        const orderDate = o.createdAt.substring(0, 10);
        if (startDate && orderDate < startDate) return false;
        if (endDate && orderDate > endDate) return false;
      }

      // Order Status filter
      if (selectedStatus !== 'all' && o.status !== selectedStatus) return false;

      // Payment Status filter
      if (selectedPaymentStatus !== 'all' && o.paymentStatus !== selectedPaymentStatus) return false;

      // Payment Method filter
      if (selectedPaymentMethod !== 'all') {
        if (selectedPaymentMethod === 'cash' && o.paymentMethod !== 'cash') return false;
        if (selectedPaymentMethod === 'visa' && o.paymentMethod !== 'visa' && o.paymentMethod !== 'card' && o.paymentMethod !== 'mada') return false;
        if (selectedPaymentMethod === 'transfer' && o.paymentMethod !== 'transfer') return false;
      }

      // Urgency filter
      if (selectedUrgency === 'standard' && o.isExpress) return false;
      if (selectedUrgency === 'express' && !o.isExpress) return false;

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = o.clientName.toLowerCase().includes(q);
        const matchPhone = o.clientPhone.toLowerCase().includes(q);
        const matchId = o.id.toLowerCase().includes(q) || o.receiptNumber?.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchId) return false;
      }

      return true;
    });
  }, [
    orders,
    adminBranchIds,
    selectedBranchId,
    datePreset,
    startDate,
    endDate,
    selectedStatus,
    selectedPaymentStatus,
    selectedPaymentMethod,
    selectedUrgency,
    searchQuery,
  ]);

  // KPI Calculations
  const totalRevenue = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  }, [filteredOrders]);

  const totalOrderValue = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  }, [filteredOrders]);

  const unpaidAmount = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + (o.paymentStatus === 'unpaid' ? o.totalAmount : 0), 0);
  }, [filteredOrders]);

  const paidOrdersCount = useMemo(() => {
    return filteredOrders.filter((o) => o.paymentStatus === 'paid').length;
  }, [filteredOrders]);

  const averageOrderValue = useMemo(() => {
    return paidOrdersCount > 0 ? totalRevenue / paidOrdersCount : 0;
  }, [totalRevenue, paidOrdersCount]);

  const totalItemsProcessed = useMemo(() => {
    return filteredOrders.reduce((sum, o) => {
      return sum + o.items.reduce((itemSum, item) => itemSum + (item.quantity || 1), 0);
    }, 0);
  }, [filteredOrders]);

  const expressOrdersCount = useMemo(() => {
    return filteredOrders.filter((o) => o.isExpress).length;
  }, [filteredOrders]);

  // Service Breakdown Analytics
  const serviceBreakdown = useMemo(() => {
    const map = new Map<string, { nameEn: string; nameAr: string; quantity: number; revenue: number }>();

    filteredOrders.forEach((o) => {
      o.items.forEach((item) => {
        const key = item.serviceItemId || item.nameEn;
        const current = map.get(key) || {
          nameEn: item.nameEn,
          nameAr: item.nameAr,
          quantity: 0,
          revenue: 0,
        };
        current.quantity += item.quantity || 1;
        current.revenue += item.totalPrice || 0;
        map.set(key, current);
      });
    });

    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders]);

  // Daily Revenue Breakdown
  const dailyBreakdown = useMemo(() => {
    const map = new Map<string, { date: string; ordersCount: number; revenue: number; unpaid: number }>();

    filteredOrders.forEach((o) => {
      const date = o.createdAt.substring(0, 10);
      const current = map.get(date) || { date, ordersCount: 0, revenue: 0, unpaid: 0 };
      current.ordersCount += 1;
      if (o.paymentStatus === 'paid') {
        current.revenue += o.totalAmount;
      } else {
        current.unpaid += o.totalAmount;
      }
      map.set(date, current);
    });

    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredOrders]);

  // Reset all filters
  const handleResetFilters = () => {
    setDatePreset('this_month');
    setStartDate(firstOfMonthStr);
    setEndDate(todayStr);
    setSelectedBranchId('all');
    setSelectedStatus('all');
    setSelectedPaymentStatus('all');
    setSelectedPaymentMethod('all');
    setSelectedUrgency('all');
    setSearchQuery('');
  };

  // Export to Excel Handler
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      // --- SHEET 1: ORDERS REPORT ---
      const ordersSheetData = filteredOrders.map((o) => {
        const b = branches.find((br) => br.id === o.branchId);
        const branchName = language === 'ar' ? b?.nameAr || o.branchId : b?.nameEn || o.branchId;

        const serviceSummary = o.items
          .map((i) => `${language === 'ar' ? i.nameAr : i.nameEn} (x${i.quantity})`)
          .join('; ');

        return {
          [language === 'ar' ? 'رقم الطلب' : 'Order ID']: o.id,
          [language === 'ar' ? 'رقم الفاتورة' : 'Receipt No']: o.receiptNumber || o.id,
          [language === 'ar' ? 'التاريخ والوقت' : 'Date & Time']: o.createdAt,
          [language === 'ar' ? 'اسم العميل' : 'Customer Name']: o.clientName,
          [language === 'ar' ? 'رقم الهاتف' : 'Phone']: o.clientPhone,
          [language === 'ar' ? 'الفرع' : 'Branch']: branchName,
          [language === 'ar' ? 'اسم الكاشير' : 'Cashier']: o.cashierName || 'N/A',
          [language === 'ar' ? 'عدد القطع' : 'Total Items']: o.items.reduce((acc, i) => acc + (i.quantity || 1), 0),
          [language === 'ar' ? 'الملابس والخدمات' : 'Services Summary']: serviceSummary,
          [language === 'ar' ? 'خدمة مستعجلة' : 'Urgent Surge']: o.isExpress ? (language === 'ar' ? 'نعم (مستعجل)' : 'Yes') : (language === 'ar' ? 'عادي' : 'No'),
          [language === 'ar' ? 'حالة الطلب' : 'Order Status']: o.status,
          [language === 'ar' ? 'حالة الدفع' : 'Payment Status']: o.paymentStatus,
          [language === 'ar' ? 'طريقة الدفع' : 'Payment Method']: o.paymentMethod || 'N/A',
          [language === 'ar' ? `المجموع الفرعي (${activeCurrencySymbol})` : `Subtotal (${activeCurrency})`]: o.subtotal,
          [language === 'ar' ? `الخصم (${activeCurrencySymbol})` : `Discount (${activeCurrency})`]: o.discountAmount || 0,
          [language === 'ar' ? `الضريبة (${activeCurrencySymbol})` : `Tax (${activeCurrency})`]: o.taxAmount || 0,
          [language === 'ar' ? `الإجمالي النهائي (${activeCurrencySymbol})` : `Total Amount (${activeCurrency})`]: o.totalAmount,
        };
      });

      const wsOrders = XLSX.utils.json_to_sheet(ordersSheetData);
      XLSX.utils.book_append_sheet(wb, wsOrders, language === 'ar' ? 'قائمة الطلبات' : 'Orders Detail');

      // --- SHEET 2: SERVICES ANALYTICS ---
      const servicesSheetData = serviceBreakdown.map((s) => ({
        [language === 'ar' ? 'اسم الخدمة / الصنف' : 'Service Item']: language === 'ar' ? s.nameAr : s.nameEn,
        [language === 'ar' ? 'إجمالي الكمية المغسولة' : 'Quantity Processed']: s.quantity,
        [language === 'ar' ? `إجمالي الإيرادات (${activeCurrencySymbol})` : `Total Revenue (${activeCurrency})`]: s.revenue.toFixed(2),
      }));

      const wsServices = XLSX.utils.json_to_sheet(servicesSheetData);
      XLSX.utils.book_append_sheet(wb, wsServices, language === 'ar' ? 'تحليل الخدمات' : 'Services Analytics');

      // --- SHEET 3: DAILY TIMELINE ---
      const dailySheetData = dailyBreakdown.map((d) => ({
        [language === 'ar' ? 'التاريخ' : 'Date']: d.date,
        [language === 'ar' ? 'عدد الطلبات' : 'Total Orders']: d.ordersCount,
        [language === 'ar' ? `الإيرادات المحصلة (${activeCurrencySymbol})` : `Paid Revenue (${activeCurrency})`]: d.revenue.toFixed(2),
        [language === 'ar' ? `المبالغ المتبقية (${activeCurrencySymbol})` : `Unpaid Amount (${activeCurrency})`]: d.unpaid.toFixed(2),
      }));

      const wsDaily = XLSX.utils.json_to_sheet(dailySheetData);
      XLSX.utils.book_append_sheet(wb, wsDaily, language === 'ar' ? 'المبيعات اليومية' : 'Daily Sales');

      // --- SHEET 4: REPORT SUMMARY KPI ---
      const summarySheetData = [
        { Parameter: 'Report Period', Value: datePreset === 'all' ? 'All History' : `${startDate || 'Start'} to ${endDate || 'Today'}` },
        { Parameter: 'Generated At', Value: new Date().toLocaleString() },
        { Parameter: 'Total Orders Matching Filters', Value: filteredOrders.length },
        { Parameter: 'Paid Orders Count', Value: paidOrdersCount },
        { Parameter: `Total Collected Revenue (${activeCurrency})`, Value: formatPrice(totalRevenue) },
        { Parameter: `Total Order Value (${activeCurrency})`, Value: formatPrice(totalOrderValue) },
        { Parameter: `Unpaid Outstanding Balance (${activeCurrency})`, Value: formatPrice(unpaidAmount) },
        { Parameter: `Average Order Value (${activeCurrency})`, Value: formatPrice(averageOrderValue) },
        { Parameter: 'Total Garments/Items Processed', Value: totalItemsProcessed },
        { Parameter: 'Urgent/Express Orders Count', Value: expressOrdersCount },
        { Parameter: 'Branch Filter', Value: selectedBranchId === 'all' ? 'All Managed Branches' : selectedBranchId },
        { Parameter: 'Order Status Filter', Value: selectedStatus },
        { Parameter: 'Payment Status Filter', Value: selectedPaymentStatus },
        { Parameter: 'Payment Method Filter', Value: selectedPaymentMethod },
      ];

      const wsSummary = XLSX.utils.json_to_sheet(summarySheetData);
      XLSX.utils.book_append_sheet(wb, wsSummary, language === 'ar' ? 'ملخص التقرير' : 'Report KPI Summary');

      // Save File
      const filename = `Laundry_Report_${startDate || 'all'}_to_${endDate || 'today'}.xlsx`;
      XLSX.writeFile(wb, filename);
    } catch (err) {
      console.error('Error exporting excel file:', err);
      alert('Failed to generate Excel file. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION HEADER & EXPORT ACTION */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-indigo-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-400" />
            {language === 'ar' ? 'لوحة التحكم والتحليلات' : 'Dashboard & Analytics'}
          </div>
          <h2 className="text-xl font-black text-white">
            {language === 'ar' ? 'لوحة المبيعات والأداء المالي' : 'Financial & Sales Dashboard'}
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            {language === 'ar'
              ? 'قم بتحديد التواريخ والتصنيفات المطلوبة لتحليل المبيعات، ومتابعة التحصيل، وتصدير التقارير كملفات Excel مخصصة بنقرة واحدة.'
              : 'Customize date ranges, filter by branches, order status, or payment methods, and instantly export comprehensive reports to Excel.'}
          </p>
        </div>

        {/* Excel Export Button */}
        <button
          onClick={handleExportExcel}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-xl font-bold text-xs transition-all shadow-lg shadow-emerald-950/40 border border-emerald-400/30 cursor-pointer hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{language === 'ar' ? 'تصدير التقرير كـ Excel (.xlsx)' : 'Export to Excel (.xlsx)'}</span>
          <Download className="w-3.5 h-3.5 opacity-80" />
        </button>
      </div>

      {/* CONTROLS & FILTERS PANEL */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
        
        {/* Date Preset Selector Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <span>{language === 'ar' ? 'تحديد النطاق الزمني:' : 'Date Preset Range:'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <button
              onClick={() => handlePresetChange('today')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'today' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'اليوم' : 'Today'}
            </button>
            <button
              onClick={() => handlePresetChange('yesterday')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'yesterday' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'الأمس' : 'Yesterday'}
            </button>
            <button
              onClick={() => handlePresetChange('last7')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'last7' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'آخر 7 أيام' : 'Last 7 Days'}
            </button>
            <button
              onClick={() => handlePresetChange('this_month')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'this_month' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'هذا الشهر' : 'This Month'}
            </button>
            <button
              onClick={() => handlePresetChange('last_month')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'last_month' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'الشهر الماضي' : 'Last Month'}
            </button>
            <button
              onClick={() => handlePresetChange('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'جميع الأوقات' : 'All History'}
            </button>
            <button
              onClick={() => setDatePreset('custom')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                datePreset === 'custom' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? 'فترة مخصصة' : 'Custom Range'}
            </button>
          </div>
        </div>

        {/* Date Inputs & Multi-Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 text-xs">
          
          {/* Start Date */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'من تاريخ' : 'Start Date'}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setDatePreset('custom');
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'إلى تاريخ' : 'End Date'}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setDatePreset('custom');
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Branch Filter */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'تصفية حسب الفرع' : 'Filter Branch'}
            </label>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="all">
                {effectiveBranchIds.length < adminBranches.length
                  ? (language === 'ar' ? `جميع الفروع المحددة (${effectiveBranchIds.length})` : `All Selected Branches (${effectiveBranchIds.length})`)
                  : `${t(language, 'allBranches')} (${adminBranches.length})`}
              </option>
              {adminBranches
                .filter((b) => effectiveBranchIds.includes(b.id))
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {language === 'ar' ? b.nameAr : b.nameEn}
                  </option>
                ))}
            </select>
          </div>

          {/* Order Status Filter */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'حالة الطلب' : 'Order Status'}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{language === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
              <option value="received">{t(language, 'statusReceived')}</option>
              <option value="in_progress">{t(language, 'statusInProgress')}</option>
              <option value="ready">{t(language, 'statusReady')}</option>
              <option value="delivered">{t(language, 'statusDelivered')}</option>
              <option value="cancelled">{t(language, 'statusCancelled')}</option>
            </select>
          </div>

          {/* Payment Status Filter */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'حالة الدفع' : 'Payment Status'}
            </label>
            <select
              value={selectedPaymentStatus}
              onChange={(e) => setSelectedPaymentStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{language === 'ar' ? 'جميع حالات الدفع' : 'All Payment Statuses'}</option>
              <option value="paid">{t(language, 'paymentPaid')} (Paid)</option>
              <option value="unpaid">{t(language, 'paymentUnpaid')} (Unpaid)</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
            </label>
            <select
              value={selectedPaymentMethod}
              onChange={(e) => setSelectedPaymentMethod(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{language === 'ar' ? 'جميع طرق الدفع' : 'All Payment Methods'}</option>
              <option value="cash">{language === 'ar' ? 'نقداً (كاش)' : 'Cash'}</option>
              <option value="visa">{language === 'ar' ? 'بطاقة فيزا (Visa / Card)' : 'Visa / Card'}</option>
              <option value="transfer">{language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</option>
            </select>
          </div>

          {/* Urgency Filter */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">
              {language === 'ar' ? 'نوع السرعة' : 'Service Speed'}
            </label>
            <select
              value={selectedUrgency}
              onChange={(e) => setSelectedUrgency(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{language === 'ar' ? 'الجميع (عادي ومستعجل)' : 'All Speeds'}</option>
              <option value="standard">{language === 'ar' ? 'طلبات عادية فقط' : 'Standard Orders'}</option>
              <option value="express">{language === 'ar' ? 'طلبات مستعجلة فقط (Surge)' : 'Express Urgent Only'}</option>
            </select>
          </div>

        </div>

        {/* Search Bar & Reset Filters Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 rtl:left-auto rtl:right-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث باسم العميل، الهاتف، أو رقم الفاتورة...' : 'Search customer, phone, or invoice #...'}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rtl:right-auto rtl:left-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs text-slate-500 font-semibold">
              {language === 'ar' ? `النتائج: ${filteredOrders.length} طلب` : `Found ${filteredOrders.length} matching orders`}
            </span>
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 font-bold bg-slate-100 hover:bg-indigo-50 px-3 py-2 rounded-xl transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* KPI METRICS OVERVIEW RIBBON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Total Collected Revenue */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-1 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'ar' ? 'الإيرادات المحصلة' : 'Collected Revenue'}
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatPrice(totalRevenue)}
          </div>
          <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{paidOrdersCount} {language === 'ar' ? 'طلبات مدفوعة بالكامل' : 'fully paid orders'}</span>
          </div>
        </div>

        {/* Total Orders Count */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-1">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'ar' ? 'إجمالي عدد الطلبات' : 'Total Orders'}
            </div>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-indigo-950">{filteredOrders.length}</div>
          <div className="text-[11px] text-indigo-700 font-medium">
            {expressOrdersCount > 0 ? `⚡ ${expressOrdersCount} ${language === 'ar' ? 'طلبات مستعجلة' : 'urgent orders'}` : 'All matching criteria'}
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-1">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'ar' ? 'متوسط قيمة الفاتورة' : 'Avg Order Value'}
            </div>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatPrice(averageOrderValue)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            {language === 'ar' ? 'متوسط السلة للطلب المدفوع' : 'Average ticket per receipt'}
          </div>
        </div>

        {/* Unpaid Outstanding Balance */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-1">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'ar' ? 'المبالغ الغير محصلة' : 'Unpaid Outstanding'}
            </div>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600">
            {formatPrice(unpaidAmount)}
          </div>
          <div className="text-[11px] text-rose-600 font-medium">
            {language === 'ar' ? 'فواتير بالانتظار وعند التسليم' : 'Awaiting payment on pickup'}
          </div>
        </div>

        {/* Total Garments/Items Processed */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-1">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'ar' ? 'قطع ملابس تم تجهيزها' : 'Garments Processed'}
            </div>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <Shirt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-950">{totalItemsProcessed}</div>
          <div className="text-[11px] text-purple-700 font-medium">
            {language === 'ar' ? 'إجمالي القطع المغسولة/المكوية' : 'Total pieces cleaned & ironed'}
          </div>
        </div>

      </div>

      {/* REPORT VIEWS NAVIGATION TABS */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-200 flex flex-wrap gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveReportTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeReportTab === 'orders' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{language === 'ar' ? 'سجل الطلبات التفصيلي' : 'Detailed Orders Register'}</span>
        </button>

        <button
          onClick={() => setActiveReportTab('services')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeReportTab === 'services' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Shirt className="w-4 h-4" />
          <span>{language === 'ar' ? 'تحليل أداء الخدمات والملابس' : 'Services & Garments Analytics'}</span>
        </button>

        <button
          onClick={() => setActiveReportTab('daily')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeReportTab === 'daily' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>{language === 'ar' ? 'المبيعات اليومية والتسلسل الزمني' : 'Daily Sales Timeline'}</span>
        </button>

        <button
          onClick={() => setActiveReportTab('branches')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeReportTab === 'branches' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{language === 'ar' ? 'مقارنة أداء الفروع' : 'Branch Performance Comparison'}</span>
        </button>
      </div>

      {/* TAB 1: DETAILED ORDERS REGISTER */}
      {activeReportTab === 'orders' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-indigo-600" />
              {language === 'ar' ? `قائمة الطلبات المحددة (${filteredOrders.length})` : `Filtered Orders Table (${filteredOrders.length})`}
            </h3>
            <span className="text-xs text-slate-500 font-semibold">
              {language === 'ar' ? `إجمالي الفواتير: ${formatPrice(totalOrderValue)}` : `Total Value: ${formatPrice(totalOrderValue)}`}
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <ShoppingBag className="w-10 h-10 mx-auto text-slate-300" />
              <p className="font-bold text-sm text-slate-600">
                {language === 'ar' ? 'لا توجد طلبات تطابق معايير التصفية المحددة' : 'No orders match the selected filters.'}
              </p>
              <p className="text-xs text-slate-400">
                {language === 'ar' ? 'جرب تغيير التواريخ أو إعادة ضبط الفلاتر.' : 'Try adjusting the date range or resetting filters.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left rtl:text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3">{language === 'ar' ? 'رقم الطلب' : 'Order ID'}</th>
                    <th className="p-3">{language === 'ar' ? 'التاريخ والوقت' : 'Date & Time'}</th>
                    <th className="p-3">{language === 'ar' ? 'العميل' : 'Customer'}</th>
                    <th className="p-3">{language === 'ar' ? 'الفرع' : 'Branch'}</th>
                    <th className="p-3">{language === 'ar' ? 'القطع والخدمات' : 'Items & Services'}</th>
                    <th className="p-3">{language === 'ar' ? 'حالة الطلب' : 'Status'}</th>
                    <th className="p-3">{language === 'ar' ? 'حالة الدفع' : 'Payment'}</th>
                    <th className="p-3 text-right rtl:text-left">{language === 'ar' ? 'المبلغ الإجمالي' : 'Total'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {filteredOrders.map((ord) => {
                    const b = branches.find((br) => br.id === ord.branchId);

                    return (
                      <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono font-bold text-indigo-900">
                          {ord.id}
                          {ord.isExpress && (
                            <span className="ms-1.5 bg-amber-100 text-amber-900 text-[10px] font-black px-1.5 py-0.5 rounded">
                              ⚡ Surge
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-500">{ord.createdAt}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{ord.clientName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{ord.clientPhone}</div>
                        </td>
                        <td className="p-3 text-slate-700">
                          {language === 'ar' ? b?.nameAr : b?.nameEn}
                        </td>
                        <td className="p-3 max-w-xs truncate text-slate-600">
                          {ord.items.map((i) => `${language === 'ar' ? i.nameAr : i.nameEn} (x${i.quantity})`).join(', ')}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black ${
                              ord.status === 'delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'ready'
                                ? 'bg-blue-100 text-blue-800'
                                : ord.status === 'in_progress'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              ord.paymentStatus === 'paid'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {ord.paymentStatus === 'paid' ? `✓ Paid (${ord.paymentMethod || 'cash'})` : 'Unpaid'}
                          </span>
                        </td>
                        <td className="p-3 text-right rtl:text-left font-black text-slate-900 text-sm">
                          {formatPrice(ord.totalAmount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICE ANALYTICS */}
      {activeReportTab === 'services' && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'ar' ? 'أداء أصناف الملابس والخدمات' : 'Service & Garment Performance Analytics'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'ar' ? 'تحليل إجمالي عدد القطع والإيرادات لكل صنف خلال الفترة المحددة' : 'Breakdown of pieces processed and revenue generated per garment type.'}
              </p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-3 py-1.5 rounded-xl">
              {serviceBreakdown.length} {language === 'ar' ? 'صنف مباع' : 'unique services sold'}
            </span>
          </div>

          <div className="space-y-3">
            {serviceBreakdown.map((s) => {
              const pct = totalRevenue > 0 ? (s.revenue / totalRevenue) * 100 : 0;

              return (
                <div key={s.nameEn} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <div className="font-black text-slate-900 flex items-center gap-2">
                      <Shirt className="w-4 h-4 text-indigo-600" />
                      <span>{language === 'ar' ? s.nameAr : s.nameEn}</span>
                      <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">
                        {s.quantity} {language === 'ar' ? 'قطعة' : 'pcs'}
                      </span>
                    </div>
                    <div className="font-black text-indigo-950 text-sm">
                      {formatPrice(s.revenue)} ({pct.toFixed(1)}%)
                    </div>
                  </div>

                  <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DAILY SALES TIMELINE */}
      {activeReportTab === 'daily' && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-900 text-base">
            {language === 'ar' ? 'التسلسل الزمني للمبيعات اليومية' : 'Daily Revenue Timeline Breakdown'}
          </h3>

          <div className="space-y-2">
            {dailyBreakdown.map((d) => (
              <div key={d.date} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span className="font-bold text-slate-900">{d.date}</span>
                  <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-600">
                    {d.ordersCount} {language === 'ar' ? 'طلبات' : 'orders'}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {d.unpaid > 0 && (
                    <span className="text-rose-600 font-bold">
                      {language === 'ar' ? 'متبقي:' : 'Unpaid:'} {formatPrice(d.unpaid)}
                    </span>
                  )}
                  <span className="font-black text-emerald-700 text-sm">
                    {formatPrice(d.revenue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: BRANCH COMPARISON */}
      {activeReportTab === 'branches' && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-900 text-base">
            {language === 'ar' ? 'مقارنة أداء فروع الشركة' : 'Company Branches Revenue Comparison'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {adminBranches
              .filter((b) => effectiveBranchIds.includes(b.id))
              .map((b) => {
              const bOrders = filteredOrders.filter((o) => o.branchId === b.id);
              const bRev = bOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
              const bUnpaid = bOrders.reduce((sum, o) => sum + (o.paymentStatus === 'unpaid' ? o.totalAmount : 0), 0);
              const pct = totalRevenue > 0 ? (bRev / totalRevenue) * 100 : 0;

              return (
                <div key={b.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        {language === 'ar' ? b.nameAr : b.nameEn}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{b.code}</p>
                    </div>
                    <span className="bg-indigo-100 text-indigo-900 font-bold text-[10px] px-2 py-0.5 rounded-full">
                      {pct.toFixed(0)}% {language === 'ar' ? 'من الإجمالي' : 'of total'}
                    </span>
                  </div>

                  <div className="border-t border-slate-200/80 pt-2 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'ar' ? 'عدد الطلبات:' : 'Orders:'}</span>
                      <strong className="text-slate-900">{bOrders.length}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'ar' ? 'المبيعات المدفوعة:' : 'Paid Sales:'}</span>
                      <strong className="text-emerald-700 font-black">{formatPrice(bRev)}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'ar' ? 'الرصيد المتبقي:' : 'Unpaid:'}</span>
                      <strong className="text-rose-600">{formatPrice(bUnpaid)}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
