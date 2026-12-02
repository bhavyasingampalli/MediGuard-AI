import {
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getMedicineAdherenceReport,
  getMissedMedicinesReport,
  getCompletionPercentage,
  getDashboardStatistics,
  seedSampleLogs,
  recordMedicationLog,
  getStreakAndProgress,
  getUserMedicationLogs,
} from '../services/reportService.js';

/**
 * GET /api/reports/dashboard
 */
export async function getDashboardStats(req, res) {
  const { userId = 'anonymous' } = req.query;
  const stats = await getDashboardStatistics({ userId: String(userId) });

  return res.status(200).json({
    success: true,
    data: stats,
  });
}

/**
 * GET /api/reports/daily
 */
export async function getDaily(req, res) {
  const { userId = 'anonymous', date } = req.query;
  const report = await getDailyReport({
    userId: String(userId),
    date: date ? new Date(String(date)) : new Date(),
  });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * GET /api/reports/weekly
 */
export async function getWeekly(req, res) {
  const { userId = 'anonymous', endDate } = req.query;
  const report = await getWeeklyReport({
    userId: String(userId),
    endDate: endDate ? new Date(String(endDate)) : new Date(),
  });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * GET /api/reports/monthly
 */
export async function getMonthly(req, res) {
  const { userId = 'anonymous', month, year } = req.query;
  const report = await getMonthlyReport({
    userId: String(userId),
    month,
    year,
  });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * GET /api/reports/adherence
 */
export async function getAdherence(req, res) {
  const { userId = 'anonymous' } = req.query;
  const report = await getMedicineAdherenceReport({ userId: String(userId) });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * GET /api/reports/missed
 */
export async function getMissed(req, res) {
  const { userId = 'anonymous' } = req.query;
  const report = await getMissedMedicinesReport({ userId: String(userId) });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * GET /api/reports/completion
 */
export async function getCompletion(req, res) {
  const { userId = 'anonymous', timeframe = '30d' } = req.query;
  const report = await getCompletionPercentage({
    userId: String(userId),
    timeframe: String(timeframe),
  });

  return res.status(200).json({
    success: true,
    data: report,
  });
}

/**
 * POST /api/reports/seed
 */
export async function seedLogs(req, res) {
  const { userId = 'anonymous' } = req.body;
  const result = await seedSampleLogs(String(userId));

  return res.status(200).json({
    success: true,
    data: result,
  });
}

/**
 * GET /api/reports/logs
 */
export async function getLogs(req, res) {
  const userId = req.user?.userId || req.query.userId || 'anonymous';
  const limit = Number(req.query.limit) || 100;
  const data = await getUserMedicationLogs({ userId: String(userId), limit });
  return res.status(200).json({
    success: true,
    data,
  });
}

/**
 * POST /api/reports/logs
 */
export async function createLog(req, res) {
  const userId = req.user?.userId || req.body?.userId || 'anonymous';
  const result = await recordMedicationLog({
    ...req.body,
    userId: String(userId),
  });
  return res.status(201).json({
    success: true,
    data: result.log,
    meta: { storage: result.storage },
  });
}

/**
 * GET /api/reports/streaks
 */
export async function getStreaks(req, res) {
  const userId = req.user?.userId || req.query.userId || 'anonymous';
  const days = Number(req.query.days) || 30;
  const todayKey = req.query.todayKey ? String(req.query.todayKey) : '';
  const data = await getStreakAndProgress({ userId: String(userId), days, todayKey });
  return res.status(200).json({
    success: true,
    data,
  });
}
