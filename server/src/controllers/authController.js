import { AppError } from '../utils/AppError.js';
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
} from '../services/authService.js';

/**
 * POST /api/auth/register
 */
export async function register(req, res) {
  const {
    name,
    email,
    password,
    phone,
    age,
    preferredLanguage,
    emergencyContactName,
    emergencyContactPhone,
    emergencyContactEmail,
    role,
    profile,
  } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new AppError('Name is required.', 400, 'VALIDATION_ERROR', { field: 'name' });
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    throw new AppError('Valid email is required.', 400, 'VALIDATION_ERROR', { field: 'email' });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400, 'VALIDATION_ERROR', { field: 'password' });
  }

  const result = await registerUser({
    name,
    email,
    password,
    phone,
    age,
    preferredLanguage,
    emergencyContactName,
    emergencyContactPhone,
    emergencyContactEmail,
    role,
    profile,
  });

  return res.status(201).json({
    success: true,
    data: result.user,
    user: result.user,
    token: result.token,
    meta: { storage: result.storage },
  });
}

/**
 * POST /api/auth/login
 */
export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400, 'VALIDATION_ERROR');
  }

  const result = await loginUser({ email, password });

  return res.status(200).json({
    success: true,
    data: result.user,
    user: result.user,
    token: result.token,
    meta: { storage: result.storage },
  });
}

/**
 * GET /api/auth/me or GET /api/users/profile
 */
export async function getMe(req, res) {
  if (!req.user?.userId) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  const result = await getUserProfile(req.user.userId);

  return res.status(200).json({
    success: true,
    data: result.user,
    meta: { storage: result.storage },
  });
}

/**
 * PUT /api/users/profile
 */
export async function updateMe(req, res) {
  if (!req.user?.userId) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  const result = await updateUserProfile(req.user.userId, req.body || {});

  return res.status(200).json({
    success: true,
    data: result.user,
    meta: { storage: result.storage },
  });
}
