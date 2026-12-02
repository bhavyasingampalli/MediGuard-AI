import { MedicationLog } from '../models/MedicationLog.js';
import { getDBStatus } from '../config/db.js';

// In-memory fallback logs when MongoDB is offline
let memoryLogs = [];

function formatLocalDateKey(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Record or update a medication confirmation log (TAKEN, MISSED, SKIPPED, PENDING).
 * Upserts by (userId, dateKey, reminderId/medicineName, slotTime) so re-confirming
 * or switching status does not create stale duplicate logs.
 */
export async function recordMedicationLog({
  userId = 'anonymous',
  reminderId = null,
  medicineName,
  dosage = '',
  dateKey = '',
  slotTime = '',
  scheduledTime = new Date(),
  status = 'TAKEN',
  takenAt = null,
  notes = '',
}) {
  const dbStatus = getDBStatus();
  const resolvedScheduled = scheduledTime instanceof Date ? scheduledTime : new Date(scheduledTime);
  const resolvedDateKey = dateKey || formatLocalDateKey(resolvedScheduled);
  const resolvedSlot = String(slotTime || '').trim();
  const normalizedStatus = String(status).toUpperCase();

  const matchFilter = {
    userId,
    dateKey: resolvedDateKey,
    slotTime: resolvedSlot,
    ...(reminderId ? { reminderId: String(reminderId) } : { medicineName }),
  };

  if (normalizedStatus === 'PENDING') {
    if (dbStatus.connected) {
      await MedicationLog.deleteMany(matchFilter);
      return { log: null, deleted: true, storage: 'mongodb' };
    }
    memoryLogs = memoryLogs.filter(
      (l) =>
        !(
          l.userId === userId &&
          (l.dateKey || formatLocalDateKey(new Date(l.scheduledTime))) === resolvedDateKey &&
          (l.slotTime || '') === resolvedSlot &&
          (reminderId ? String(l.reminderId) === String(reminderId) : l.medicineName === medicineName)
        )
    );
    return { log: null, deleted: true, storage: 'memory' };
  }

  const payload = {
    userId,
    reminderId: reminderId ? String(reminderId) : null,
    medicineName,
    dosage,
    dateKey: resolvedDateKey,
    slotTime: resolvedSlot,
    scheduledTime: resolvedScheduled,
    status: normalizedStatus,
    takenAt: normalizedStatus === 'TAKEN' ? (takenAt ? new Date(takenAt) : new Date()) : null,
    notes,
  };

  if (dbStatus.connected) {
    const upserted = await MedicationLog.findOneAndUpdate(
      matchFilter,
      { $set: payload },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return { log: upserted.toObject(), storage: 'mongodb' };
  }

  const existingIdx = memoryLogs.findIndex(
    (l) =>
      l.userId === userId &&
      (l.dateKey || formatLocalDateKey(new Date(l.scheduledTime))) === resolvedDateKey &&
      (l.slotTime || '') === resolvedSlot &&
      (reminderId ? String(l.reminderId) === String(reminderId) : l.medicineName === medicineName)
  );

  if (existingIdx !== -1) {
    memoryLogs[existingIdx] = { ...memoryLogs[existingIdx], ...payload };
    return { log: memoryLogs[existingIdx], storage: 'memory' };
  }

  const memLog = {
    _id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  memoryLogs.push(memLog);
  return { log: memLog, storage: 'memory' };
}

/**
 * List recent medication logs for a user.
 */
export async function getUserMedicationLogs({ userId = 'anonymous', limit = 100 } = {}) {
  const dbStatus = getDBStatus();
  let logs = [];
  if (dbStatus.connected) {
    logs = await MedicationLog.find({ userId })
      .sort({ scheduledTime: -1, createdAt: -1 })
      .limit(limit)
      .lean();
  } else {
    logs = memoryLogs
      .filter((l) => l.userId === userId)
      .sort((a, b) => new Date(b.scheduledTime) - new Date(a.scheduledTime))
      .slice(0, limit);
  }

  return logs.map((l) => ({
    id: String(l._id || l.id),
    medicineId: l.reminderId || null,
    medicineName: l.medicineName,
    dosage: l.dosage || '',
    date: l.dateKey || formatLocalDateKey(new Date(l.scheduledTime)),
    slotTime: l.slotTime || '',
    status: l.status,
    confirmedAt: l.takenAt || l.createdAt,
    notes: l.notes || '',
  }));
}

/**
 * Compute daily streaks and 7-day adherence summary from real MedicationLog records.
 */
export async function getStreakAndProgress({ userId = 'anonymous', days = 30, todayKey = '' } = {}) {
  const anchorDate = todayKey ? new Date(`${todayKey}T12:00:00`) : new Date();
  const start = new Date(anchorDate);
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);

  const dayMap = new Map();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(anchorDate);
    d.setDate(d.getDate() - i);
    const key = formatLocalDateKey(d);
    dayMap.set(key, { date: key, total: 0, taken: 0, missed: 0, skipped: 0 });
  }

  const startKey = Array.from(dayMap.keys())[0];
  const dbStatus = getDBStatus();
  let logs = [];

  if (dbStatus.connected) {
    logs = await MedicationLog.find({
      userId,
      $or: [
        { dateKey: { $gte: startKey } },
        { scheduledTime: { $gte: start } },
      ],
    }).lean();
  } else {
    logs = memoryLogs.filter((l) => {
      const k = l.dateKey || formatLocalDateKey(new Date(l.scheduledTime));
      return l.userId === userId && k >= startKey;
    });
  }

  for (const log of logs) {
    const key = log.dateKey || formatLocalDateKey(new Date(log.scheduledTime));
    if (!dayMap.has(key)) continue;
    const bucket = dayMap.get(key);
    bucket.total += 1;
    if (log.status === 'TAKEN') bucket.taken += 1;
    else if (log.status === 'MISSED') bucket.missed += 1;
    else if (log.status === 'SKIPPED') bucket.skipped += 1;
  }

  const dailyList = Array.from(dayMap.values()).map((d) => ({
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
    } else if (d.total > 0 && d.missed > 0) {
      running = 0;
    } else if (d.total === 0) {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = dailyList.length - 1; i >= 0; i--) {
    const d = dailyList[i];
    if (i === dailyList.length - 1 && d.total === 0) continue; // today may have no logged dose yet
    if (d.total > 0 && d.taken > 0 && d.missed === 0) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  const totalDoses = logs.length;
  const takenDoses = logs.filter((l) => l.status === 'TAKEN').length;
  const missedDoses = logs.filter((l) => l.status === 'MISSED').length;

  return {
    currentStreak,
    longestStreak,
    totalDoses,
    takenDoses,
    missedDoses,
    overallAdherence: totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0,
    last7Days: dailyList.slice(-7),
    storage: dbStatus.connected ? 'mongodb' : 'memory',
  };
}

/**
 * Seed realistic sample medication log data for analytics testing.
 */
export async function seedSampleLogs(userId = 'anonymous') {
  const dbStatus = getDBStatus();
  const sampleMedicines = [
    { name: 'Metformin', dosage: '500mg' },
    { name: 'Aspirin', dosage: '81mg' },
    { name: 'Lisinopril', dosage: '10mg' },
    { name: 'Atorvastatin', dosage: '20mg' },
    { name: 'Paracetamol', dosage: '650mg' },
  ];

  const now = new Date();
  const logsToInsert = [];

  // Generate logs for past 30 days
  for (let i = 29; i >= 0; i--) {
    for (const med of sampleMedicines) {
      // 2 doses per day for metformin, 1 for others
      const dosesCount = med.name === 'Metformin' ? 2 : 1;
      for (let d = 0; d < dosesCount; d++) {
        const scheduled = new Date(now);
        scheduled.setDate(scheduled.getDate() - i);
        scheduled.setHours(d === 0 ? 8 : 20, 0, 0, 0);

        // Random status simulation (80% taken, 15% missed, 5% skipped)
        const rand = Math.random();
        let status = 'TAKEN';
        let takenAt = new Date(scheduled.getTime() + Math.floor(Math.random() * 30 * 60000));

        if (rand > 0.85) {
          status = 'MISSED';
          takenAt = null;
        } else if (rand > 0.80) {
          status = 'SKIPPED';
          takenAt = null;
        }

        // For today's future hours, set as PENDING
        if (i === 0 && scheduled.getTime() > now.getTime()) {
          status = 'PENDING';
          takenAt = null;
        }

        logsToInsert.push({
          userId,
          medicineName: med.name,
          dosage: med.dosage,
          scheduledTime: scheduled,
          status,
          takenAt,
        });
      }
    }
  }

  if (dbStatus.connected) {
    await MedicationLog.deleteMany({ userId });
    await MedicationLog.insertMany(logsToInsert);
  } else {
    memoryLogs = logsToInsert.map((log, index) => ({
      _id: `mem-${index}`,
      ...log,
    }));
  }

  return { seededCount: logsToInsert.length, userId };
}

/**
 * 1. Daily Report Aggregation
 */
export async function getDailyReport({ userId = 'anonymous', date = new Date() } = {}) {
  const targetDate = new Date(date);
  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      {
        $match: {
          userId,
          scheduledTime: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          medicines: {
            $push: {
              id: '$_id',
              medicineName: '$medicineName',
              dosage: '$dosage',
              scheduledTime: '$scheduledTime',
              takenAt: '$takenAt',
            },
          },
        },
      },
    ];

    const results = await MedicationLog.aggregate(pipeline);

    const counts = { TAKEN: 0, MISSED: 0, SKIPPED: 0, PENDING: 0 };
    const detailsByStatus = { TAKEN: [], MISSED: [], SKIPPED: [], PENDING: [] };

    for (const r of results) {
      counts[r._id] = r.count;
      detailsByStatus[r._id] = r.medicines;
    }

    const totalScheduled = counts.TAKEN + counts.MISSED + counts.SKIPPED + counts.PENDING;
    const completedCount = counts.TAKEN;
    const completionPercentage = totalScheduled > 0 ? Math.round((completedCount / totalScheduled) * 100) : 0;

    return {
      date: startOfDay.toISOString().split('T')[0],
      totalScheduled,
      completionPercentage,
      counts,
      details: detailsByStatus,
      storage: 'mongodb',
    };
  }

  // Fallback memory calculation
  const dayLogs = memoryLogs.filter(
    (l) => l.userId === userId && l.scheduledTime >= startOfDay && l.scheduledTime <= endOfDay
  );

  const counts = { TAKEN: 0, MISSED: 0, SKIPPED: 0, PENDING: 0 };
  for (const l of dayLogs) {
    counts[l.status] = (counts[l.status] || 0) + 1;
  }

  const totalScheduled = dayLogs.length;
  const completionPercentage = totalScheduled > 0 ? Math.round((counts.TAKEN / totalScheduled) * 100) : 0;

  return {
    date: startOfDay.toISOString().split('T')[0],
    totalScheduled,
    completionPercentage,
    counts,
    details: dayLogs,
    storage: 'memory',
  };
}

/**
 * 2. Weekly Report Aggregation
 */
export async function getWeeklyReport({ userId = 'anonymous', endDate = new Date() } = {}) {
  const end = new Date(endDate);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      {
        $match: {
          userId,
          scheduledTime: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$scheduledTime' } },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.day',
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count',
            },
          },
          total: { $sum: '$count' },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const results = await MedicationLog.aggregate(pipeline);

    let totalTaken = 0;
    let totalScheduled = 0;

    const dailyBreakdown = results.map((item) => {
      const statusMap = { TAKEN: 0, MISSED: 0, SKIPPED: 0, PENDING: 0 };
      for (const s of item.statuses) {
        statusMap[s.status] = s.count;
      }
      totalTaken += statusMap.TAKEN;
      totalScheduled += item.total;

      const dayCompletion = item.total > 0 ? Math.round((statusMap.TAKEN / item.total) * 100) : 0;

      return {
        date: item._id,
        total: item.total,
        taken: statusMap.TAKEN,
        missed: statusMap.MISSED,
        skipped: statusMap.SKIPPED,
        pending: statusMap.PENDING,
        completionPercentage: dayCompletion,
      };
    });

    const weeklyAdherence = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 0;

    return {
      period: { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] },
      weeklyAdherencePercentage: weeklyAdherence,
      totalScheduled,
      totalTaken,
      dailyBreakdown,
      storage: 'mongodb',
    };
  }

  // Memory fallback logic
  const logs = memoryLogs.filter((l) => l.userId === userId && l.scheduledTime >= start && l.scheduledTime <= end);
  const totalScheduled = logs.length;
  const totalTaken = logs.filter((l) => l.status === 'TAKEN').length;
  const weeklyAdherence = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 0;

  const dayBuckets = {};
  for (const l of logs) {
    const dayKey = new Date(l.scheduledTime).toISOString().split('T')[0];
    if (!dayBuckets[dayKey]) {
      dayBuckets[dayKey] = { date: dayKey, total: 0, taken: 0, missed: 0, skipped: 0, pending: 0 };
    }
    dayBuckets[dayKey].total += 1;
    if (l.status === 'TAKEN') dayBuckets[dayKey].taken += 1;
    if (l.status === 'MISSED') dayBuckets[dayKey].missed += 1;
    if (l.status === 'SKIPPED') dayBuckets[dayKey].skipped += 1;
    if (l.status === 'PENDING') dayBuckets[dayKey].pending += 1;
  }

  const dailyBreakdown = Object.values(dayBuckets)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      completionPercentage: d.total > 0 ? Math.round((d.taken / d.total) * 100) : 0,
    }));

  return {
    period: { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] },
    weeklyAdherencePercentage: weeklyAdherence,
    totalScheduled,
    totalTaken,
    dailyBreakdown,
    storage: 'memory',
  };
}

