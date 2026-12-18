import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  deleteMessage,
  getMessages,
  submitMessage,
  updateMessageStatus,
} from '../controllers/contactController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/sanitize.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many messages sent. Please try again later.',
  },
});

router.post('/', contactLimiter, submitMessage);
router.get('/', protect, requireAdmin, getMessages);
router.patch('/:id', protect, requireAdmin, validateObjectId, updateMessageStatus);
router.delete('/:id', protect, requireAdmin, validateObjectId, deleteMessage);

export default router;
