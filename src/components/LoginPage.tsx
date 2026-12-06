import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import {
  LogIn,
  Globe,
  AlertCircle,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { language, setLanguage, loginWithUsernameAndPassword } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const res = loginWithUsernameAndPassword(identifier, password);
    if (!res.success) {
      setErrorMsg(res.error || (language === 'ar' ? 'فشل تسجيل الدخول' : 'Login failed'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Background Decorative Subtle Gradients */}
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-indigo-900/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Controls */}
      <header className="max-w-6xl w-full mx-auto px-6 py-4 flex items-center justify-between relative z-10 border-b border-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/40">
            🧺
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white leading-tight">
              {t(language, 'appName')}
            </h1>
            <p className="text-xs text-slate-400">
              {t(language, 'appSubtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-indigo-300 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Globe className="w-4 h-4 text-indigo-400" />
            <span>{t(language, 'switchLanguage')}</span>
          </button>
        </div>
      </header>

      {/* Center Main Content Container */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-8 relative z-10 flex flex-col justify-center">
        <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          
          {/* Welcome Banner */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-indigo-600/30">
              <LogIn className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-black text-white">
              {language === 'ar' ? 'تسجيل الدخول للنظام' : 'System Sign In'}
            </h2>
            <p className="text-xs text-slate-400">
              {language === 'ar'
                ? 'أدخل اسم المستخدم أو البريد الإلكتروني مع كلمة المرور للمتابعة'
                : 'Enter your username or email and password to continue'}
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-semibold rounded-2xl flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">
                {language === 'ar' ? 'اسم المستخدم / البريد الإلكتروني' : 'Username / Email'} *
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5 rtl:right-3.5 rtl:left-auto" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder={language === 'ar' ? 'أدخل اسم المستخدم أو البريد' : 'Enter username or email'}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-10 py-3 text-white font-semibold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">
                {language === 'ar' ? 'كلمة المرور' : 'Password'} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5 rtl:right-3.5 rtl:left-auto" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-10 py-3 text-white font-semibold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600 text-xs"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 rtl:left-3.5 rtl:right-auto text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-black text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
            </button>
          </form>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-900 relative z-10">
        &copy; {new Date().getFullYear()} {t(language, 'appName')} • {language === 'ar' ? 'نظام متكامل لإدارة وشؤون المغاسل بالفروع' : 'Complete Multi-Branch Laundry POS'}
      </footer>
    </div>
  );
};
