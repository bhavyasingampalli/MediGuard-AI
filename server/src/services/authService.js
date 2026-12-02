import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { getDBStatus } from '../config/db.js';
import { randomUUID } from 'crypto';

// In-memory user fallback store when MongoDB is offline
const memoryUsers = new Map();

function normalizeLanguage(lang = 'en') {
  const val = String(lang).toLowerCase().trim();
  if (val === 'telugu' || val === 'te') return 'te';
  if (val === 'hindi' || val === 'hi') return 'hi';
  return 'en';
}

/**
 * Flatten User document/object into the shape expected by both new and legacy client components.
 */
export function formatUserForClient(userObj) {
  if (!userObj) return null;
  const profile = userObj.profile || {};
  const emergencyContact = userObj.emergencyContact || {};
  return {
    ...userObj,
    id: userObj._id || userObj.id,
    age: userObj.age ?? '',
    bloodType: profile.bloodGroup || userObj.bloodType || '',
    allergies: Array.isArray(profile.allergies)
      ? profile.allergies.join(', ')
      : userObj.allergies || '',
    conditions: Array.isArray(profile.chronicConditions)
      ? profile.chronicConditions.join(', ')
      : userObj.conditions || '',
    weight: profile.weight || userObj.weight || '',
    height: profile.height || userObj.height || '',
    emergencyContactName: emergencyContact.name || userObj.emergencyContactName || '',
    emergencyContactPhone: emergencyContact.phone || userObj.emergencyContactPhone || '',
    emergencyContactEmail: emergencyContact.email || userObj.emergencyContactEmail || '',
    insuranceProvider: profile.insuranceProvider || userObj.insuranceProvider || '',
    policyNumber: profile.policyNumber || userObj.policyNumber || '',
  };
}

/**
 * Generate signed JWT token for user.
 */
export function generateToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Register new user.
 */
export async function registerUser({
  name,
  email,
  password,
  phone = '',
  age = null,
  preferredLanguage = 'en',
  emergencyContactName = '',
  emergencyContactPhone = '',
  emergencyContactEmail = '',
  role = 'PATIENT',
  profile = {},
}) {
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedLang = normalizeLanguage(preferredLanguage);
  const emergencyContact = {
    name: String(emergencyContactName || '').trim(),
    phone: String(emergencyContactPhone || '').trim(),
    email: String(emergencyContactEmail || '').trim(),
    relationship: '',
  };
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An account with this email address already exists.', 400, 'USER_EXISTS');
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: String(phone || '').trim(),
      age: Number.isFinite(Number(age)) && Number(age) > 0 ? Number(age) : null,
      preferredLanguage: normalizedLang,
      emergencyContact,
      role,
      profile,
    });

    const formatted = formatUserForClient(user.toJSON());
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return {
      user: formatted,
      token,
      storage: 'mongodb',
    };
  }

  // Memory fallback logic
  if (memoryUsers.has(normalizedEmail)) {
    throw new AppError('An account with this email address already exists.', 400, 'USER_EXISTS');
  }

  const userId = randomUUID();
  const memUser = {
    _id: userId,
    name: name.trim(),
    email: normalizedEmail,
    phone: String(phone || '').trim(),
    age: Number.isFinite(Number(age)) && Number(age) > 0 ? Number(age) : '',
    preferredLanguage: normalizedLang,
    emergencyContact,
    role,
    profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryUsers.set(normalizedEmail, { ...memUser, rawPassword: password });

  const token = generateToken({
    userId,
    email: normalizedEmail,
    role,
    name: name.trim(),
  });

  return {
    user: formatUserForClient(memUser),
    token,
    storage: 'memory',
  };
}

/**
 * Authenticate existing user and return JWT token.
 */
