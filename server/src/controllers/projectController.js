import { AppError } from '../middleware/errorHandler.js';
import { sanitizeUrlField } from '../middleware/sanitize.js';
import { Project, toSlug } from '../models/Project.js';
import {
  deleteCloudinaryAsset,
  isOwnedCloudinaryId,
  uploadProjectImageBuffer,
} from '../utils/cloudinary.js';

function normalizeStringField(value, label, maxLen) {
  if (typeof value !== 'string') throw new AppError(`${label} must be text`, 400);
  return value.trim().slice(0, maxLen);
}

function normalizeHighlights(raw) {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/\r?\n/)
      : [];
  return list
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 8);
}

function normalizeGallery(raw) {
  if (!Array.isArray(raw)) {
    throw new AppError('Gallery must be a list of media items', 400);
  }
  const items = [];
  for (const entry of raw.slice(0, 6)) {
    if (!entry || typeof entry !== 'object') continue;
    const imageUrl = sanitizeUrlField(entry.imageUrl ?? '', 'Gallery image URL');
    if (!imageUrl) continue;

    let imagePublicId = '';
    if (entry.imagePublicId !== undefined && entry.imagePublicId !== null) {
      if (typeof entry.imagePublicId !== 'string') {
        throw new AppError('Invalid gallery image asset ID', 400);
      }
      const cleanId = entry.imagePublicId.trim();
      if (cleanId && !isOwnedCloudinaryId(cleanId)) {
        throw new AppError('Gallery image asset ID must belong to the configured Cloudinary folder', 400);
      }
      imagePublicId = cleanId;
    }

    const caption =
      entry.caption !== undefined && entry.caption !== null
        ? normalizeStringField(entry.caption, 'Gallery caption', 160)
        : '';

    items.push({ imageUrl, imagePublicId, caption });
  }
  return items;
}

function collectCloudinaryIds(doc) {
  const ids = new Set();
  if (doc?.imagePublicId) ids.add(doc.imagePublicId);
  if (Array.isArray(doc?.gallery)) {
    for (const item of doc.gallery) {
      if (item?.imagePublicId) ids.add(item.imagePublicId);
    }
  }
  return ids;
}

function normalizeProjectPayload(source = {}) {
  const payload = {};

  if (source.title !== undefined) {
    payload.title = normalizeStringField(source.title, 'Title', 120);
  }
  if (source.slug !== undefined) {
    if (typeof source.slug !== 'string') throw new AppError('Slug must be text', 400);
    payload.slug = toSlug(source.slug);
  }
  if (source.category !== undefined) {
    payload.category = normalizeStringField(source.category, 'Category', 60);
  }
  if (source.role !== undefined) {
    payload.role = normalizeStringField(source.role, 'Role', 100);
  }
  if (source.client !== undefined) {
    payload.client = normalizeStringField(source.client, 'Client', 100);
  }
  if (source.year !== undefined) {
    payload.year = normalizeStringField(source.year, 'Year', 20);
  }
  if (source.summary !== undefined) {
    payload.summary = normalizeStringField(source.summary, 'Summary', 280);
  }
  if (source.description !== undefined) {
    payload.description = normalizeStringField(source.description, 'Description', 10000);
  }
  if (source.challenge !== undefined) {
    payload.challenge = normalizeStringField(source.challenge, 'Challenge', 5000);
  }
  if (source.solution !== undefined) {
    payload.solution = normalizeStringField(source.solution, 'Solution', 5000);
  }
  if (source.highlights !== undefined) {
    payload.highlights = normalizeHighlights(source.highlights);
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
  if (source.gallery !== undefined) {
    payload.gallery = normalizeGallery(source.gallery);
  }
  if (source.featured !== undefined) {
    payload.featured = Boolean(source.featured);
  }
  if (source.status !== undefined) {
    const cleanStatus = String(source.status || '').trim().toLowerCase();
    if (!['published', 'draft'].includes(cleanStatus)) {
      throw new AppError('Status must be published or draft', 400);
    }
    payload.status = cleanStatus;
  }
  if (source.seoTitle !== undefined) {
    payload.seoTitle = normalizeStringField(source.seoTitle, 'SEO title', 120);
  }
  if (source.seoDescription !== undefined) {
    payload.seoDescription = normalizeStringField(source.seoDescription, 'SEO description', 300);
  }
  if (source.order !== undefined) {
    const num = Number(source.order);
    if (!Number.isFinite(num)) throw new AppError('Order must be a valid number', 400);
    payload.order = Math.max(-9999, Math.min(9999, Math.trunc(num)));
  }

  return payload;
}

export async function getProjects(req, res) {
  const filter = { status: { $ne: 'draft' } };
  if (req.query.featured === 'true') {
    filter.featured = true;
  }

  const projects = await Project.find(filter)
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    success: true,
    count: projects.length,
    projects,
  });
}

export async function getAdminProjects(_req, res) {
  const projects = await Project.find({})
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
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

  const project = await Project.findOne({ slug, status: { $ne: 'draft' } }).lean();
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const ordered = await Project.find(
    { status: { $ne: 'draft' } },
    { title: 1, slug: 1, category: 1, summary: 1, imageUrl: 1, techStack: 1, featured: 1 }
  )
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();

  const currentIdx = ordered.findIndex((item) => item.slug === project.slug);
  let prevProject = null;
  let nextProject = null;

  if (ordered.length > 1 && currentIdx !== -1) {
    prevProject = ordered[(currentIdx - 1 + ordered.length) % ordered.length];
    nextProject = ordered[(currentIdx + 1) % ordered.length];
  }

  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    success: true,
    project,
    prevProject,
    nextProject,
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
  const payload = normalizeProjectPayload(req.body);
  if (!payload.slug) {
    delete payload.slug;
  }
  const project = await Project.create(payload);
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
  if (payload.slug !== undefined && !payload.slug) {
    payload.slug = toSlug(payload.title || existing.title) || existing.slug;
  }

  const oldIds = collectCloudinaryIds(existing);

  const project = await Project.findByIdAndUpdate(req.params.id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });

  const newIds = collectCloudinaryIds(project);
  for (const oldId of oldIds) {
    if (!newIds.has(oldId)) {
      await deleteCloudinaryAsset(oldId);
    }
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

  for (const publicId of collectCloudinaryIds(project)) {
    await deleteCloudinaryAsset(publicId);
  }

  res.json({
    success: true,
    message: 'Project deleted',
  });
}
