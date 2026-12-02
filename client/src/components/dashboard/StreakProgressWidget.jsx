import React, { useEffect } from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { Flame, Trophy, CheckCircle2, XCircle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const StreakProgressWidget = () => {
  const { streakData, refreshStreaks } = useApp();

  useEffect(() => {
    refreshStreaks();
  }, [refreshStreaks]);

  const currentStreak = streakData?.currentStreak || 0;
  const longestStreak = streakData?.longestStreak || 0;
  const overallAdherence = streakData?.overallAdherence || 0;
  const takenDoses = streakData?.takenDoses || 0;
  const missedDoses = streakData?.missedDoses || 0;
  const last7Days = streakData?.last7Days || [];
  const sourceLabel =
    streakData?.storage === 'mongodb'
      ? 'MongoDB Synced'
      : streakData?.storage === 'memory'
      ? 'Server Synced'
      : 'Local Tracking';

  return (
    <Card
      title="Daily Streaks & Adherence Progress"
      subtitle="Real-time consistency from your confirmed medication logs (last 7 & 30 days)"
      headerAction={<Badge variant="success">{sourceLabel}</Badge>}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 text-xs font-bold">
              <Flame className="w-4 h-4" />
              Current Streak
            </div>
            <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-1">
              {currentStreak} <span className="text-xs font-semibold text-slate-500">days</span>
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-teal-50 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/40">
            <div className="flex items-center gap-2 text-[#0F766E] dark:text-teal-400 text-xs font-bold">
              <Trophy className="w-4 h-4" />
              Best Streak
            </div>
            <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-1">
              {longestStreak} <span className="text-xs font-semibold text-slate-500">days</span>
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/20 border border-sky-200/80 dark:border-sky-800/40">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              30-Day Adherence
            </div>
            <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-1">
              {overallAdherence}%
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-xs font-bold">
              <XCircle className="w-4 h-4 text-rose-500" />
              Taken / Missed
            </div>
            <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-1">
              {takenDoses} <span className="text-sm font-semibold text-rose-600">/ {missedDoses}</span>
            </p>
          </div>
        </div>

        <div className="h-48 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7Days} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
              <Tooltip
                formatter={(val) => [`${val}%`, 'Adherence']}
                contentStyle={{
                  background: '#0F172A',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="adherence" name="Daily Adherence %" fill="#0F766E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};

export default StreakProgressWidget;