export async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return {
      user: formatUserForClient(user.toJSON()),
      token,
      storage: 'mongodb',
    };
  }

  // Memory fallback login
  const memUser = memoryUsers.get(normalizedEmail);
  if (!memUser || memUser.rawPassword !== password) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = generateToken({
    userId: memUser._id,
    email: memUser.email,
    role: memUser.role,
    name: memUser.name,
  });

  const { rawPassword, ...safeUser } = memUser;
  return {
    user: formatUserForClient(safeUser),
    token,
    storage: 'memory',
  };
}

/**
 * Get profile for authenticated user.
 */
export async function getUserProfile(userId) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const user = await User.findById(userId);
    if (user) return { user: formatUserForClient(user.toJSON()), storage: 'mongodb' };
  }

  for (const memUser of memoryUsers.values()) {
    if (memUser._id === userId) {
      const { rawPassword, ...safeUser } = memUser;
      return { user: formatUserForClient(safeUser), storage: 'memory' };
    }
  }

  throw new AppError('User profile not found.', 404, 'USER_NOT_FOUND');
}

/**
 * Update profile for authenticated user.
 */
export async function updateUserProfile(userId, updates = {}) {
  const parseList = (val) => {
    if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const nextFields = {};
  if (updates.name !== undefined) nextFields.name = String(updates.name).trim();
  if (updates.phone !== undefined) nextFields.phone = String(updates.phone).trim();
  if (updates.age !== undefined && updates.age !== '') nextFields.age = Number(updates.age) || null;
  if (updates.preferredLanguage !== undefined) {
    nextFields.preferredLanguage = normalizeLanguage(updates.preferredLanguage);
  }

  const emergencyContactPatch = {
    name: updates.emergencyContactName ?? updates.emergencyContact?.name,
    phone: updates.emergencyContactPhone ?? updates.emergencyContact?.phone,
    email: updates.emergencyContactEmail ?? updates.emergencyContact?.email,
    relationship: updates.emergencyContact?.relationship,
  };

  const profilePatch = {
    bloodGroup: updates.bloodType ?? updates.profile?.bloodGroup,
    allergies: updates.allergies !== undefined ? parseList(updates.allergies) : updates.profile?.allergies,
    chronicConditions: updates.conditions !== undefined ? parseList(updates.conditions) : updates.profile?.chronicConditions,
    weight: updates.weight ?? updates.profile?.weight,
    height: updates.height ?? updates.profile?.height,
    insuranceProvider: updates.insuranceProvider ?? updates.profile?.insuranceProvider,
    policyNumber: updates.policyNumber ?? updates.profile?.policyNumber,
  };

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User profile not found.', 404, 'USER_NOT_FOUND');

    Object.assign(user, nextFields);
    user.emergencyContact = {
      ...(user.emergencyContact?.toObject ? user.emergencyContact.toObject() : user.emergencyContact || {}),
      ...Object.fromEntries(Object.entries(emergencyContactPatch).filter(([, v]) => v !== undefined)),
    };
    user.profile = {
      ...(user.profile?.toObject ? user.profile.toObject() : user.profile || {}),
      ...Object.fromEntries(Object.entries(profilePatch).filter(([, v]) => v !== undefined)),
    };

    await user.save();
    return { user: formatUserForClient(user.toJSON()), storage: 'mongodb' };
  }

  for (const [emailKey, memUser] of memoryUsers.entries()) {
    if (memUser._id === userId) {
      const updated = {
        ...memUser,
        ...nextFields,
        emergencyContact: {
          ...(memUser.emergencyContact || {}),
          ...Object.fromEntries(Object.entries(emergencyContactPatch).filter(([, v]) => v !== undefined)),
        },
        profile: {
          ...(memUser.profile || {}),
          ...Object.fromEntries(Object.entries(profilePatch).filter(([, v]) => v !== undefined)),
        },
        updatedAt: new Date().toISOString(),
      };
      memoryUsers.set(emailKey, updated);
      const { rawPassword, ...safeUser } = updated;
      return { user: formatUserForClient(safeUser), storage: 'memory' };
    }
  }

  throw new AppError('User profile not found.', 404, 'USER_NOT_FOUND');
}
