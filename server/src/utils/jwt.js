import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function signToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: SEVEN_DAYS_MS,
    path: '/',
  };
}

export function sendAuthResponse(res, user, statusCode = 200) {
  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  res.cookie('token', token, getAuthCookieOptions());

  res.status(statusCode).json({
    success: true,
    token,
    user: user.toJSON(),
  });
}
