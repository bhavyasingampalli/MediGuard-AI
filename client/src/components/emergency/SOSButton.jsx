import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import Button from '../common/Button';
import { Flame, AlertOctagon, PhoneCall, MessageSquare } from 'lucide-react';
import { apiService } from '../../services/api';
import { getCurrentPosition } from '../../services/locationService';

const SOSButton = () => {
  const { sosTriggered, triggerSOS, resetSOS, user, token, currentLocation } = useApp();
  const [countdown, setCountdown] = useState(null);
  const [dispatchData, setDispatchData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSOSActivation = useCallback(async () => {
    setLoading(true);
    triggerSOS();
    try {
      let coords = currentLocation;
      if (!coords) {
        try {
          coords = await getCurrentPosition();
        } catch {
          coords = null;
        }
      }
      const dispatch = await apiService.sendSOSSignal(user, coords, token);
      setDispatchData(dispatch);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [triggerSOS, user, token, currentLocation]);

  useEffect(() => {
    let timer;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      setCountdown(null);
      handleSOSActivation();
    }
    return () => clearTimeout(timer);
  }, [countdown, handleSOSActivation]);

  const startSOSProtocol = () => {
    setCountdown(5);
  };

  const cancelSOSProtocol = () => {
    setCountdown(null);
    setLoading(false);
  };

  const handleReset = () => {
    resetSOS();
    setDispatchData(null);
    setLoading(false);
  };

  const contactPhone = user?.emergencyContactPhone || '';
  const smsBody = encodeURIComponent(
    `SOS EMERGENCY from ${user?.name || 'MediGuard User'}. Please check on me immediately.${
      dispatchData?.location ? ` GPS: ${dispatchData.location}` : ''
    }`
  );

  return (
    <Card
      title="SOS Emergency Protocol"
      subtitle="Broadcast distress alert with live GPS to emergency contacts"
      className="border-slate-200/40 dark:border-slate-800/40 text-center flex flex-col justify-between"
    >
      <div className="py-6 flex flex-col items-center justify-center space-y-6 flex-1">
        {countdown !== null ? (
          <div className="space-y-4">
            <div className="w-32 h-32 rounded-full border-4 border-rose-500 bg-rose-500/10 flex items-center justify-center text-4xl font-black text-rose-500 animate-pulse font-sans">
              {countdown}
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">Preparing SOS Signal...</h4>
              <p className="text-xs text-slate-400 mt-1">Press cancel below to stop false alarm</p>
            </div>
            <Button onClick={cancelSOSProtocol} variant="outline" size="sm" className="font-bold">
              Cancel Alert
            </Button>
          </div>
        ) : sosTriggered ? (
          <div className="space-y-4 w-full">
            <div className="w-24 h-24 rounded-full bg-rose-600 text-white flex items-center justify-center animate-glow-rose mx-auto">
              <AlertOctagon className="w-12 h-12" />
            </div>

            <div className="space-y-1">
              <h4 className="font-extrabold text-rose-600 text-base">EMERGENCY PROTOCOL ACTIVE</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Emergency log & location captured</p>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 animate-pulse">Capturing GPS & logging alert...</p>
            ) : dispatchData ? (
              <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 text-xs space-y-2 text-left leading-relaxed max-w-sm mx-auto font-medium text-rose-800 dark:text-rose-300">
                <div className="flex justify-between font-bold gap-2">
                  <span>Alert ID:</span>
                  <span className="font-mono truncate">{dispatchData.dispatchId}</span>
                </div>
                <div className="flex justify-between font-bold gap-2">
                  <span>GPS:</span>
                  <span className="font-mono">{dispatchData.location}</span>
                </div>
                <div className="pt-1 border-t border-rose-500/10">
                  <span className="font-bold block">Delivery Status:</span>
                  <span>{dispatchData.status}</span>
                </div>
              </div>
            ) : null}

            {contactPhone && (
              <div className="flex items-center justify-center gap-2">
                <a
                  href={`tel:${contactPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Call {user?.emergencyContactName || 'Contact'}
                </a>
                <a
                  href={`sms:${contactPhone}?body=${smsBody}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/10"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Send SMS
                </a>
              </div>
            )}

            <Button onClick={handleReset} variant="outline" className="w-full max-w-xs font-bold text-slate-650">
              Clear Distress State
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={startSOSProtocol}
              className="w-36 h-36 rounded-full bg-gradient-to-tr from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-650 text-white flex flex-col items-center justify-center shadow-lg hover:shadow-2xl shadow-rose-500/20 active:scale-95 transition-all select-none group cursor-pointer animate-glow-rose"
            >
              <Flame className="w-10 h-10 group-hover:scale-110 transition-transform" />
              <span className="font-black tracking-wider text-xs uppercase mt-2 font-sans">Trigger SOS</span>
            </button>

            <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs leading-normal">
              Click to start the 5-second countdown. Captures live browser GPS and prepares emergency contact alerts.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default SOSButton;
