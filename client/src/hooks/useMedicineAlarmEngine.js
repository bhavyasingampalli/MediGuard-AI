import { useState, useEffect, useRef, useCallback } from 'react';
import {
  startAlarmSound,
  stopAlarmSound,
  showMedicineNotification,
  parseTimeSlots,
} from '../services/alarmService';
import {
  watchPosition,
  clearLocationWatch,
  calculateDistanceMeters,
  getCurrentPosition,
} from '../services/locationService';
import { apiService } from '../services/api';

const ESCALATION_STORAGE_KEY = 'mg_emergency_escalations';

export function useMedicineAlarmEngine({
  medicines,
  user,
  token,
  alarmSettings,
  addNotification,
  onAutoMissed,
}) {
  const [activeAlarms, setActiveAlarms] = useState([]);
  const [snoozedMap, setSnoozedMap] = useState({}); // key -> timestamp ms
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [geofenceActive, setGeofenceActive] = useState(false);
  const [emergencyEscalations, setEmergencyEscalations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ESCALATION_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  // Track which schedule keys already fired today & which geofence zones are currently entered
  const firedTodayRef = useRef(new Set());
  const insideGeofenceRef = useRef({});
  const escalatedKeysRef = useRef(new Set());
  const watchIdRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(ESCALATION_STORAGE_KEY, JSON.stringify(emergencyEscalations.slice(0, 20)));
  }, [emergencyEscalations]);

  // Listen for Service Worker notification action clicks (Take / Snooze)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;

    const handleSwMessage = (event) => {
      const { type, reminderId } = event.data || {};
      if (!reminderId) return;
      if (type === 'SW_TAKE_MEDICINE') {
        const target = activeAlarms.find((a) => a.key === reminderId || a.medicineId === reminderId);
        if (target && onAutoMissed) {
          onAutoMissed(target.medicineId, 'TAKEN', target.slotLabel);
        }
        setActiveAlarms((prev) => prev.filter((a) => a.key !== reminderId && a.medicineId !== reminderId));
        stopAlarmSound();
      } else if (type === 'SW_SNOOZE_MEDICINE') {
        snoozeAlarm(reminderId, alarmSettings?.snoozeDefaultMinutes || 5);
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
  }, [activeAlarms, alarmSettings?.snoozeDefaultMinutes]);

  // Trigger an alarm (shared by scheduled timer, snooze wakeup, geofence, and manual test)
  const fireAlarm = useCallback(
    ({ medicine, slotLabel, triggerSource = 'schedule', keyOverride }) => {
      const todayStr = new Date().toISOString().split('T')[0];
      const key = keyOverride || `${medicine.id}__${todayStr}__${slotLabel}`;

      setActiveAlarms((prev) => {
        if (prev.some((a) => a.key === key)) return prev;
        return [
          ...prev,
          {
            key,
            medicineId: medicine.id,
            medicineName: medicine.name,
            dosage: medicine.dosage,
            purpose: medicine.purpose,
            instructions: medicine.instructions,
            slotLabel,
            triggerSource,
            triggeredAt: Date.now(),
            escalated: false,
          },
        ];
      });

      if (alarmSettings?.soundEnabled !== false) {
        startAlarmSound();
      }

      if (alarmSettings?.browserNotifications !== false) {
        showMedicineNotification({
          title: `Medicine Alarm: ${medicine.name} (${medicine.dosage})`,
          body:
            triggerSource === 'geofence'
              ? `Location trigger (${medicine.locationTrigger?.label || 'Saved place'}): Time to take ${medicine.name}.`
              : `Scheduled for ${slotLabel}. Tap to confirm Taken or Snooze.`,
          reminderId: key,
        });
      }

      addNotification(
        'warning',
        `Alarm triggered for ${medicine.name} (${medicine.dosage}) — ${triggerSource === 'geofence' ? `Location: ${medicine.locationTrigger?.label}` : slotLabel}`
      );
    },
    [alarmSettings?.soundEnabled, alarmSettings?.browserNotifications, addNotification]
  );

  // Stop sound when no active alarms remain
  useEffect(() => {
    if (activeAlarms.length === 0) {
      stopAlarmSound();
    }
  }, [activeAlarms.length]);

  const dismissAlarm = useCallback((alarmKey) => {
    setActiveAlarms((prev) => prev.filter((a) => a.key !== alarmKey));
    setSnoozedMap((prev) => {
      const next = { ...prev };
      delete next[alarmKey];
      return next;
    });
  }, []);

  const snoozeAlarm = useCallback(
    (alarmKey, minutes = 5) => {
      const target = activeAlarms.find((a) => a.key === alarmKey);
      const wakeAt = Date.now() + minutes * 60 * 1000;

      setSnoozedMap((prev) => ({
        ...prev,
        [alarmKey]: {
          wakeAt,
          medicineId: target?.medicineId,
          medicine: target
            ? {
                id: target.medicineId,
                name: target.medicineName,
                dosage: target.dosage,
                purpose: target.purpose,
                instructions: target.instructions,
              }
            : null,
          slotLabel: target?.slotLabel || 'Snoozed',
        },
      }));

      setActiveAlarms((prev) => prev.filter((a) => a.key !== alarmKey));
      stopAlarmSound();
      addNotification('info', `Snoozed ${target?.medicineName || 'medicine'} alarm for ${minutes} minutes.`);
    },
    [activeAlarms, addNotification]
  );

  const triggerTestAlarm = useCallback(
    (medicine) => {
      if (!medicine) return;
      fireAlarm({
        medicine,
        slotLabel: 'Test Alarm',
        triggerSource: 'manual',
        keyOverride: `test__${medicine.id}__${Date.now()}`,
      });
    },
    [fireAlarm]
  );

  // Escalate unconfirmed alarm to Emergency Contact after 10 minutes
  const escalateToEmergencyContact = useCallback(
    async (alarm, customMinutes) => {
      const delayMinutes = customMinutes ?? alarmSettings?.escalationDelayMinutes ?? 10;
      const contactName = user?.emergencyContactName || 'Emergency Contact';
      const contactPhone = user?.emergencyContactPhone || '';
      const contactEmail = user?.emergencyContactEmail || '';
      const patientName = user?.name || 'MediGuard Patient';
      const locationStr = currentLocation
        ? `${currentLocation.latitude.toFixed(5)}, ${currentLocation.longitude.toFixed(5)}`
        : 'Location not shared';

      const alertMessage = `URGENT: ${patientName} has not confirmed their ${alarm.medicineName} (${alarm.dosage}) dose scheduled at ${alarm.slotLabel} after ${delayMinutes} minutes.`;

      let backendDispatches = null;
      try {
        const res = await apiService.triggerFamilyAlert(
          {
            userId: user?.id || user?._id || 'anonymous',
            familyMemberName: contactName,
            patientName,
            medicineName: `${alarm.medicineName} (${alarm.dosage})`,
            alertMessage,
            recipientEmail: contactEmail,
          },
          token
        );
        backendDispatches = res?.dispatches || null;

        await apiService.triggerEmergencyAlert(
          {
            userId: user?.id || user?._id || 'anonymous',
            patientName,
            emergencyType: `Unconfirmed medicine (${alarm.medicineName}) for ${delayMinutes} mins`,
            location: locationStr,
            recipientEmail: contactEmail,
          },
          token
        );
      } catch (_err) {
        // Still record escalation locally even if server is offline
      }

      const escalationRecord = {
        id: `esc-${Date.now()}`,
        alarmKey: alarm.key,
        medicineName: alarm.medicineName,
        dosage: alarm.dosage,
        slotLabel: alarm.slotLabel,
        contactName,
        contactPhone,
        contactEmail,
        location: locationStr,
        triggeredAt: new Date().toISOString(),
        delayMinutes,
        sentExternally: Boolean(backendDispatches?.push?.sentExternally),
        deliveryNote: backendDispatches?.push?.sentExternally
          ? 'Sent to configured alert webhook.'
          : 'Logged in-app & backend. External SMS/Email requires Twilio/SMTP credentials; use quick Call/SMS buttons below.',
      };

      setEmergencyEscalations((prev) => [escalationRecord, ...prev]);
      addNotification(
        'danger',
        `10-MIN ESCALATION: ${alarm.medicineName} unconfirmed. Emergency alert prepared for ${contactName}${contactPhone ? ` (${contactPhone})` : ''}.`
      );

      onAutoMissed?.(alarm.medicineId, 'MISSED', alarm.slotLabel, 'Auto-escalated after unconfirmed timeout');
    },
    [alarmSettings?.escalationDelayMinutes, user, currentLocation, token, addNotification, onAutoMissed]
  );

  // Main 10-second scheduler: checks scheduled times, snooze wakeups, and 10-min unconfirmed escalation
  useEffect(() => {
    const checkTick = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      // 1. Check scheduled medicine times
      for (const med of medicines) {
        if (med.alarmEnabled === false) continue;
        const statusEntry = med.takenDates?.[todayStr];
        const isConfirmedToday =
          statusEntry === true ||
          (typeof statusEntry === 'object' && ['TAKEN', 'MISSED', 'SKIPPED'].includes(statusEntry?.status));
        if (isConfirmedToday) continue;

        const slots = parseTimeSlots(med.time);
        for (const slot of slots) {
          const schedKey = `${med.id}__${todayStr}__${slot.label}`;
          if (firedTodayRef.current.has(schedKey)) continue;

          // Fire if current minute matches scheduled minute (or within 1 minute window)
          if (nowMinutes >= slot.totalMinutes && nowMinutes <= slot.totalMinutes + 1) {
            firedTodayRef.current.add(schedKey);
            fireAlarm({ medicine: med, slotLabel: slot.label, triggerSource: 'schedule', keyOverride: schedKey });
          }
        }
      }

      // 2. Check snoozed wakeups
      const nowMs = Date.now();
      for (const [key, item] of Object.entries(snoozedMap)) {
        if (nowMs >= item.wakeAt && item.medicine) {
          setSnoozedMap((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
          fireAlarm({
            medicine: item.medicine,
            slotLabel: `${item.slotLabel} (Snooze)`,
            triggerSource: 'schedule',
            keyOverride: key,
          });
        }
      }

      // 3. Check 10-minute unconfirmed escalation on active alarms
      const thresholdMs = (alarmSettings?.escalationDelayMinutes ?? 10) * 60 * 1000;
      for (const alarm of activeAlarms) {
        if (alarm.escalated || escalatedKeysRef.current.has(alarm.key)) continue;
        if (nowMs - alarm.triggeredAt >= thresholdMs) {
          escalatedKeysRef.current.add(alarm.key);
          setActiveAlarms((prev) =>
            prev.map((a) => (a.key === alarm.key ? { ...a, escalated: true } : a))
          );
          escalateToEmergencyContact(alarm);
        }
      }
    };

    checkTick();
    const interval = setInterval(checkTick, 10000);
    return () => clearInterval(interval);
  }, [medicines, snoozedMap, activeAlarms, alarmSettings?.escalationDelayMinutes, fireAlarm, escalateToEmergencyContact]);

  // Evaluate geofence triggers whenever location updates
  const evaluateLocationTriggers = useCallback(
    (coords) => {
      if (!coords) return;
      const todayStr = new Date().toISOString().split('T')[0];

      for (const med of medicines) {
        const trigger = med.locationTrigger;
        if (!trigger?.enabled || trigger.latitude == null || trigger.longitude == null) continue;

        const statusEntry = med.takenDates?.[todayStr];
        const isConfirmedToday =
          statusEntry === true ||
          (typeof statusEntry === 'object' && statusEntry?.status === 'TAKEN');
        if (isConfirmedToday) continue;

        const distance = calculateDistanceMeters(
          coords.latitude,
          coords.longitude,
          Number(trigger.latitude),
          Number(trigger.longitude)
        );
        const radius = Number(trigger.radiusMeters) || 250;
        const isInside = distance <= radius;
        const wasInside = insideGeofenceRef.current[med.id];

        insideGeofenceRef.current[med.id] = isInside;

        const shouldFireOnEnter = trigger.triggerOn !== 'exit' && isInside && wasInside !== true;
        const shouldFireOnExit = trigger.triggerOn === 'exit' && !isInside && wasInside === true;

        const geoKey = `geo__${med.id}__${todayStr}`;
        if ((shouldFireOnEnter || shouldFireOnExit) && !firedTodayRef.current.has(geoKey)) {
          firedTodayRef.current.add(geoKey);
          fireAlarm({
            medicine: med,
            slotLabel: `Location: ${trigger.label || 'Saved Zone'}`,
            triggerSource: 'geofence',
            keyOverride: geoKey,
          });
        }
      }
    },
    [medicines, fireAlarm]
  );

  const refreshLocation = useCallback(async () => {
    try {
      setLocationError(null);
      const pos = await getCurrentPosition();
      setCurrentLocation(pos);
      evaluateLocationTriggers(pos);
      return pos;
    } catch (err) {
      setLocationError(err.message);
      throw err;
    }
  }, [evaluateLocationTriggers]);

  const toggleGeofenceMonitoring = useCallback(
    (enable) => {
      if (enable) {
        if (watchIdRef.current !== null) return;
        setLocationError(null);
        const id = watchPosition(
          (coords) => {
            setCurrentLocation(coords);
            evaluateLocationTriggers(coords);
          },
          (err) => {
            setLocationError(err.message || 'Location permission error');
            setGeofenceActive(false);
          }
        );
        if (id !== null) {
          watchIdRef.current = id;
          setGeofenceActive(true);
        }
      } else {
        clearLocationWatch(watchIdRef.current);
        watchIdRef.current = null;
        setGeofenceActive(false);
      }
    },
    [evaluateLocationTriggers]
  );

  // Auto-enable geofence watcher if any medicine has an active locationTrigger
  useEffect(() => {
    const hasGeoMed = medicines.some((m) => m.locationTrigger?.enabled);
    if (hasGeoMed && !geofenceActive) {
      toggleGeofenceMonitoring(true);
    }
  }, [medicines, geofenceActive, toggleGeofenceMonitoring]);

  useEffect(() => {
    return () => {
      clearLocationWatch(watchIdRef.current);
      stopAlarmSound();
    };
  }, []);

  const dismissEscalation = useCallback((id) => {
    setEmergencyEscalations((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const triggerManualEscalationTest = useCallback(
    (alarmOrMed) => {
      const alarmObj = alarmOrMed?.medicineName
        ? alarmOrMed
        : {
            key: `test-esc-${Date.now()}`,
            medicineId: alarmOrMed?.id || 'test-med',
            medicineName: alarmOrMed?.name || 'Medication',
            dosage: alarmOrMed?.dosage || '1 dose',
            slotLabel: alarmOrMed?.time || 'Scheduled Dose',
          };
      return escalateToEmergencyContact(alarmObj, 10);
    },
    [escalateToEmergencyContact]
  );

  return {
    activeAlarms,
    snoozedMap,
    dismissAlarm,
    snoozeAlarm,
    triggerTestAlarm,
    currentLocation,
    locationError,
    geofenceActive,
    refreshLocation,
    toggleGeofenceMonitoring,
    emergencyEscalations,
    dismissEscalation,
    triggerManualEscalationTest,
  };
}

