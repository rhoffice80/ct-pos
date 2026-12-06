import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { OwnerDashboard } from './components/Owner/OwnerDashboard';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { CashierDashboard } from './components/Cashier/CashierDashboard';
import { t } from './translations';
import { AlertOctagon } from 'lucide-react';
import { CashDrawerButton } from './components/CashDrawerButton';
import { MembersPage } from './components/MembersPage';
import { useMembersRoute } from './lib/membersRoute';

const MainApp: React.FC = () => {
  const { language, currentUser } = useApp();
  const { isMembersView, setMembersView } = useMembersRoute();

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Account Blocked Alert Banner */}
        {currentUser.isBlocked ? (
          <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-8 text-center space-y-3 shadow-md max-w-xl mx-auto my-12">
            <AlertOctagon className="w-12 h-12 text-rose-600 mx-auto" />
            <h2 className="text-xl font-bold text-rose-900">{t(language, 'blockedAccount')}</h2>
            <p className="text-xs text-rose-700">
              Your account ({currentUser.email}) has been deactivated by system administrator. Switch roles above to continue.
            </p>
          </div>
        ) : isMembersView ? (
          <MembersPage onBack={() => setMembersView(false)} />
        ) : (
          <>
            {/* Render Dashboard based on Role */}
            {currentUser.role === 'owner' && <OwnerDashboard />}
            {currentUser.role === 'admin' && <AdminDashboard />}
            {currentUser.role === 'cashier' && <CashierDashboard />}
          </>
        )}

      </main>

      {/* Persistent Floating Cash Drawer Button (Always visible even when scrolling) */}
      <CashDrawerButton variant="floating" />

      {/* Clean Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-400 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            &copy; {new Date().getFullYear()} {t(language, 'appName')} • Bilingual Laundry POS & Management System
          </div>
          <div className="text-[11px] text-slate-500">
            Arabic & English • Owner / Admin / Cashier Granular Controls • WhatsApp Customer Alerts
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
