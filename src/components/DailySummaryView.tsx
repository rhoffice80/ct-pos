import React from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import {
  BarChart3,
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Calendar,
  CreditCard,
  Banknote,
  Printer,
  Sparkles,
} from 'lucide-react';

export const DailySummaryView: React.FC = () => {
  const { language, orders, currentUser, branches, selectedBranchId, formatPrice } = useApp();

  const activeBranchId =
    currentUser?.role === 'cashier'
      ? currentUser.branchIds?.[0] || 'b1'
      : selectedBranchId || currentUser?.branchIds?.[0] || 'b1';

  const currentBranch = branches.find((b) => b.id === activeBranchId);

  const todayStr = new Date().toISOString().substring(0, 10);

  // Filter orders for today and this branch / cashier
  const branchOrders = orders.filter((o) => o.branchId === activeBranchId);
  const todayOrders = branchOrders.filter(
    (o) => o.createdAt.substring(0, 10) === todayStr
  );

  const totalRevenue = todayOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  const totalOrdersCount = todayOrders.length;
  const pendingOrders = todayOrders.filter((o) => o.status === 'received' || o.status === 'in_progress').length;
  const readyOrders = todayOrders.filter((o) => o.status === 'ready').length;
  const deliveredOrders = todayOrders.filter((o) => o.status === 'delivered').length;
  const cancelledOrders = todayOrders.filter((o) => o.status === 'cancelled').length;

  const cashTotal = todayOrders
    .filter((o) => o.paymentMethod?.toLowerCase().includes('cash') && o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const cardTotal = todayOrders
    .filter((o) => !o.paymentMethod?.toLowerCase().includes('cash') && o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const unpaidTotal = todayOrders
    .filter((o) => o.paymentStatus === 'unpaid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            {language === 'ar' ? 'تقرير وملخص الوردية اليومي' : 'Daily Shift & Revenue Summary'}
          </div>
          <h2 className="text-xl font-black">
            {currentBranch ? (language === 'ar' ? currentBranch.nameAr : currentBranch.nameEn) : 'Branch'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {language === 'ar' ? 'تاريخ اليوم:' : 'Today:'} {todayStr} • {language === 'ar' ? 'الكاشير:' : 'Cashier:'} {currentUser?.name}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold flex items-center gap-2 border border-white/20 backdrop-blur-sm transition-all"
        >
          <Printer className="w-4 h-4" />
          {language === 'ar' ? 'طباعة ملخص الوردية' : 'Print Shift Report'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">{t(language, 'totalRevenue')}</span>
            <div className="w-9 h-9 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatPrice(totalRevenue)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'المدفوع نقداً وإلكترونياً' : 'Paid cash & card orders'}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">{t(language, 'totalOrdersCount')}</span>
            <div className="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalOrdersCount} <span className="text-xs font-bold text-slate-400">{language === 'ar' ? 'طلب' : 'Orders'}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {deliveredOrders} {language === 'ar' ? 'تم تسليمها اليوم' : 'delivered today'}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">{language === 'ar' ? 'المدفوعات النقدية' : 'Cash Drawer'}</span>
            <div className="w-9 h-9 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center font-bold">
              <Banknote className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700">
            {formatPrice(cashTotal)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'المبلغ الفعلي في الدرج' : 'Cash in drawer register'}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">{language === 'ar' ? 'المدفوعات بالبطاقة' : 'Card / POS Terminal'}</span>
            <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-700">
            {formatPrice(cardTotal)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'شبكة / مدى / فيزا' : 'POS machine transactions'}
          </div>
        </div>
      </div>

      {/* Workflow Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">{language === 'ar' ? 'قيد التجهيز والغسيل' : 'In Processing'}</div>
            <div className="text-xl font-black text-slate-900 mt-1">{pendingOrders}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">{language === 'ar' ? 'جاهز للتسليم على الرف' : 'Ready on Shelf'}</div>
            <div className="text-xl font-black text-indigo-600 mt-1">{readyOrders}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">{language === 'ar' ? 'مبالغ غير مسددة (آجل)' : 'Unpaid Balance'}</div>
            <div className="text-xl font-black text-rose-600 mt-1">{formatPrice(unpaidTotal)}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Today's Transactions Table */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-indigo-600" />
          {language === 'ar' ? 'سجل طلبات ومعاملات اليوم' : "Today's Orders & Transactions"} ({todayOrders.length})
        </h3>

        {todayOrders.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            {language === 'ar' ? 'لم يتم تسجيل أي طلبات اليوم بعد' : 'No orders recorded today yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left rtl:text-right">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                  <th className="py-2.5 px-3">Receipt</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Items</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3 text-right rtl:text-left">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-indigo-600">
                      {order.receiptNumber}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{order.clientName}</div>
                      <div className="text-[10px] text-slate-400">{order.clientPhone}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} pcs
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'ready' ? 'bg-indigo-100 text-indigo-800' :
                        order.status === 'in_progress' ? 'bg-amber-100 text-amber-800' :
                        order.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {order.paymentStatus} {order.paymentMethod ? `(${order.paymentMethod})` : ''}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right rtl:text-left font-mono font-bold text-slate-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
