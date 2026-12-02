import React from 'react';
import { useApp } from '../../hooks/useApp';
import { ShieldAlert, Bell, Sparkles, HeartHandshake } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';

const RecentAlerts = () => {
  const { notifications, dismissNotification } = useApp();

  return (
    <Card
      title="Safety Advisories & Logs"
      subtitle="AI-driven guidelines and inventory updates"
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      {notifications.length === 0 ? (
        <div className="text-center py-10 space-y-3">
          <HeartHandshake className="w-10 h-10 text-emerald-400 mx-auto" />
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">All systems safe. No alerts active.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/40 dark:bg-slate-900/10 flex items-start justify-between gap-3 group hover:border-slate-200 dark:hover:border-slate-850 transition-colors"
            >
              <div className="flex gap-2.5">
                <div className="mt-0.5 shrink-0">
                  {notif.type === 'danger' ? (
                    <ShieldAlert className="w-4 h-4 text-rose-500 animate-bounce" />
                  ) : notif.type === 'warning' ? (
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                  ) : (
                    <Bell className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-normal">
                    {notif.message}
                  </p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                    {notif.timestamp}
                  </span>
                </div>
              </div>
              <button
                onClick={() => dismissNotification(notif.id)}
                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-350 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default RecentAlerts;
