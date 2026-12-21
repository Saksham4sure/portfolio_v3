import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import contactRoutes from './contactRoutes.js';
import projectRoutes from './projectRoutes.js';
import siteRoutes from './siteRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.set('Cache-Control', 'no-store');
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/contact', contactRoutes);
router.use('/site', siteRoutes);

export default router;
