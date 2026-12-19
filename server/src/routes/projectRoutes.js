import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import multer from 'multer';
import {
  createProject,
  deleteProject,
  getAdminProjects,
  getProjectBySlug,
  getProjects,
  updateProject,
  uploadProjectImage,
} from '../controllers/projectController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/sanitize.js';

const router = Router();

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      cb(new AppError('Only PNG, JPEG, WebP, and AVIF images are allowed', 400));
      return;
    }
    cb(null, true);
  },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many image uploads. Please wait a few minutes before retrying.',
  },
});

router.get('/', getProjects);
router.get('/admin', protect, requireAdmin, getAdminProjects);
router.post('/upload-image', uploadLimiter, protect, requireAdmin, upload.single('image'), uploadProjectImage);
router.get('/:slug', getProjectBySlug);
router.post('/', protect, requireAdmin, createProject);
router.patch('/:id', protect, requireAdmin, validateObjectId, updateProject);
router.delete('/:id', protect, requireAdmin, validateObjectId, deleteProject);

export default router;