/**
 * 3. Monthly Report Aggregation
 */
export async function getMonthlyReport({ userId = 'anonymous', month, year } = {}) {
  const now = new Date();
  const targetYear = year ? Number(year) : now.getFullYear();
  const targetMonth = month ? Number(month) - 1 : now.getMonth();

  const startOfMonth = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
  const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      {
        $match: {
          userId,
          scheduledTime: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ];

    const statusCounts = await MedicationLog.aggregate(pipeline);

    const counts = { TAKEN: 0, MISSED: 0, SKIPPED: 0, PENDING: 0 };
    for (const sc of statusCounts) {
      counts[sc._id] = sc.count;
    }

    const totalScheduled = counts.TAKEN + counts.MISSED + counts.SKIPPED + counts.PENDING;
    const monthlyAdherence = totalScheduled > 0 ? Math.round((counts.TAKEN / totalScheduled) * 100) : 0;

    return {
      month: startOfMonth.toLocaleString('default', { month: 'long' }),
      year: targetYear,
      totalScheduled,
      monthlyAdherencePercentage: monthlyAdherence,
      counts,
      storage: 'mongodb',
    };
  }

  const logs = memoryLogs.filter((l) => l.userId === userId && l.scheduledTime >= startOfMonth && l.scheduledTime <= endOfMonth);
  const counts = { TAKEN: 0, MISSED: 0, SKIPPED: 0, PENDING: 0 };
  for (const l of logs) {
    counts[l.status] = (counts[l.status] || 0) + 1;
  }
  const totalScheduled = logs.length;
  const monthlyAdherence = totalScheduled > 0 ? Math.round((counts.TAKEN / totalScheduled) * 100) : 0;

  return {
    month: startOfMonth.toLocaleString('default', { month: 'long' }),
    year: targetYear,
    totalScheduled,
    monthlyAdherencePercentage: monthlyAdherence,
    counts,
    storage: 'memory',
  };
}

