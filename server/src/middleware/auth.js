import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
}

export async function protect(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required', 401);
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User belonging to this token no longer exists', 401);
  }

  req.user = user;
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    throw new AppError('Admin access required', 403);
  }
  next();
}
