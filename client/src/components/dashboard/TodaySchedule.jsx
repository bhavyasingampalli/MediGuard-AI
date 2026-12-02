import React from 'react';
import { useApp } from '../../hooks/useApp';
import {
  Pill,
  CheckCircle,
  Circle,
  Clock,
  Info,
  XCircle,
  BellRing,
  Camera,
  MapPin,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import { Link, useNavigate } from 'react-router-dom';

const TodaySchedule = () => {
  const { medicines, confirmMedicineStatus, triggerTestAlarm } = useApp();
  const navigate = useNavigate();

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const getDoseStatus = (med) => {
    const entry = med.takenDates?.[todayStr];
    if (entry === true) return 'TAKEN';
    if (entry && typeof entry === 'object') return entry.status || 'PENDING';
    return 'PENDING';
  };

  return (
    <Card
      title="Today's Pill Checklist"
      subtitle="Confirm Taken, mark Missed, verify with AI photo, or test alarm"
      headerAction={
        <Link to="/app/medicine">
          <Button variant="outline" size="sm">
            Manage List
          </Button>
        </Link>
      }
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      {medicines.length === 0 ? (
        <div className="text-center py-10 space-y-3">
          <Pill className="w-10 h-10 text-slate-350 dark:text-slate-700 mx-auto" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">No scheduled medications for today.</p>
          <Link to="/app/medicine" className="inline-block text-xs font-semibold text-emerald-500 hover:underline">
            Click here to add your first medicine
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[26rem] overflow-y-auto pr-1">
          {medicines.map((med) => {
            const status = getDoseStatus(med);
            const isTaken = status === 'TAKEN';
            const isMissed = status === 'MISSED';
            const entry = typeof med.takenDates?.[todayStr] === 'object' ? med.takenDates[todayStr] : null;

            return (
              <div
                key={med.id}
                className={`py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 rounded-xl transition-all ${
                  isTaken ? 'bg-teal-50/70 dark:bg-teal-950/20' : isMissed ? 'bg-rose-50/70 dark:bg-rose-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => confirmMedicineStatus(med.id, isTaken ? 'PENDING' : 'TAKEN', { dateStr: todayStr, slotTime: med.time })}
                    className="mt-0.5 text-[#0F766E] dark:text-teal-400 focus:outline-none hover:scale-105 transition-transform"
                    title={isTaken ? 'Reset to Pending' : 'Confirm Taken'}
                  >
                    {isTaken ? (
                      <CheckCircle className="w-5 h-5 text-[#0F766E]" />
                    ) : isMissed ? (
                      <XCircle className="w-5 h-5 text-rose-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-[#0F766E]" />
                    )}
                  </button>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`font-bold text-[#0F172A] dark:text-slate-100 ${isTaken ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        {med.name}
                      </h4>
                      <span className="bg-slate-100 dark:bg-slate-800/70 px-2 py-0.5 rounded text-[10px] font-bold">
                        {med.dosage}
                      </span>
                      {entry?.verifiedByPhoto && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                          Photo Verified
                        </span>
                      )}
                      {med.locationTrigger?.enabled && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[10px] font-semibold">
                          <MapPin className="w-3 h-3" />
                          {med.locationTrigger.label || 'GPS'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 dark:text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-[10px]">
                        <Clock className="w-3.5 h-3.5" />
                        {med.time}
                      </span>
                      {med.purpose && <span>• {med.purpose}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
                  <button
                    onClick={() => confirmMedicineStatus(med.id, 'TAKEN', { dateStr: todayStr, slotTime: med.time })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      isTaken
                        ? 'bg-emerald-500 text-white'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                    }`}
                  >
                    Taken
                  </button>
                  <button
                    onClick={() => confirmMedicineStatus(med.id, 'MISSED', { dateStr: todayStr, slotTime: med.time })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      isMissed
                        ? 'bg-rose-500 text-white'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                    }`}
                  >
                    Missed
                  </button>
                  <button
                    onClick={() => navigate(`/app/scanner?tab=verify&medicine=${encodeURIComponent(med.name)}&id=${encodeURIComponent(med.id)}`)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                    title="Verify Pill with Photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => triggerTestAlarm(med)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-500"
                    title="Ring Test Alarm"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {medicines.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-150/40 dark:border-slate-800/40 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-slate-900/10 p-2.5 rounded-xl">
          <Info className="w-4 h-4 text-emerald-500" />
          <span>Unconfirmed ringing alarms escalate to your Emergency Contact after 10 minutes.</span>
        </div>
      )}
    </Card>
  );
};

export default TodaySchedule;