/**
 * 4. Medicine Adherence Report (Per Medicine breakdown)
 */
export async function getMedicineAdherenceReport({ userId = 'anonymous' } = {}) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      { $match: { userId } },
      {
        $group: {
          _id: '$medicineName',
          totalDoses: { $sum: 1 },
          takenDoses: {
            $sum: { $cond: [{ $eq: ['$status', 'TAKEN'] }, 1, 0] },
          },
          missedDoses: {
            $sum: { $cond: [{ $eq: ['$status', 'MISSED'] }, 1, 0] },
          },
          skippedDoses: {
            $sum: { $cond: [{ $eq: ['$status', 'SKIPPED'] }, 1, 0] },
          },
          lastTakenAt: { $max: '$takenAt' },
        },
      },
      {
        $project: {
          medicineName: '$_id',
          totalDoses: 1,
          takenDoses: 1,
          missedDoses: 1,
          skippedDoses: 1,
          lastTakenAt: 1,
          adherencePercentage: {
            $cond: [
              { $gt: ['$totalDoses', 0] },
              { $round: [{ $multiply: [{ $divide: ['$takenDoses', '$totalDoses'] }, 100] }, 0] },
              0,
            ],
          },
        },
      },
      { $sort: { adherencePercentage: -1 } },
    ];

    const medicines = await MedicationLog.aggregate(pipeline);

    const resultWithRating = medicines.map((med) => ({
      ...med,
      performance:
        med.adherencePercentage >= 85
          ? 'EXCELLENT'
          : med.adherencePercentage >= 70
          ? 'GOOD'
          : 'NEEDS_ATTENTION',
    }));

    return {
      totalMedicinesTracked: resultWithRating.length,
      medicines: resultWithRating,
      storage: 'mongodb',
    };
  }

  // Memory fallback
  const medMap = {};
  for (const l of memoryLogs) {
    if (l.userId !== userId) continue;
    if (!medMap[l.medicineName]) {
      medMap[l.medicineName] = { medicineName: l.medicineName, totalDoses: 0, takenDoses: 0, missedDoses: 0, skippedDoses: 0 };
    }
    medMap[l.medicineName].totalDoses += 1;
    if (l.status === 'TAKEN') medMap[l.medicineName].takenDoses += 1;
    if (l.status === 'MISSED') medMap[l.medicineName].missedDoses += 1;
    if (l.status === 'SKIPPED') medMap[l.medicineName].skippedDoses += 1;
  }

  const list = Object.values(medMap).map((m) => {
    const rate = m.totalDoses > 0 ? Math.round((m.takenDoses / m.totalDoses) * 100) : 0;
    return {
      ...m,
      adherencePercentage: rate,
      performance: rate >= 85 ? 'EXCELLENT' : rate >= 70 ? 'GOOD' : 'NEEDS_ATTENTION',
    };
  });

  return {
    totalMedicinesTracked: list.length,
    medicines: list,
    storage: 'memory',
  };
}

