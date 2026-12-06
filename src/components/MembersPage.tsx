import React from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../translations';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Crown, Lock, Megaphone, Shield, Sparkles, Store } from 'lucide-react';

interface MembersPageProps {
  onBack: () => void;
}

/**
 * Members-only welcome page. Rendered only for signed-in, unblocked staff
 * (owner, admin, cashier) — the app shows the login page to everyone else.
 * The sections below are placeholders meant to be replaced with real content.
 */
export const MembersPage: React.FC<MembersPageProps> = ({ onBack }) => {
  const { language, currentUser, activeBranding } = useApp();
  if (!currentUser) return null;

  const isAr = language === 'ar';
  const accent = activeBranding?.themeColor || '#4f46e5';
  const firstName = currentUser.name.split(' ')[0] || currentUser.name;

  const hour = new Date().getHours();
  const greeting = isAr
    ? hour < 12 ? 'صباح الخير' : 'مساء الخير'
    : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const companyName = isAr
    ? activeBranding?.companyNameAr || activeBranding?.companyNameEn || t(language, 'appName')
    : activeBranding?.companyNameEn || activeBranding?.companyNameAr || t(language, 'appName');

  const roleLabel = t(
    language,
    currentUser.role === 'owner' ? 'roleOwner' : currentUser.role === 'admin' ? 'roleAdmin' : 'roleCashier'
  );
  const RoleIcon = currentUser.role === 'owner' ? Crown : currentUser.role === 'admin' ? Shield : Store;
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const sections = [
    {
      icon: Megaphone,
      title: isAr ? 'إعلانات الفريق' : 'Team announcements',
      body: isAr
        ? 'شارك هنا آخر الأخبار والتحديثات المهمة مع فريق العمل.'
        : 'Share the latest news and important updates with your team here.',
    },
    {
      icon: BookOpen,
      title: isAr ? 'أدلة وإجراءات' : 'Guides & procedures',
      body: isAr
        ? 'أضف تعليمات العناية بالملابس، وسياسات الاستلام والتسليم، ونصائح خدمة العملاء.'
        : 'Add garment-care instructions, pickup and handover policies, and customer service tips.',
    },
    {
      icon: CalendarDays,
      title: isAr ? 'المناوبات والفعاليات' : 'Shifts & events',
      body: isAr
        ? 'اعرض جداول المناوبات والاجتماعات القادمة والمواعيد المهمة.'
        : 'Show shift schedules, upcoming meetings and key dates.',
    },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <BackIcon className="w-3.5 h-3.5" />
        <span>{isAr ? 'العودة إلى لوحة التحكم' : 'Back to dashboard'}</span>
      </button>

      {/* Welcome hero */}
      <section
        className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 sm:p-10 shadow-xl"
        style={{ backgroundImage: `radial-gradient(circle at 85% 15%, ${accent}66, transparent 55%)` }}
      >
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Lock className="w-3 h-3" />
            {isAr ? 'للأعضاء فقط' : 'Members only'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold">
            <RoleIcon className="w-3 h-3" />
            {roleLabel}
          </span>
        </div>

        <p className="text-sm text-slate-300">{greeting},</p>
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
          {isAr ? `أهلاً بك، ${firstName}` : `Welcome, ${firstName}`}
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-300 leading-relaxed">
          {isAr
            ? `هذه المساحة مخصصة لأعضاء فريق ${companyName}. يمكنك هنا العثور على كل ما تحتاجه خارج شاشة نقاط البيع.`
            : `This space is reserved for the ${companyName} team. It's where you'll find everything you need beyond the POS screen.`}
        </p>
        <Sparkles className="absolute -bottom-6 end-6 w-32 h-32 text-white/5" aria-hidden />
      </section>

      {/* Placeholder content sections */}
      <section className="grid gap-4 md:grid-cols-3">
        {sections.map(({ icon: Icon, title, body }) => (
          <article key={title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${accent}1a`, color: accent }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{body}</p>
            <p className="mt-4 text-[11px] font-semibold text-slate-400">
              {isAr ? 'المحتوى قريباً' : 'Content coming soon'}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
};
