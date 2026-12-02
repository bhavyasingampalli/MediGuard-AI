import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';
import {
  BellRing,
  CheckCircle2,
  Clock,
  XCircle,
  Camera,
  Volume2,
  VolumeX,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import Button from '../common/Button';
import { stopAlarmSound, startAlarmSound } from '../../services/alarmService';

const AlarmModal = () => {
  const {
    activeAlarms,
    confirmMedicineStatus,
    snoozeAlarm,
    dismissAlarm,
    alarmSettings,
    updateAlarmSettings,
  } = useApp();
  const navigate = useNavigate();
  const [elapsedSec, setElapsedSec] = useState(0);

  const currentAlarm = activeAlarms[0];

  useEffect(() => {
    if (!currentAlarm) {
      setElapsedSec(0);
      return undefined;
    }
    const updateElapsed = () => {
      setElapsedSec(Math.floor((Date.now() - currentAlarm.triggeredAt) / 1000));
    };
    updateElapsed();
    const t = setInterval(updateElapsed, 1000);
    return () => clearInterval(t);
  }, [currentAlarm]);

  if (!currentAlarm) return null;

  const escalationThresholdSec = (alarmSettings?.escalationDelayMinutes || 10) * 60;
  const remainingSec = Math.max(0, escalationThresholdSec - elapsedSec);
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;

  const handleConfirmTaken = () => {
    confirmMedicineStatus(currentAlarm.medicineId, 'TAKEN', {
      slotTime: currentAlarm.slotLabel,
    });
    dismissAlarm(currentAlarm.key);
  };

  const handleMarkMissed = () => {
    confirmMedicineStatus(currentAlarm.medicineId, 'MISSED', {
      slotTime: currentAlarm.slotLabel,
    });
    dismissAlarm(currentAlarm.key);
  };

  const handleVerifyPhoto = () => {
    stopAlarmSound();
    dismissAlarm(currentAlarm.key);
    navigate(`/app/scanner?tab=verify&medicine=${encodeURIComponent(currentAlarm.medicineName)}&id=${encodeURIComponent(currentAlarm.medicineId)}`);
  };

  const toggleSound = () => {
    const next = !alarmSettings?.soundEnabled;
    updateAlarmSettings({ soundEnabled: next });
    if (next) startAlarmSound();
    else stopAlarmSound();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500/40 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl animate-bounce">
              <BellRing className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold opacity-90 block">
                Smart Medicine Alarm {activeAlarms.length > 1 ? `(${activeAlarms.length} active)` : ''}
              </span>
              <h3 className="text-lg font-extrabold leading-tight">Time for Your Medication</h3>
            </div>
          </div>
          <button
            onClick={toggleSound}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
            title={alarmSettings?.soundEnabled !== false ? 'Mute alarm sound' : 'Unmute alarm sound'}
          >
            {alarmSettings?.soundEnabled !== false ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {currentAlarm.medicineName}
              </h4>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                {currentAlarm.dosage}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                {currentAlarm.triggerSource === 'geofence' ? (
                  <MapPin className="w-3.5 h-3.5 text-sky-500" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                )}
                {currentAlarm.slotLabel}
              </span>
              {currentAlarm.purpose && <span>• {currentAlarm.purpose}</span>}
            </div>

            {currentAlarm.instructions && (
              <p className="text-xs italic text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                "{currentAlarm.instructions}"
              </p>
            )}
          </div>

          {/* 10-Minute Emergency Escalation Countdown */}
          <div
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs border ${
              currentAlarm.escalated
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-300'
            }`}
          >
            <span className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {currentAlarm.escalated
                ? 'Emergency contact alerted (10m unconfirmed)'
                : 'Emergency contact escalation in:'}
            </span>
            {!currentAlarm.escalated && (
              <span className="font-mono font-bold">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              onClick={handleConfirmTaken}
              variant="primary"
              icon={CheckCircle2}
              className="w-full font-bold"
            >
              Confirm Taken
            </Button>
            <Button
              onClick={handleVerifyPhoto}
              variant="outline"
              icon={Camera}
              className="w-full font-bold"
            >
              Verify with Photo
            </Button>
          </div>

          {/* Snooze Options */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Snooze Reminder
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15].map((m) => (
                <button
                  key={m}
                  onClick={() => snoozeAlarm(currentAlarm.key, m)}
                  className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  +{m} min
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleMarkMissed}
              className="flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Mark as Missed
            </button>
            <button
              onClick={() => dismissAlarm(currentAlarm.key)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              Dismiss Window
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlarmModal;

