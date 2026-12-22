import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import apiRoutes from './routes/index.js';
import { buildRobotsTxt, buildSitemapXml, renderSeoHtml } from './utils/seo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistDir = path.resolve(__dirname, '../../client/dist');
const clientIndexPath = path.join(clientDistDir, 'index.html');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', env.trustProxy);

const hasLocalOrigin = env.allowedOrigins.some((origin) => origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1'));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https:'],
        connectSrc: ["'self'", ...env.allowedOrigins],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: env.isProd && !hasLocalOrigin ? [] : null,
      },
    },
    frameguard: { action: 'deny' },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: env.isProd && !hasLocalOrigin ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  })
);

app.use(compression());

// Lightweight, un-rate-limited health endpoints for Render probes & external
// keep-alive monitors (supports HEAD and GET without querying MongoDB).
const setHealthHeaders = (res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
};

app.head(['/health', '/healthz'], (_req, res) => {
  setHealthHeaders(res);
  res.status(200).end();
});

app.get('/healthz', (_req, res) => {
  setHealthHeaders(res);
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  setHealthHeaders(res);
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        callback(null, true);
        return;
      }
      callback(new AppError('Origin not allowed by CORS', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 150,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Rate limit exceeded. Please slow down briefly.',
  },
});

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(sanitizeRequest);

app.use(
  '/api',
  (_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    next();
  },
  apiLimiter,
  apiRoutes
);

app.get('/robots.txt', async (_req, res, next) => {
  try {
    const content = await buildRobotsTxt();
    res.set('Cache-Control', 'public, max-age=3600');
    res.type('text/plain; charset=utf-8').send(content);
  } catch (err) {
    next(err);
  }
});

app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const xml = await buildSitemapXml();
    res.set('Cache-Control', 'public, max-age=1800, stale-while-revalidate=3600');
    res.type('application/xml; charset=utf-8').send(xml);
  } catch (err) {
    next(err);
  }
});

if (env.isProd && env.serveClient && fs.existsSync(clientIndexPath)) {
  const cachedIndexHtml = fs.readFileSync(clientIndexPath, 'utf8');

  app.use(
    '/assets',
    express.static(path.join(clientDistDir, 'assets'), {
      maxAge: '365d',
      immutable: true,
    })
  );
  app.use(
    express.static(clientDistDir, {
      index: false,
      maxAge: '1h',
    })
  );
  app.use(async (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next();
      return;
    }
    try {
      const { status, html, xRobotsTag } = await renderSeoHtml(req, cachedIndexHtml);
      res.set('Cache-Control', 'no-cache');
      if (xRobotsTag) {
        res.set('X-Robots-Tag', xRobotsTag);
      }
      res.status(status).type('text/html; charset=utf-8').send(html);
    } catch (err) {
      next(err);
    }
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
