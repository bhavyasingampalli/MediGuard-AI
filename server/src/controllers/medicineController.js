import { AppError } from '../utils/AppError.js';
import {
  listUserMedicines,
  createUserMedicine,
  updateUserMedicine,
  deleteUserMedicine,
  confirmMedicineDose,
} from '../services/medicineService.js';

function resolveUserId(req) {
  return req.user?.userId || req.query.userId || req.body?.userId || 'anonymous';
}

export async function getMedicines(req, res) {
  const userId = resolveUserId(req);
  const result = await listUserMedicines(String(userId));
  return res.status(200).json({
    success: true,
    data: result.items,
    meta: { storage: result.storage },
  });
}

export async function createMedicine(req, res) {
  const userId = resolveUserId(req);
  const { name, dosage } = req.body || {};
  if (!name || !String(name).trim() || !dosage || !String(dosage).trim()) {
    throw new AppError('Medicine name and dosage are required.', 400, 'VALIDATION_ERROR');
  }
  const result = await createUserMedicine(String(userId), req.body);
  return res.status(201).json({
    success: true,
    data: result.medicine,
    meta: { storage: result.storage },
  });
}

export async function updateMedicine(req, res) {
  const userId = resolveUserId(req);
  const { id } = req.params;
  const result = await updateUserMedicine(String(userId), id, req.body || {});
  if (!result) {
    throw new AppError('Medicine not found.', 404, 'NOT_FOUND');
  }
  return res.status(200).json({
    success: true,
    data: result.medicine,
    meta: { storage: result.storage },
  });
}

export async function removeMedicine(req, res) {
  const userId = resolveUserId(req);
  const { id } = req.params;
  const deleted = await deleteUserMedicine(String(userId), id);
  if (!deleted) {
    throw new AppError('Medicine not found.', 404, 'NOT_FOUND');
  }
  return res.status(200).json({
    success: true,
    data: { id, deleted: true },
  });
}

export async function confirmDose(req, res) {
  const userId = resolveUserId(req);
  const { id } = req.params;
  const { medicineName, dosage, dateKey, slotTime, status, notes, verifiedByPhoto, scheduledTime } = req.body || {};

  const result = await confirmMedicineDose({
    userId: String(userId),
    medicineId: id,
    medicineName,
    dosage,
    dateKey,
    slotTime,
    status,
    notes,
    verifiedByPhoto,
    scheduledTime,
  });

  return res.status(200).json({
    success: true,
    data: result,
  });
}

