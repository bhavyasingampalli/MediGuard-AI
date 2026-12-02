import React from 'react';
import { useApp } from '../../hooks/useApp';
import { Pill, Activity, ShieldAlert, Flame } from 'lucide-react';
import Card from '../common/Card';

const StatsWidget = () => {
  const { medicines, notifications, streakData } = useApp();

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const isTakenToday = (med) => {
    const val = med.takenDates?.[todayStr];
    return val === true || (typeof val === 'object' && val?.status === 'TAKEN');
  };

  const totalDosesToday = medicines.length;
  const takenDosesToday = medicines.filter(isTakenToday).length;

  const adherenceRate = totalDosesToday > 0
    ? Math.round((takenDosesToday / totalDosesToday) * 100)
    : 100;

  const warningAlertsCount = notifications.filter((n) => n.type === 'warning' || n.type === 'danger').length;

  const stats = [
    {
      title: "Today's Adherence",
      value: `${adherenceRate}%`,
      subtitle: `${takenDosesToday} of ${totalDosesToday} doses taken`,
      icon: Activity,
      color: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      title: 'Daily Streak',
      value: `${streakData?.currentStreak || 0}d`,
      subtitle: `Best: ${streakData?.longestStreak || 0} days`,
      icon: Flame,
      color: 'text-amber-500 bg-amber-500/10',
    },
    {
      title: 'Active Medications',
      value: medicines.length,
      subtitle: 'Currently in tracker',
      icon: Pill,
      color: 'text-sky-500 bg-sky-500/10',
    },
    {
      title: 'Safety Warnings',
      value: warningAlertsCount,
      subtitle: 'Require attention',
      icon: ShieldAlert,
      color: warningAlertsCount > 0 ? 'text-rose-500 bg-rose-500/10 animate-pulse' : 'text-slate-400 bg-slate-100 dark:bg-slate-900/50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={idx} glass={true} className="border-slate-200/40 dark:border-slate-800/40 relative overflow-hidden">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.title}</p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{stat.subtitle}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsWidget;
