import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env reliably regardless of working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

function normalizeOrigin(raw, fallback) {
  const candidate = String(raw || '').trim();
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    // Ignore malformed origin and use fallback
  }
  return fallback;
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const canonicalSiteUrl = normalizeOrigin(
  process.env.SITE_URL || process.env.FRONTEND_URL || allowedOrigins.find((o) => /^https:\/\//i.test(o)),
  'https://www.sakshamstha.com.np'
);

const adminEmail = requireEnv('ADMIN_EMAIL').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || '';

if (!adminPassword && !adminPasswordHash) {
  throw new Error('Missing required environment variable: ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH)');
}

const jwtSecret = requireEnv('JWT_SECRET');
if (isProd && (jwtSecret.length < 32 || jwtSecret.toLowerCase().includes('replace-with'))) {
  throw new Error('JWT_SECRET must be at least 32 characters and rotated for production');
}
if (isProd && adminPassword && (adminPassword.length < 10 || adminPassword.toLowerCase().includes('replace-with'))) {
  throw new Error('ADMIN_PASSWORD must be strong (>= 10 characters) for production');
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const serveClient = process.env.SERVE_CLIENT !== 'false';
const explicitSameSite = (process.env.COOKIE_SAME_SITE || '').toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(explicitSameSite)
  ? explicitSameSite
  : isProd && !serveClient
    ? 'none'
    : 'lax';

const trustProxyEnv = process.env.TRUST_PROXY;
const trustProxy =
  trustProxyEnv === undefined ? (isProd ? 1 : false) : trustProxyEnv === 'true' ? 1 : Number(trustProxyEnv) || false;

// Binds every issued 24h JWT to the current .env credentials so changing .env invalidates active sessions
const adminCredVersion = crypto
  .createHmac('sha256', jwtSecret)
  .update(`${adminEmail}\n${adminPasswordHash || adminPassword}`)
  .digest('hex')
  .slice(0, 16);

const cloudinaryCloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const cloudinaryApiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
const cloudinaryApiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
const cloudinaryFolder = (process.env.CLOUDINARY_FOLDER || 'portfolio_v3/projects')
  .trim()
  .replace(/^\/+|\/+$/g, '');

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv,
  isProd,
  trustProxy,
  serveClient,
  mongodbUri: requireEnv('MONGODB_URI', 'mongodb://127.0.0.1:27017/portfolio_v3'),
  jwtSecret,
  jwtExpiresIn: '24h',
  cookieMaxAgeMs: ONE_DAY_MS,
  cookieSameSite,
  allowedOrigins,
  clientUrl: allowedOrigins[0] || 'http://localhost:5173',
  siteUrl: canonicalSiteUrl,
  adminName: (process.env.ADMIN_NAME || 'Saksham Shrestha').trim(),
  adminEmail,
  adminPassword,
  adminPasswordHash,
  adminCredVersion,
  cloudinaryCloudName,
  cloudinaryApiKey,
  cloudinaryApiSecret,
  cloudinaryFolder,
  isCloudinaryConfigured: Boolean(cloudinaryCloudName && cloudinaryApiKey && cloudinaryApiSecret),
};
