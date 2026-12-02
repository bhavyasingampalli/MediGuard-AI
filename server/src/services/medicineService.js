import { randomUUID } from 'crypto';
import { Medicine } from '../models/Medicine.js';
import { getDBStatus } from '../config/db.js';
import { recordMedicationLog, getStreakAndProgress } from './reportService.js';
import { sendNotification } from './notificationService.js';

const memoryMedicines = [];

function getLocalDateKey(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeMedicine(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const id = String(obj._id || obj.id);
  const takenDates =
    obj.takenDates instanceof Map
      ? Object.fromEntries(obj.takenDates.entries())
      : obj.takenDates || {};
  return {
    ...obj,
    id,
    _id: id,
    takenDates,
  };
}

export async function listUserMedicines(userId = 'anonymous') {
  const dbStatus = getDBStatus();
  if (dbStatus.connected) {
    const items = await Medicine.find({ userId, isActive: true }).sort({ createdAt: 1 });
    return { items: items.map(normalizeMedicine), storage: 'mongodb' };
  }
  const items = memoryMedicines.filter((m) => m.userId === userId && m.isActive !== false);
  return { items: items.map(normalizeMedicine), storage: 'memory' };
}

export async function createUserMedicine(userId = 'anonymous', payload = {}) {
  const docData = {
    userId,
    name: String(payload.name || '').trim(),
    dosage: String(payload.dosage || '').trim(),
    frequency: String(payload.frequency || 'Daily').trim(),
    time: String(payload.time || '08:00 AM').trim(),
    duration: String(payload.duration || 'Ongoing').trim(),
    purpose: String(payload.purpose || '').trim(),
    instructions: String(payload.instructions || '').trim(),
    alarmEnabled: payload.alarmEnabled !== false,
    locationTrigger: payload.locationTrigger || {
      enabled: false,
      label: '',
      latitude: null,
      longitude: null,
      radiusMeters: 250,
      triggerOn: 'enter',
    },
    takenDates: payload.takenDates || {},
    isActive: true,
  };

  const dbStatus = getDBStatus();
  if (dbStatus.connected) {
    const created = await Medicine.create(docData);
    return { medicine: normalizeMedicine(created), storage: 'mongodb' };
  }

  const created = {
    _id: payload.id || `med-${randomUUID()}`,
    ...docData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memoryMedicines.push(created);
  return { medicine: normalizeMedicine(created), storage: 'memory' };
}

export async function updateUserMedicine(userId = 'anonymous', id, updates = {}) {
  const dbStatus = getDBStatus();
  if (dbStatus.connected) {
    const existing = await Medicine.findOne({ _id: id, userId });
    if (!existing) return null;
    Object.assign(existing, updates);
    await existing.save();
    return { medicine: normalizeMedicine(existing), storage: 'mongodb' };
  }

  const idx = memoryMedicines.findIndex((m) => String(m._id) === String(id) && m.userId === userId);
  if (idx === -1) return null;
  memoryMedicines[idx] = {
    ...memoryMedicines[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return { medicine: normalizeMedicine(memoryMedicines[idx]), storage: 'memory' };
}

export async function deleteUserMedicine(userId = 'anonymous', id) {
  const dbStatus = getDBStatus();
  if (dbStatus.connected) {
    const deleted = await Medicine.findOneAndDelete({ _id: id, userId });
    return Boolean(deleted);
  }
  const idx = memoryMedicines.findIndex((m) => String(m._id) === String(id) && m.userId === userId);
  if (idx === -1) return false;
  memoryMedicines.splice(idx, 1);
  return true;
}

export async function confirmMedicineDose({
  userId = 'anonymous',
  medicineId,
  medicineName,
  dosage = '',
  dateKey,
  slotTime = '',
  status = 'TAKEN',
  notes = '',
  verifiedByPhoto = false,
  scheduledTime,
}) {
  const normalizedStatus = String(status).toUpperCase();
  const validStatuses = ['TAKEN', 'MISSED', 'SKIPPED', 'PENDING'];
  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid dose status "${status}". Must be one of: ${validStatuses.join(', ')}`);
  }

  const targetDate = dateKey || getLocalDateKey();
  const entry =
    normalizedStatus === 'PENDING'
      ? null
      : {
          status: normalizedStatus,
          confirmedAt: new Date().toISOString(),
          slotTime,
          verifiedByPhoto: Boolean(verifiedByPhoto),
          notes,
        };

  let updatedMedicine = null;
  const dbStatus = getDBStatus();
  if (dbStatus.connected && medicineId) {
    try {
      const doc = await Medicine.findOne({ _id: medicineId, userId });
      if (doc) {
        if (normalizedStatus === 'PENDING') {
          doc.takenDates.delete(targetDate);
        } else {
          doc.takenDates.set(targetDate, entry);
        }
        await doc.save();
        updatedMedicine = normalizeMedicine(doc);
      }
    } catch (_err) {}
  } else if (medicineId) {
    const med = memoryMedicines.find((m) => String(m._id) === String(medicineId) && m.userId === userId);
    if (med) {
      const nextTaken = { ...(med.takenDates || {}) };
      if (normalizedStatus === 'PENDING') {
        delete nextTaken[targetDate];
      } else {
        nextTaken[targetDate] = entry;
      }
      med.takenDates = nextTaken;
      updatedMedicine = normalizeMedicine(med);
    }
  }

  const resolvedName = medicineName || updatedMedicine?.name || 'Medication';
  const resolvedDosage = dosage || updatedMedicine?.dosage || '';

  const log = await recordMedicationLog({
    userId,
    reminderId: medicineId || null,
    medicineName: resolvedName,
    dosage: resolvedDosage,
    dateKey: targetDate,
    slotTime,
    scheduledTime: scheduledTime ? new Date(scheduledTime) : new Date(`${targetDate}T08:00:00`),
    status: normalizedStatus,
    takenAt: normalizedStatus === 'TAKEN' ? new Date() : null,
    notes,
  });

  if (normalizedStatus === 'TAKEN' || normalizedStatus === 'MISSED') {
    await sendNotification({
      userId,
      title:
        normalizedStatus === 'TAKEN'
          ? `Dose Confirmed: ${resolvedName}`
          : `Missed Dose Recorded: ${resolvedName}`,
      message:
        normalizedStatus === 'TAKEN'
          ? `Confirmed ${resolvedName} ${resolvedDosage ? `(${resolvedDosage})` : ''} taken${verifiedByPhoto ? ' with AI photo verification' : ''}.`
          : `Marked ${resolvedName} ${resolvedDosage ? `(${resolvedDosage})` : ''} as missed for ${targetDate}.`,
      type: 'MEDICINE_REMINDER',
      channel: 'IN_APP',
      priority: normalizedStatus === 'MISSED' ? 'HIGH' : 'LOW',
      metadata: {
        medicineName: resolvedName,
        dosage: resolvedDosage,
        actionUrl: '/app/dashboard',
      },
    });
  }

  const streaks = await getStreakAndProgress({ userId, days: 30, todayKey: targetDate });

  return {
    medicine: updatedMedicine,
    log,
    entry,
    streaks,
  };
}
