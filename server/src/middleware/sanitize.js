import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { AppError } from './errorHandler.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeValue(value, depth = 0) {
  if (depth > 8) {
    throw new AppError('Payload nesting depth exceeded', 400);
  }
  if (typeof value === 'string') {
    return value.replace(/\0/g, '');
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (value && typeof value === 'object' && value.constructor === Object) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeValue(val, depth + 1);
    }
    return clean;
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  // Express 5 exposes req.query via a getter; validate keys in-place without reassigning req.query
  if (req.query && typeof req.query === 'object') {
    for (const [key, val] of Object.entries(req.query)) {
      if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || (val && typeof val === 'object')) {
        return next(new AppError('Invalid query parameter', 400));
      }
    }
  }

  return next();
}

export function validateObjectId(req, _res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('Invalid resource identifier', 400));
  }
  return next();
}

export function isSafeHttpUrl(raw) {
  if (!raw) return true;
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeUrlField(raw, fieldName) {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string') {
    throw new AppError(`${fieldName} must be a valid URL string`, 400);
  }
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (!isSafeHttpUrl(trimmed)) {
    throw new AppError(`${fieldName} must use http:// or https://`, 400);
  }
  return trimmed;
}

export function timingSafeEqualStr(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest();
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
