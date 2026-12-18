import { env } from '../config/env.js';
import { getClearCookieOptions, verifyToken } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';
import { timingSafeEqualStr } from './sanitize.js';

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

function extractToken(req) {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function assertSameOriginCsrf(req) {
  if (!MUTATING_METHODS.has(req.method)) return;

  const origin = req.get('origin')?.replace(/\/+$/, '');
  if (origin && !env.allowedOrigins.includes(origin)) {
    throw new AppError('Blocked cross-site request origin', 403);
  }

  // Enforce custom header on cookie-authenticated mutations when SameSite=None or Origin missing in prod
  if (env.cookieSameSite === 'none' && !req.headers.authorization) {
    if (req.get('x-requested-with') !== 'XMLHttpRequest') {
      throw new AppError('Missing CSRF verification header', 403);
    }
  }
}

export function protect(req, res, next) {
  assertSameOriginCsrf(req);

  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    res.clearCookie('token', getClearCookieOptions());
    throw err;
  }

  // Re-verify decoded session against live .env admin credentials & version
  if (
    !decoded ||
    decoded.role !== 'admin' ||
    !timingSafeEqualStr(decoded.email, env.adminEmail) ||
    !timingSafeEqualStr(decoded.credVersion, env.adminCredVersion)
  ) {
    res.clearCookie('token', getClearCookieOptions());
    throw new AppError('Session is invalid or expired. Please sign in again.', 401);
  }

  req.user = {
    id: 'admin',
    name: env.adminName,
    email: env.adminEmail,
    role: 'admin',
  };

  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    throw new AppError('Admin access required', 403);
  }
  next();
}
