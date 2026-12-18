import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ONE_DAY_MS = env.cookieMaxAgeMs;
const TOKEN_ISSUER = 'portfolio-v3-api';
const TOKEN_AUDIENCE = 'portfolio-v3-admin';

export function signToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '24h',
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
  });
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: env.cookieSameSite,
    secure: env.isProd || env.cookieSameSite === 'none',
    maxAge: ONE_DAY_MS,
    path: '/',
  };
}

export function getClearCookieOptions() {
  const { maxAge: _maxAge, ...rest } = getAuthCookieOptions();
  return rest;
}

export function sendAuthResponse(res, user, statusCode = 200) {
  const token = signToken({
    sub: 'admin',
    email: env.adminEmail,
    name: env.adminName,
    role: 'admin',
    credVersion: env.adminCredVersion,
  });

  res.cookie('token', token, getAuthCookieOptions());
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.status(statusCode).json({
    success: true,
    user,
    expiresIn: '24h',
    expiresAt: new Date(Date.now() + ONE_DAY_MS).toISOString(),
  });
}