/**
 * 5. Missed Medicines Analytics Report
 */
export async function getMissedMedicinesReport({ userId = 'anonymous' } = {}) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      { $match: { userId, status: 'MISSED' } },
      {
        $group: {
          _id: '$medicineName',
          missedCount: { $sum: 1 },
          lastMissedAt: { $max: '$scheduledTime' },
        },
      },
      { $sort: { missedCount: -1 } },
    ];

    const missedByMedicine = await MedicationLog.aggregate(pipeline);
    const totalMissed = missedByMedicine.reduce((acc, curr) => acc + curr.missedCount, 0);

    return {
      totalMissedDoses: totalMissed,
      missedMedicinesBreakdown: missedByMedicine.map((m) => ({
        medicineName: m._id,
        missedCount: m.missedCount,
        lastMissedAt: m.lastMissedAt,
      })),
      storage: 'mongodb',
    };
  }

  const missed = memoryLogs.filter((l) => l.userId === userId && l.status === 'MISSED');
  const map = {};
  for (const m of missed) {
    map[m.medicineName] = (map[m.medicineName] || 0) + 1;
  }

  return {
    totalMissedDoses: missed.length,
    missedMedicinesBreakdown: Object.entries(map).map(([name, count]) => ({
      medicineName: name,
      missedCount: count,
    })),
    storage: 'memory',
  };
}

