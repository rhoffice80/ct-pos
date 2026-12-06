import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import {
  Crown,
  Shield,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Building2,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  KeyRound,
  Sparkles,
} from 'lucide-react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { language, currentUser, users, updateUser } = useApp();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setUsername(currentUser.username || '');
      setPassword(currentUser.password || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setCompanyName(currentUser.companyName || '');
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = name.trim();
    const trimmedUsername = username.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedComp = companyName.trim();

    if (!trimmedName) {
      setErrorMsg(language === 'ar' ? 'الرجاء إدخال الاسم' : 'Please enter your name');
      return;
    }

    if (!trimmedUsername) {
      setErrorMsg(language === 'ar' ? 'الرجاء إدخال اسم المستخدم' : 'Please enter username');
      return;
    }

    // Check if username is already taken by another user
    const duplicateUser = users.find(
      (u) => u.id !== currentUser.id && u.username.toLowerCase() === trimmedUsername
    );
    if (duplicateUser) {
      setErrorMsg(
        language === 'ar'
          ? 'اسم المستخدم هذا مستخدم بالفعل من قبل حساب آخر، يرجى اختيار اسم مستخدم آخر'
          : 'This username is already taken by another account, please choose a different one'
      );
      return;
    }

    const updatedUser = {
      ...currentUser,
      name: trimmedName,
      username: trimmedUsername,
      password: trimmedPassword || currentUser.password || 'password123',
      email: trimmedEmail || undefined,
      phone: trimmedPhone || currentUser.phone || '+968 90 000 000',
      companyName: trimmedComp || currentUser.companyName,
    };

    updateUser(updatedUser);
    setSuccessMsg(language === 'ar' ? 'تم تحديث بيانات الحساب بنجاح!' : 'Account information updated successfully!');

    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Royal / Dark gradient */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 p-6 text-white relative border-b border-amber-800/40">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-amber-600/30 border border-amber-400/40">
              {currentUser.role === 'owner' ? (
                <Crown className="w-7 h-7 text-amber-100" />
              ) : (
                currentUser.name.charAt(0)
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" />
                  {currentUser.role === 'owner'
                    ? language === 'ar'
                      ? 'المالك العام للنظام'
                      : 'System Superadmin'
                    : currentUser.role}
                </span>
              </div>
              <h2 className="text-xl font-black text-white mt-1">
                {language === 'ar' ? 'تعديل بيانات الحساب' : 'Edit Account Information'}
              </h2>
              <p className="text-xs text-amber-200/80 mt-0.5">
                {language === 'ar'
                  ? 'قم بتحديث الاسم، اسم المستخدم، كلمة المرور، ومعلومات التواصل الخاصة بك.'
                  : 'Update your personal name, login credentials, and contact details.'}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 font-semibold rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Full Name */}
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-amber-600" />
                {language === 'ar' ? 'الاسم الكامل' : 'Full Name'} *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Salim Al-Maawali"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 font-bold focus:outline-none focus:border-amber-600 transition-all text-xs"
                required
              />
            </div>

            {/* Username */}
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                {language === 'ar' ? 'اسم المستخدم (لتسجيل الدخول)' : 'Username (Login Identifier)'} *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. owner"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 font-mono font-bold focus:outline-none focus:border-amber-600 transition-all text-xs"
                required
              />
            </div>
          </div>

          {/* Password with Show/Hide toggle */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              {language === 'ar' ? 'كلمة المرور' : 'Password'} *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 pr-10 text-slate-900 font-semibold focus:outline-none focus:border-amber-600 transition-all text-xs font-mono"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'ar'
                ? 'يمكنك استخدام اسم المستخدم أو البريد أو رقم الهاتف مع كلمة المرور هذه لتسجيل الدخول.'
                : 'You can use this password alongside your username, email, or phone to log in.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Email Address */}
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@laundrymaster.om"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-amber-600 transition-all text-xs"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+968 99 888 777"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-amber-600 transition-all text-xs"
              />
            </div>
          </div>

          {/* Group / Enterprise Title */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              {language === 'ar' ? 'اسم المجموعة / المنشأة العامة' : 'Enterprise / Organization HQ'}
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Laundry Group HQ"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-amber-600 transition-all text-xs"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
            >
              {t(language, 'closeModal')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl shadow-md shadow-amber-600/20 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
