import { VerificationHistory } from '../models/VerificationHistory.js';
import { getDBStatus } from '../config/db.js';
import { randomUUID } from 'crypto';

// In-memory fallback store when MongoDB is not connected
const memoryHistory = [];
const MAX_MEMORY_ITEMS = 100;

/**
 * Save a verification record to MongoDB or in-memory fallback.
 */
export async function saveVerificationRecord(recordData) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const doc = await VerificationHistory.create(recordData);
      return doc.toObject();
    } catch (err) {
      console.error('[historyService] Failed to save to MongoDB:', err.message);
    }
  }

  // In-memory fallback
  const fallbackRecord = {
    _id: randomUUID(),
    ...recordData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryHistory.unshift(fallbackRecord);
  if (memoryHistory.length > MAX_MEMORY_ITEMS) {
    memoryHistory.pop();
  }

  return fallbackRecord;
}

/**
 * Fetch verification history with pagination and user filter.
 */
export async function getVerificationHistory({ userId = 'anonymous', limit = 20, page = 1 } = {}) {
  const dbStatus = getDBStatus();
  const numericLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const numericPage = Math.max(1, Number(page) || 1);
  const skip = (numericPage - 1) * numericLimit;

  if (dbStatus.connected) {
    try {
      const query = userId ? { userId } : {};
      const total = await VerificationHistory.countDocuments(query);
      const items = await VerificationHistory.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(numericLimit)
        .lean();

      return {
        items,
        pagination: {
          total,
          page: numericPage,
          limit: numericLimit,
          totalPages: Math.ceil(total / numericLimit),
        },
        storage: 'mongodb',
      };
    } catch (err) {
      console.error('[historyService] MongoDB fetch error:', err.message);
    }
  }

  // Fallback to in-memory history
  const filtered = userId ? memoryHistory.filter((item) => item.userId === userId) : memoryHistory;
  const paginated = filtered.slice(skip, skip + numericLimit);

  return {
    items: paginated,
    pagination: {
      total: filtered.length,
      page: numericPage,
      limit: numericLimit,
      totalPages: Math.ceil(filtered.length / numericLimit) || 1,
    },
    storage: 'memory',
  };
}

/**
 * Get a single verification record by ID.
 */
export async function getVerificationById(id) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const item = await VerificationHistory.findById(id).lean();
      if (item) return { record: item, storage: 'mongodb' };
    } catch (_err) {
      // invalid ObjectId or not found
    }
  }

  const memoryItem = memoryHistory.find((item) => String(item._id) === String(id));
  if (memoryItem) {
    return { record: memoryItem, storage: 'memory' };
  }

  return null;
}

/**
 * Delete a verification record by ID.
 */
export async function deleteVerificationRecord(id) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const res = await VerificationHistory.findByIdAndDelete(id);
      if (res) return true;
    } catch (_err) {
      // invalid ObjectId or not found
    }
  }

  const idx = memoryHistory.findIndex((item) => String(item._id) === String(id));
  if (idx !== -1) {
    memoryHistory.splice(idx, 1);
    return true;
  }

  return false;
}
