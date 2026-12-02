import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { Plus, Scan, AlertTriangle, Bot, Sparkles } from 'lucide-react';
import StatsWidget from '../components/dashboard/StatsWidget';
import TodaySchedule from '../components/dashboard/TodaySchedule';
import RecentAlerts from '../components/dashboard/RecentAlerts';
import StreakProgressWidget from '../components/dashboard/StreakProgressWidget';

const DashboardPage = () => {
  const { user, medicines, streakData, emergencyEscalations } = useApp();

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const nextMed = medicines[0] || null;

  const quickActions = [
    {
      label: 'Add Medication',
      sub: 'Schedule & geofence',
      path: '/app/medicine',
      icon: Plus,
      color: 'bg-[#0F766E] hover:bg-[#0D655E] text-white',
    },
    {
      label: 'AI Health Chatbot',
      sub: 'Ask Gemini assistant',
      path: '/app/assistant',
      icon: Bot,
      color: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    },
    {
      label: 'Verify Pill / Rx',
      sub: 'OCR & photo check',
      path: '/app/scanner',
      icon: Scan,
      color: 'bg-sky-600 hover:bg-sky-700 text-white',
    },
    {
      label: 'Emergency Portal',
      sub: 'SOS & escalations',
      path: '/app/emergency',
      icon: AlertTriangle,
      color: 'bg-rose-600 hover:bg-rose-700 text-white',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0F766E] via-[#0D5C56] to-[#0F172A] p-6 sm:p-8 text-white shadow-lg">
        <div className="relative z-10 space-y-3.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-teal-50 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Alarms & AI Companion Active
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {getGreeting()}, {user?.name || 'MediGuard User'}
          </h2>

          <p className="text-sm text-teal-50/90 leading-relaxed">
            Your 30-day adherence score is{' '}
            <span className="text-white font-extrabold">{streakData?.overallAdherence || 0}%</span> with a{' '}
            <span className="text-amber-300 font-extrabold">{streakData?.currentStreak || 0}-day streak</span>.
            {emergencyEscalations.length > 0 && (
              <span className="text-rose-200 font-bold">
                {' '}({emergencyEscalations.length} unconfirmed dose escalation alert active)
              </span>
            )}
          </p>

          <div className="text-xs text-teal-100/85">
            {nextMed ? (
              <>
                Next Scheduled Dose:{' '}
                <span className="text-white font-semibold">
                  {nextMed.name} ({nextMed.dosage})
                </span>{' '}
                at {nextMed.time}
              </>
            ) : (
              'No medications scheduled yet — add one to enable smart alarms and geofence reminders.'
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={idx}
              to={action.path}
              className={`p-4 sm:p-5 rounded-2xl ${action.color} shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-28`}
            >
              <div className="p-2 bg-white/15 rounded-xl w-fit">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-xs sm:text-sm tracking-tight block">{action.label}</span>
                <span className="text-[11px] opacity-80 block">{action.sub}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Metrics Cards */}
      <StatsWidget />

      {/* Daily Streaks & Progress Chart */}
      <StreakProgressWidget />

      {/* Checklist & Logs layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TodaySchedule />
        <RecentAlerts />
      </div>
    </div>
  );
};

export default DashboardPage;
