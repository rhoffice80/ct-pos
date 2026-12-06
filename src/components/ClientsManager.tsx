import React, { useState } from 'react';
import { useApp, getUserAssignedBranches } from '../context/AppContext';
import { t } from '../translations';
import { ClientProfile } from '../types';
import {
  UserCheck,
  Search,
  Plus,
  Edit2,
  Trash2,
  Percent,
  Phone,
  User,
  Tag,
  Building2,
  MapPin,
  Filter,
} from 'lucide-react';

interface ClientsManagerProps {
  isCashierView?: boolean;
}

export const ClientsManager: React.FC<ClientsManagerProps> = ({ isCashierView }) => {
  const {
    language,
    currentUser,
    branches,
    activeBranchId,
    clientProfiles,
    saveClientProfile,
    deleteClientProfile,
    orders,
  } = useApp();

  const userBranches = getUserAssignedBranches(currentUser, branches);
  const userBranchIds = userBranches.map((b) => b.id);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientDiscount, setClientDiscount] = useState<number>(10);
  const [clientNotes, setClientNotes] = useState('');
  const [clientBranchId, setClientBranchId] = useState<string>(() => {
    if (activeBranchId && userBranchIds.includes(activeBranchId)) return activeBranchId;
    return userBranchIds[0] || activeBranchId || 'b1';
  });
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');
  const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [clientToDelete, setClientToDelete] = useState<ClientProfile | null>(null);

  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    setClientPhone(rawVal);

    if (editingClient) return;

    const cleanInput = rawVal.trim().replace(/\D/g, '');
    if (!cleanInput || cleanInput.length < 3) return;

    // Search strictly within selected branch
    const matchedProfile = clientProfiles.find((cp) => {
      const isBranchMatch = cp.branchId === clientBranchId || (cp.branchIds && cp.branchIds.includes(clientBranchId));
      if (!isBranchMatch) return false;
      const digits = cp.phone.replace(/\D/g, '');
      return (cleanInput && digits === cleanInput) || cp.phone.trim() === rawVal.trim();
    });

    if (matchedProfile) {
      setClientName(matchedProfile.name);
      if (matchedProfile.email) setClientEmail(matchedProfile.email);
      if (matchedProfile.discountPercent !== undefined) setClientDiscount(matchedProfile.discountPercent);
      if (matchedProfile.notes) setClientNotes(matchedProfile.notes);
      return;
    }

    // Check order history for this specific branch
    const matchedOrder = orders.find((o) => {
      if (o.branchId !== clientBranchId) return false;
      const digits = o.clientPhone.replace(/\D/g, '');
      return ((cleanInput && digits === cleanInput) || o.clientPhone.trim() === rawVal.trim()) && !!o.clientName?.trim();
    });

    if (matchedOrder && matchedOrder.clientName) {
      setClientName(matchedOrder.clientName);
    }
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;

    saveClientProfile({
      id: editingClient ? editingClient.id : undefined,
      name: clientName.trim(),
      phone: clientPhone.trim(),
      email: clientEmail.trim() || undefined,
      branchId: clientBranchId,
      branchIds: [clientBranchId],
      companyId: currentUser?.companyId,
      discountPercent: Number(clientDiscount) || 0,
      notes: clientNotes.trim() || undefined,
    });

    setEditingClient(null);
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setClientDiscount(10);
    setClientNotes('');
    alert(language === 'ar' ? 'تم حفظ خصم وملف العميل بنجاح للفرع المحدد' : 'Client profile & discount saved successfully for selected branch');
  };

  const handleStartEdit = (client: ClientProfile) => {
    setEditingClient(client);
    setClientName(client.name);
    setClientPhone(client.phone);
    setClientEmail(client.email || '');
    setClientDiscount(client.discountPercent || 0);
    setClientNotes(client.notes || '');
    if (client.branchId && userBranchIds.includes(client.branchId)) {
      setClientBranchId(client.branchId);
    }
  };

  // Filter clients strictly to user's assigned branches
  const accessibleClients = clientProfiles.filter((c) => {
    if (currentUser?.role === 'owner') return true;
    if (c.branchId) {
      return userBranchIds.includes(c.branchId);
    }
    if (c.branchIds && c.branchIds.length > 0) {
      return c.branchIds.some((bId) => userBranchIds.includes(bId));
    }
    if (currentUser?.companyId && c.companyId) {
      return c.companyId === currentUser.companyId;
    }
    return false;
  });

  const branchFilteredClients = accessibleClients.filter((c) => {
    if (selectedBranchFilter === 'all') return true;
    return c.branchId === selectedBranchFilter || (c.branchIds && c.branchIds.includes(selectedBranchFilter));
  });

  const filteredClients = branchFilteredClients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  const getBranchLabel = (branchId?: string) => {
    if (!branchId) return language === 'ar' ? 'فرع عام' : 'General Branch';
    const found = branches.find((b) => b.id === branchId);
    if (!found) return branchId;
    return language === 'ar' ? found.nameAr : found.nameEn;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Create / Edit Client Form (5 COLS) */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            {editingClient ? t(language, 'editClientProfile') : t(language, 'addClientProfile')}
          </h3>
          {editingClient && (
            <button
              type="button"
              onClick={() => {
                setEditingClient(null);
                setClientName('');
                setClientPhone('');
                setClientEmail('');
                setClientDiscount(10);
                setClientNotes('');
              }}
              className="text-xs text-rose-600 hover:underline font-semibold"
            >
              {language === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
            </button>
          )}
        </div>

        <form onSubmit={handleSaveClient} className="space-y-3.5 text-xs">
          
          {/* Branch Assignment Selector */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              {language === 'ar' ? 'فرع العميل المعني *' : 'Target Branch *'}
            </label>
            {userBranches.length > 1 && !isCashierView ? (
              <select
                value={clientBranchId}
                onChange={(e) => setClientBranchId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
                required
              >
                {userBranches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {language === 'ar' ? b.nameAr : b.nameEn}
                  </option>
                ))}
              </select>
            ) : (
              <div className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-bold flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {getBranchLabel(clientBranchId)}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              {language === 'ar'
                ? 'بيانات هذا العميل ستكون مخصصة حصرياً لهذا الفرع ولن تظهر للفروع الأخرى'
                : 'This client profile is strictly isolated to this branch and will not leak to others'}
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'clientPhone')} *</label>
            <input
              type="tel"
              value={clientPhone}
              onChange={handlePhoneInputChange}
              placeholder="9XXXXXXX / +968 9X XXX XXX"
              dir="ltr"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
              required
            />
            <p className="text-[10px] text-slate-400 mt-1">
              {language === 'ar' ? 'عند إدخال هذا الرقم في كاشير هذا الفرع سيتم تطبيق الخصم تلقائياً' : 'Discount applies automatically when this branch cashier enters this phone'}
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'clientName')} *</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Salim Al-Maskari"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'clientDiscountPercent')} *</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={clientDiscount}
                  onChange={(e) => setClientDiscount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
                <span className="absolute right-3 rtl:right-auto rtl:left-3 top-2 font-bold text-slate-400">
                  %
                </span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t(language, 'adminEmail')}</label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@mail.com"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">{t(language, 'clientNotes')}</label>
            <input
              type="text"
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              placeholder="e.g. Regular Dishdasha client / Hotel account"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-2"
          >
            <UserCheck className="w-4 h-4" />
            {editingClient ? t(language, 'editClientProfile') : t(language, 'addClientProfile')}
          </button>
        </form>
      </div>

      {/* VIP Clients List (7 COLS) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">
              {t(language, 'clientsTitle')} ({filteredClients.length})
            </h3>
          </div>

          {/* Branch Filter Selector */}
          {userBranches.length > 1 && (
            <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              <button
                type="button"
                onClick={() => setSelectedBranchFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedBranchFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? 'جميع الفروع' : 'All Branches'}
              </button>
              {userBranches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBranchFilter(b.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    selectedBranchFilter === b.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {language === 'ar' ? b.nameAr : b.nameEn}
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 rtl:right-3 rtl:left-auto" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'بحث بالاسم أو الهاتف...' : 'Search clients...'}
              className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-1.5 text-xs text-slate-800 focus:outline-none"
            />
          </div>
        </div>

        {filteredClients.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
            {language === 'ar' ? 'لا يوجد عملاء مخصصين لهذا الفرع حالياً' : 'No clients found for this branch.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs hover:border-indigo-200 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-extrabold text-slate-900 text-sm">{client.name}</h4>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-0.5">
                      <Percent className="w-3 h-3" />
                      {client.discountPercent}% VIP Discount
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-indigo-500" />
                      {getBranchLabel(client.branchId)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px] mt-1">
                    <span className="flex items-center gap-1 text-indigo-600 font-bold">
                      <Phone className="w-3 h-3" />
                      {client.phone}
                    </span>
                    {client.email && <span>{client.email}</span>}
                  </div>

                  {client.notes && (
                    <div className="text-[11px] text-slate-400 mt-1 italic">
                      "{client.notes}"
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStartEdit(client)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-all cursor-pointer"
                    title="Edit Client Discount"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientToDelete(client)}
                    className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                    title="Delete Client"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CLIENT DELETE CONFIRMATION MODAL */}
      {clientToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'ar' ? 'حذف ملف العميل' : 'Delete Client Profile'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'هل أنت متأكد من حذف هذا العميل نهائياً؟' : 'Are you sure you want to delete this client?'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs font-bold text-slate-900">
              {clientToDelete.name} ({clientToDelete.phone})
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClientToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteClientProfile(clientToDelete.id);
                  setClientToDelete(null);
                }}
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
