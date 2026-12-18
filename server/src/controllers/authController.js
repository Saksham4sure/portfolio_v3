import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { timingSafeEqualStr } from '../middleware/sanitize.js';
import { getClearCookieOptions, sendAuthResponse } from '../utils/jwt.js';

function getAdminProfile() {
  return {
    id: 'admin',
    name: env.adminName,
    email: env.adminEmail,
    role: 'admin',
  };
}

export function getSetupStatus(_req, res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.json({
    success: true,
    hasUsers: true,
    configured: true,
  });
}

export async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password || normalizedEmail.length > 254 || password.length > 128) {
    throw new AppError('Email and password are required', 400);
  }

  const emailMatches = timingSafeEqualStr(normalizedEmail, env.adminEmail);

  let passwordMatches = false;
  if (env.adminPasswordHash) {
    passwordMatches = await bcrypt.compare(password, env.adminPasswordHash);
  } else {
    passwordMatches = timingSafeEqualStr(password, env.adminPassword);
  }

  if (!emailMatches || !passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  sendAuthResponse(res, getAdminProfile(), 200);
}

export function logout(_req, res) {
  res.clearCookie('token', getClearCookieOptions());
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}

export function getMe(req, res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.json({
    success: true,
    user: req.user,
  });
}
