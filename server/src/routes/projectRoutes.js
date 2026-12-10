import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectBySlug,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getProjects);
router.get('/:slug', getProjectBySlug);
router.post('/', protect, requireAdmin, createProject);
router.patch('/:id', protect, requireAdmin, updateProject);
router.delete('/:id', protect, requireAdmin, deleteProject);

export default router;
