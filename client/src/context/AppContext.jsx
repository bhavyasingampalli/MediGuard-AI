import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiService } from '../services/api';
import { offlineDb } from '../services/offlineDb';
import { useMedicineAlarmEngine } from '../hooks/useMedicineAlarmEngine';

export const AppContext = createContext();

const STORAGE_KEYS = {
  medicines: 'mg_medicines',
  doseLogs: 'mg_dose_logs',
  vitals: 'mg_vitals',
  scans: 'mg_scanned_prescriptions',
  alarmSettings: 'mg_alarm_settings',
  userCache: 'mg_user_profile',
};

function getLocalDateKey(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function computeLocalStreakStats(medicines = [], doseLogs = [], days = 30) {
  const now = new Date();
  const dailyMap = new Map();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = getLocalDateKey(d);
    dailyMap.set(key, { date: key, total: 0, taken: 0, missed: 0, skipped: 0 });
  }

  // Merge logs from doseLogs and medicine.takenDates
  const seenKeys = new Set();
  for (const log of doseLogs) {
    const key = log.date || (log.confirmedAt ? getLocalDateKey(new Date(log.confirmedAt)) : null);
    if (!key || !dailyMap.has(key)) continue;
    const dedupKey = `${log.medicineId || log.medicineName}__${key}__${log.slotTime || ''}`;
    seenKeys.add(dedupKey);
    const bucket = dailyMap.get(key);
    bucket.total += 1;
    if (log.status === 'TAKEN') bucket.taken += 1;
    else if (log.status === 'MISSED') bucket.missed += 1;
    else if (log.status === 'SKIPPED') bucket.skipped += 1;
  }

  for (const med of medicines) {
    const takenDates = med.takenDates || {};
    for (const [dateKey, val] of Object.entries(takenDates)) {
      if (!dailyMap.has(dateKey)) continue;
      const slot = typeof val === 'object' ? val.slotTime || '' : '';
      const dedupKey = `${med.id}__${dateKey}__${slot}`;
      if (seenKeys.has(dedupKey)) continue;
      const status = val === true ? 'TAKEN' : val?.status || 'TAKEN';
      const bucket = dailyMap.get(dateKey);
      bucket.total += 1;
      if (status === 'TAKEN') bucket.taken += 1;
      else if (status === 'MISSED') bucket.missed += 1;
      else if (status === 'SKIPPED') bucket.skipped += 1;
    }
  }

  const dailyList = Array.from(dailyMap.values()).map((d) => ({
    ...d,
    label: new Date(`${d.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
    adherence: d.total > 0 ? Math.round((d.taken / d.total) * 100) : 0,
  }));

  let longestStreak = 0;
  let running = 0;
  for (const d of dailyList) {
    if (d.total > 0 && d.taken > 0 && d.missed === 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = dailyList.length - 1; i >= 0; i--) {
    const d = dailyList[i];
    if (i === dailyList.length - 1 && d.total === 0) continue;
    if (d.total > 0 && d.taken > 0 && d.missed === 0) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  const totalDoses = dailyList.reduce((acc, d) => acc + d.total, 0);
  const takenDoses = dailyList.reduce((acc, d) => acc + d.taken, 0);
  const missedDoses = dailyList.reduce((acc, d) => acc + d.missed, 0);

  return {
    currentStreak,
    longestStreak,
    totalDoses,
    takenDoses,
    missedDoses,
    overallAdherence: totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0,
    last7Days: dailyList.slice(-7),
  };
}

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('mg_token') || null);
  const [user, setUser] = useState(null);
  const userId = user?.id || user?._id || null;
  const [authStatus, setAuthStatus] = useState(localStorage.getItem('mg_token') ? 'loading' : 'unauthenticated');

  const [medicines, setMedicines] = useState([]);
  const [doseLogs, setDoseLogs] = useState([]);
  const [vitals, setVitals] = useState({ bloodPressure: [], bloodGlucose: [], heartRate: [] });
  const [scannedPrescriptions, setScannedPrescriptions] = useState([]);
  const [medicineError, setMedicineError] = useState(null);
  const [alarmSettings, setAlarmSettings] = useState(() =>
    readStorage(STORAGE_KEYS.alarmSettings, {
      soundEnabled: true,
      browserNotifications: true,
      snoozeDefaultMinutes: 5,
      escalationDelayMinutes: 10,
    })
  );
  const [backendStreaks, setBackendStreaks] = useState(null);
  const [sosTriggered, setSosTriggered] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      type: 'info',
      message: 'MediGuard Smart Alarm & Health Companion ready. Enable sound/notifications for live dose alerts.',
      timestamp: 'Just now',
    },
  ]);

  // Persist domain state locally & to IndexedDB
  useEffect(() => {
    const ownerId = user?.id || user?._id;
    if (!ownerId) return;
    localStorage.setItem(`${STORAGE_KEYS.medicines}:${ownerId}`, JSON.stringify(medicines));
    offlineDb.setMedicines(medicines, ownerId).catch(() => { });
  }, [medicines, user]);

  useEffect(() => {
    const ownerId = user?.id || user?._id;
    if (ownerId) localStorage.setItem(`${STORAGE_KEYS.doseLogs}:${ownerId}`, JSON.stringify(doseLogs.slice(0, 500)));
  }, [doseLogs, user]);

  useEffect(() => {
    const ownerId = user?.id || user?._id;
    if (ownerId) localStorage.setItem(`${STORAGE_KEYS.vitals}:${ownerId}`, JSON.stringify(vitals));
  }, [vitals, user]);

  useEffect(() => {
    const ownerId = user?.id || user?._id;
    if (ownerId) localStorage.setItem(`${STORAGE_KEYS.scans}:${ownerId}`, JSON.stringify(scannedPrescriptions.slice(0, 50)));
  }, [scannedPrescriptions, user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.alarmSettings, JSON.stringify(alarmSettings));
  }, [alarmSettings]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`${STORAGE_KEYS.userCache}:${user.id || user._id}`, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.userCache);
    }
  }, [user]);

  // Validate the persisted session before rendering protected routes.
  useEffect(() => {
    if (!token) {
      setUser(null);
      setAuthStatus('unauthenticated');
      return;
    }

    let active = true;
    setAuthStatus('loading');
    apiService.getProfile(token)
      .then(async (profileResponse) => {
        if (!active) return;
        const profile = profileResponse?.data;
        if (!profile) throw new Error('Profile response is missing user data');
        const oldOwnerId = user?.id || user?._id;
        const newOwnerId = profile.id || profile._id;
        if (oldOwnerId && oldOwnerId !== newOwnerId) {
          setMedicines([]);
          setDoseLogs([]);
          setVitals({ bloodPressure: [], bloodGlucose: [], heartRate: [] });
          setScannedPrescriptions([]);
        }
        setUser(profile);
        setAuthStatus('authenticated');
        localStorage.setItem(STORAGE_KEYS.userCache, JSON.stringify(profile));
        const uid = profile.id || profile._id || 'anonymous';
        const medRes = await apiService.fetchMedicines(token, uid);
        if (active && Array.isArray(medRes?.data)) {
          setMedicines(medRes.data);
          setMedicineError(null);
        }
        const remindersRes = await apiService.getReminderHistory(token).catch(() => null);
        if (active && Array.isArray(remindersRes?.data)) setDoseLogs(remindersRes.data);
        const streakRes = await apiService
          .getStreaksReport(uid, 30, getLocalDateKey(), token)
          .catch(() => null);
        if (active && streakRes?.success && streakRes.data) {
          setBackendStreaks(streakRes.data);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          localStorage.removeItem('mg_token');
          setToken(null);
          setUser(null);
          setAuthStatus('unauthenticated');
          return;
        }
        const cachedUser = readStorage(STORAGE_KEYS.userCache, null);
        if (cachedUser) {
          setUser(cachedUser);
          setAuthStatus('authenticated');
        } else {
          setUser(null);
          setAuthStatus('error');
        }
      });

    return () => { active = false; };
  }, [token]);

  const login = async (email, password) => {
    const body = await apiService.login(email.trim(), password);
    if (!body?.token) throw new Error('The server did not return an access token');
    const profileResponse = await apiService.getProfile(body.token);
    if (!profileResponse?.data) throw new Error('Could not load your profile');
    localStorage.setItem('mg_token', body.token);
    setToken(body.token);
    setUser(profileResponse.data);
    setAuthStatus('authenticated');
    return body;
  };

  const register = async (payload) => {
    return apiService.register(payload);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthStatus('unauthenticated');
    setMedicines([]);
    setDoseLogs([]);
    setVitals({ bloodPressure: [], bloodGlucose: [], heartRate: [] });
    setScannedPrescriptions([]);
    setNotifications([]);
    localStorage.removeItem('mg_token');
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  };

  const addNotification = useCallback((type, message) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addMedicine = async (med) => {
    setMedicineError(null);
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      ...med,
      startDate: med.startDate || today,
      endDate: med.endDate || null,
      medicineType: med.medicineType || 'Tablet',
      reminderEnabled: med.reminderEnabled ?? med.alarmEnabled ?? true,
      alarmEnabled: med.alarmEnabled ?? med.reminderEnabled ?? true,
      locationTrigger: med.locationTrigger || { enabled: false },
    };
    try {
      const response = await apiService.createMedicine(payload, token);
      if (!response?.data?.id) throw new Error('The server did not return the saved medicine');
      setMedicines((prev) => [...prev, { ...response.data, takenDates: {} }]);
      addNotification('success', `Added medication: ${response.data.name}`);
      return response.data;
    } catch (error) {
      setMedicineError(error.message);
      addNotification('danger', `Medicine was not saved: ${error.message}`);
      throw error;
    }
  };

  const updateMedicine = async (id, updates) => {
    try {
      const response = await apiService.updateMedicine(id, updates, token);
      setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...response.data } : m)));
      return response.data;
    } catch (error) {
      setMedicineError(error.message);
      throw error;
    }
  };

  const deleteMedicine = async (id) => {
    const medToDelete = medicines.find((m) => m.id === id);
    try {
      await apiService.deleteMedicine(id, token);
      setMedicines((prev) => prev.filter((m) => m.id !== id));
      if (medToDelete) addNotification('info', `Removed medication: ${medToDelete.name}`);
    } catch (error) {
      setMedicineError(error.message);
      addNotification('danger', `Medicine was not deleted: ${error.message}`);
      throw error;
    }
  };

  const confirmMedicineStatus = useCallback(
    async (id, status = 'TAKEN', { dateStr, slotTime = '', verifiedByPhoto = false, notes = '' } = {}) => {
      const targetDate = dateStr || getLocalDateKey();
      const targetMed = medicines.find((m) => m.id === id);
      const normalizedStatus = String(status).toUpperCase();
      const confirmedAt = new Date().toISOString();

      setMedicines((prev) =>
        prev.map((med) => {
          if (med.id !== id) return med;
          const nextTaken = { ...(med.takenDates || {}) };
          if (normalizedStatus === 'PENDING') {
            delete nextTaken[targetDate];
          } else {
            nextTaken[targetDate] = {
              status: normalizedStatus,
              confirmedAt,
              slotTime,
              verifiedByPhoto,
              notes,
            };
          }
          return { ...med, takenDates: nextTaken };
        })
      );

      if (normalizedStatus === 'PENDING') {
        setDoseLogs((prev) =>
          prev.filter(
            (l) => !(l.medicineId === id && l.date === targetDate && (l.slotTime || '') === slotTime)
          )
        );
      } else {
        const logEntry = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          medicineId: id,
          medicineName: targetMed?.name || 'Medication',
          dosage: targetMed?.dosage || '',
          date: targetDate,
          slotTime,
          status: normalizedStatus,
          confirmedAt,
          verifiedByPhoto,
          notes,
        };

        setDoseLogs((prev) => {
          const filtered = prev.filter(
            (l) => !(l.medicineId === id && l.date === targetDate && (l.slotTime || '') === slotTime)
          );
          return [logEntry, ...filtered];
        });
      }

      try {
        const res = await apiService.confirmDose(
          id,
          {
            medicineName: targetMed?.name || 'Medication',
            dosage: targetMed?.dosage || '',
            dateKey: targetDate,
            slotTime: slotTime || targetMed?.time || '08:00 AM',
            status: normalizedStatus,
            verifiedByPhoto,
            notes,
          },
          token,
          userId
        );
        if (res?.data?.streaks) {
          setBackendStreaks(res.data.streaks);
        } else {
          const streakRes = await apiService.getStreaksReport(userId, 30, targetDate, token).catch(() => null);
          if (streakRes?.success && streakRes.data) setBackendStreaks(streakRes.data);
        }
      } catch (error) {
        if (!navigator.onLine && normalizedStatus !== 'PENDING') {
          await offlineDb
            .addOfflineLog({
              medicineId: id,
              medicineName: targetMed?.name || 'Medication',
              dosage: targetMed?.dosage || '',
              time: slotTime || targetMed?.time || '08:00 AM',
              date: targetDate,
              status: normalizedStatus,
              completedAt: confirmedAt,
              notes,
            })
            .catch(() => { });
          return;
        }
        addNotification('danger', `Dose status was not synchronized: ${error.message}`);
      }
    },
    [medicines, token, userId, addNotification]
  );

  // Preserve legacy toggleMedicineTaken for backward compatibility
  const toggleMedicineTaken = (id, dateStr) => {
    const med = medicines.find((m) => m.id === id);
    const existing = med?.takenDates?.[dateStr];
    const isCurrentlyTaken =
      existing === true || (typeof existing === 'object' && existing?.status === 'TAKEN');
    confirmMedicineStatus(id, isCurrentlyTaken ? 'PENDING' : 'TAKEN', { dateStr });
  };

  const handleEngineAutoStatus = useCallback(
    (medId, status, slotLabel, notes = '') => {
      confirmMedicineStatus(medId, status, { slotTime: slotLabel, notes });
    },
    [confirmMedicineStatus]
  );

  const alarmEngine = useMedicineAlarmEngine({
    medicines,
    user,
    token,
    alarmSettings,
    addNotification,
    onAutoMissed: handleEngineAutoStatus,
  });

  const refreshStreaks = useCallback(async () => {
    try {
      const res = await apiService.getStreaksReport(userId, 30, getLocalDateKey(), token);
      if (res?.success && res.data) {
        setBackendStreaks(res.data);
      }
    } catch (_err) {
      // Use local streak calculation
    }
  }, [userId, token]);

  const localStreakData = useMemo(
    () => computeLocalStreakStats(medicines, doseLogs, 30),
    [medicines, doseLogs]
  );

  const streakData = useMemo(() => {
    if (backendStreaks) return backendStreaks;
    return localStreakData;
  }, [localStreakData, backendStreaks]);

  const logVital = (type, dataPoint) => {
    setVitals((prev) => {
      const updatedList = [...(prev[type] || []), dataPoint];
      if (updatedList.length > 20) updatedList.shift();
      return {
        ...prev,
        [type]: updatedList,
      };
    });
    addNotification(
      'success',
      `Logged new data point for ${type === 'bloodPressure' ? 'Blood Pressure' : type === 'bloodGlucose' ? 'Blood Glucose' : 'Heart Rate'
      }`
    );
  };

  const saveScannedPrescription = (scanRecord) => {
    setScannedPrescriptions((prev) => [
      {
        id: `scan-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...scanRecord,
      },
      ...prev,
    ]);
    addNotification('success', `AI successfully processed scanned prescription: ${scanRecord.fileName}`);
  };

  const updateProfile = async (updatedUser) => {
    const merged = { ...(user || {}), ...updatedUser };
    setUser(merged);
    try {
      const res = await apiService.saveProfile(merged, token);
      if (res?.success && res.data) {
        setUser(res.data);
      }
    } catch (_err) { }
    addNotification('success', 'Profile and Emergency Contact updated successfully');
  };

  const updateAlarmSettings = (patch) => {
    setAlarmSettings((prev) => ({ ...prev, ...patch }));
  };

  const triggerSOS = () => {
    setSosTriggered(true);
    addNotification(
      'danger',
      'CRITICAL ALERT: SOS response protocol has been initiated! Emergency contact & location alert logged.'
    );
  };

  const resetSOS = () => {
    setSosTriggered(false);
    addNotification('info', 'SOS alert has been cancelled.');
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        authStatus,
        medicines,
        medicineError,
        doseLogs,
        vitals,
        scannedPrescriptions,
        sosTriggered,
        notifications,
        alarmSettings,
        streakData,
        ...alarmEngine,
        login,
        register,
        logout,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        toggleMedicineTaken,
        confirmMedicineStatus,
        logVital,
        saveScannedPrescription,
        updateProfile,
        updateAlarmSettings,
        refreshStreaks,
        triggerSOS,
        resetSOS,
        addNotification,
        dismissNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
