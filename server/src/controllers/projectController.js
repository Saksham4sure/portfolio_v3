import { AppError } from '../middleware/errorHandler.js';
import { Project } from '../models/Project.js';

const PROJECT_FIELDS = [
  'title',
  'slug',
  'summary',
  'description',
  'techStack',
  'liveUrl',
  'repoUrl',
  'imageUrl',
  'featured',
  'order',
];

function pickProjectFields(source = {}) {
  const payload = {};
  for (const field of PROJECT_FIELDS) {
    if (source[field] !== undefined) {
      payload[field] = source[field];
    }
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
  const project = await Project.findOne({ slug: req.params.slug }).lean();
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.json({
    success: true,
    project,
  });
}

export async function createProject(req, res) {
  const project = await Project.create(pickProjectFields(req.body));
  res.status(201).json({
    success: true,
    project,
  });
}

export async function updateProject(req, res) {
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    pickProjectFields(req.body),
    { returnDocument: 'after', runValidators: true }
  );

  if (!project) {
    throw new AppError('Project not found', 404);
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

  res.json({
    success: true,
    message: 'Project deleted',
  });
}
