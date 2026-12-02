import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { useTheme } from '../hooks/useTheme';
import {
  LayoutDashboard,
  Pill,
  ScanQrCode,
  LineChart,
  Flame,
  Settings,
  Bell,
  Sun,
  Moon,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  AlertTriangle,
  Bot,
} from 'lucide-react';
import AlarmModal from '../components/medicine/AlarmModal';

const DashboardLayout = () => {
  const { theme, toggleTheme } = useTheme();
  const { notifications, dismissNotification, sosTriggered, resetSOS, user, logout, emergencyEscalations } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Medications', path: '/app/medicine', icon: Pill },
    { name: 'AI Health Assistant', path: '/app/assistant', icon: Bot },
    { name: 'Scanner & Pill Verify', path: '/app/scanner', icon: ScanQrCode },
    { name: 'Vitals & Streaks', path: '/app/reports', icon: LineChart },
    { name: 'Emergency Portal', path: '/app/emergency', icon: Flame },
    { name: 'Settings', path: '/app/settings', icon: Settings },
  ];

  const activeItem = menuItems.find((item) => location.pathname.startsWith(item.path));
  const pageTitle = activeItem ? activeItem.name : 'Workspace';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200 flex">
      {/* SOS Active Banner */}
      {sosTriggered && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-rose-600 text-white flex items-center justify-between px-6 py-3 font-semibold text-sm shadow-md">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>CRITICAL ALERT: Medical Distress Protocol Active. Emergency alert logged.</span>
          </div>
          <button
            onClick={resetSOS}
            className="px-3 py-1 bg-white text-rose-600 rounded-lg hover:bg-rose-50 transition-colors font-bold text-xs"
          >
            Cancel Alert
          </button>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 xl:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 xl:translate-x-0 xl:static xl:flex xl:flex-col ${
          isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } ${sosTriggered ? 'pt-12' : ''}`}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#0F766E] rounded-lg text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-extrabold tracking-tight text-[#0F172A] dark:text-white">
              Medi<span className="text-[#0F766E]">Guard</span> AI
            </span>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 xl:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group relative ${
                  isActive
                    ? 'bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300 border-l-4 border-[#0F766E]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform duration-150 group-hover:scale-105 ${
                    isActive ? 'text-[#0F766E] dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{item.name}</span>
                {item.name === 'Emergency Portal' && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-rose-500" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header
          className={`h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-4 sm:px-6 z-20 ${
            sosTriggered ? 'mt-12' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 xl:hidden transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] dark:text-white">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 relative transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {isNotificationOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsNotificationOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 z-40 py-3 text-[#0F172A] dark:text-slate-100">
                    <div className="px-4 pb-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="font-bold text-sm">System Alerts</span>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        {notifications.length} Active
                      </span>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-400">
                          No active notifications
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 flex gap-2.5 items-start justify-between"
                          >
                            <div className="flex gap-2.5">
                              <span
                                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                  notif.type === 'danger'
                                    ? 'bg-rose-500'
                                    : notif.type === 'warning'
                                    ? 'bg-amber-500'
                                    : 'bg-[#0F766E]'
                                }`}
                              />
                              <div>
                                <p className="text-xs font-semibold leading-normal">{notif.message}</p>
                                <span className="text-[10px] text-slate-400 mt-1 block">{notif.timestamp}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => dismissNotification(notif.id)}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-[10px] font-semibold"
                            >
                              Dismiss
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Tag */}
            <Link
              to="/app/settings"
              className="flex items-center gap-2 pl-2.5 border-l border-slate-200 dark:border-slate-800 hover:opacity-85 transition-opacity"
            >
              <div className="w-8 h-8 rounded-full bg-[#0F766E] flex items-center justify-center text-white font-bold text-xs shadow-sm">
                {user ? (user.name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('') : 'MG'}
              </div>
              <span className="hidden md:inline text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                {user ? user.name : 'MediGuard User'}
              </span>
            </Link>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {emergencyEscalations?.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    {emergencyEscalations.length} unconfirmed medication alarm(s) escalated to Emergency Contact.
                  </span>
                </div>
                <Link to="/app/emergency" className="font-extrabold underline shrink-0">
                  View Emergency Portal
                </Link>
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>
      <AlarmModal />
    </div>
  );
};

export default DashboardLayout;