/**
 * 6. Completion Percentage Report
 */
export async function getCompletionPercentage({ userId = 'anonymous', timeframe = '30d' } = {}) {
  const days = timeframe === '7d' ? 7 : timeframe === '90d' ? 90 : 30;
  const start = new Date();
  start.setDate(start.getDate() - days);

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const pipeline = [
      { $match: { userId, scheduledTime: { $gte: start } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          taken: { $sum: { $cond: [{ $eq: ['$status', 'TAKEN'] }, 1, 0] } },
          missed: { $sum: { $cond: [{ $eq: ['$status', 'MISSED'] }, 1, 0] } },
          skipped: { $sum: { $cond: [{ $eq: ['$status', 'SKIPPED'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] } },
        },
      },
    ];

    const result = await MedicationLog.aggregate(pipeline);
    const data = result[0] || { total: 0, taken: 0, missed: 0, skipped: 0, pending: 0 };
    const percentage = data.total > 0 ? Math.round((data.taken / data.total) * 100) : 0;

    return {
      timeframe,
      daysAnalyzed: days,
      completionPercentage: percentage,
      counts: data,
      storage: 'mongodb',
    };
  }

  const logs = memoryLogs.filter((l) => l.userId === userId && l.scheduledTime >= start);
  const total = logs.length;
  const taken = logs.filter((l) => l.status === 'TAKEN').length;
  const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;

  return {
    timeframe,
    daysAnalyzed: days,
    completionPercentage: percentage,
    counts: { total, taken },
    storage: 'memory',
  };
}

/**
 * 7. Dashboard Statistics Aggregation
 */
export async function getDashboardStatistics({ userId = 'anonymous' } = {}) {
  const daily = await getDailyReport({ userId });
  const weekly = await getWeeklyReport({ userId });
  const adherence = await getMedicineAdherenceReport({ userId });
  const missed = await getMissedMedicinesReport({ userId });
  const completion = await getCompletionPercentage({ userId, timeframe: '30d' });
  const streaks = await getStreakAndProgress({ userId, days: 30 });

  return {
    summaryCards: {
      overallAdherenceRate: `${completion.completionPercentage}%`,
      todayProgress: `${daily.completionPercentage}% (${daily.counts.TAKEN}/${daily.totalScheduled} taken)`,
      totalMedicines: adherence.totalMedicinesTracked,
      totalMissedDoses: missed.totalMissedDoses,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
    },
    streaks,
    today: daily,
    weeklyOverview: weekly,
    medicineAdherence: adherence.medicines,
    missedAnalysis: missed.missedMedicinesBreakdown,
  };
}
