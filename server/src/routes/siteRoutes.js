import { Router } from 'express';
import { getSiteSettings, updateSiteSettings } from '../controllers/siteController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getSiteSettings);
router.patch('/', protect, requireAdmin, updateSiteSettings);

export default router;
