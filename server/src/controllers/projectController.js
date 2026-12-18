import { AppError } from '../middleware/errorHandler.js';
import { sanitizeUrlField } from '../middleware/sanitize.js';
import { Project } from '../models/Project.js';
import {
  deleteCloudinaryAsset,
  isOwnedCloudinaryId,
  uploadProjectImageBuffer,
} from '../utils/cloudinary.js';

function normalizeProjectPayload(source = {}) {
  const payload = {};

  if (source.title !== undefined) {
    if (typeof source.title !== 'string') throw new AppError('Title must be text', 400);
    payload.title = source.title.trim();
  }
  if (source.slug !== undefined) {
    if (typeof source.slug !== 'string') throw new AppError('Slug must be text', 400);
    payload.slug = source.slug.trim();
  }
  if (source.summary !== undefined) {
    if (typeof source.summary !== 'string') throw new AppError('Summary must be text', 400);
    payload.summary = source.summary.trim();
  }
  if (source.description !== undefined) {
    if (typeof source.description !== 'string') throw new AppError('Description must be text', 400);
    payload.description = source.description.trim();
  }
  if (source.techStack !== undefined) {
    const rawList = Array.isArray(source.techStack)
      ? source.techStack
      : typeof source.techStack === 'string'
        ? source.techStack.split(',')
        : [];
    payload.techStack = rawList
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (source.liveUrl !== undefined) {
    payload.liveUrl = sanitizeUrlField(source.liveUrl, 'Live URL');
  }
  if (source.repoUrl !== undefined) {
    payload.repoUrl = sanitizeUrlField(source.repoUrl, 'Repository URL');
  }
  if (source.imageUrl !== undefined) {
    payload.imageUrl = sanitizeUrlField(source.imageUrl, 'Image URL');
  }
  if (source.imagePublicId !== undefined) {
    if (typeof source.imagePublicId !== 'string') {
      throw new AppError('Invalid image asset ID', 400);
    }
    const cleanId = source.imagePublicId.trim();
    if (cleanId && !isOwnedCloudinaryId(cleanId)) {
      throw new AppError('Image asset ID must belong to the configured Cloudinary folder', 400);
    }
    payload.imagePublicId = cleanId;
  }
  if (payload.imageUrl === '') {
    payload.imagePublicId = '';
  }
  if (source.featured !== undefined) {
    payload.featured = Boolean(source.featured);
  }
  if (source.order !== undefined) {
    const num = Number(source.order);
    if (!Number.isFinite(num)) throw new AppError('Order must be a valid number', 400);
    payload.order = Math.max(-9999, Math.min(9999, Math.trunc(num)));
  }

  return payload;
}

export async function getProjects(req, res) {
  const filter = {};
  if (req.query.featured === 'true') {
    filter.featured = true;
  }

  const projects = await Project.find(filter)
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();
  res.set('Cache-Control', 'no-cache');
  res.json({
    success: true,
    count: projects.length,
    projects,
  });
}

export async function getProjectBySlug(req, res) {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    throw new AppError('Invalid project slug', 400);
  }

  const project = await Project.findOne({ slug }).lean();
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.json({
    success: true,
    project,
  });
}

export async function uploadProjectImage(req, res) {
  if (!req.file?.buffer) {
    throw new AppError('Please choose an image file to upload', 400);
  }

  const uploaded = await uploadProjectImageBuffer(req.file.buffer);
  res.status(201).json({
    success: true,
    ...uploaded,
  });
}

export async function createProject(req, res) {
  const project = await Project.create(normalizeProjectPayload(req.body));
  res.status(201).json({
    success: true,
    project,
  });
}

export async function updateProject(req, res) {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    throw new AppError('Project not found', 404);
  }

  const payload = normalizeProjectPayload(req.body);
  const oldPublicId = existing.imagePublicId;

  const project = await Project.findByIdAndUpdate(req.params.id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (oldPublicId && payload.imagePublicId !== undefined && payload.imagePublicId !== oldPublicId) {
    await deleteCloudinaryAsset(oldPublicId);
  }

  res.json({
    success: true,
    project,
  });
}

export async function deleteProject(req, res) {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (project.imagePublicId) {
    await deleteCloudinaryAsset(project.imagePublicId);
  }

  res.json({
    success: true,
    message: 'Project deleted',
  });
}
