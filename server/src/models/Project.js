import mongoose from 'mongoose';
import { isSafeHttpUrl } from '../middleware/sanitize.js';

export function toSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const urlValidator = {
  validator: (value) => isSafeHttpUrl(value),
  message: 'URL must use http:// or https://',
};

const galleryItemSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: [true, 'Gallery image URL is required'],
      trim: true,
      maxlength: [800, 'Gallery image URL cannot exceed 800 characters'],
      validate: urlValidator,
    },
    imagePublicId: {
      type: String,
      trim: true,
      maxlength: [240, 'Invalid gallery image identifier'],
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [160, 'Gallery caption cannot exceed 160 characters'],
      default: '',
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Project slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
      default: '',
    },
    role: {
      type: String,
      trim: true,
      maxlength: [100, 'Role cannot exceed 100 characters'],
      default: '',
    },
    client: {
      type: String,
      trim: true,
      maxlength: [100, 'Client cannot exceed 100 characters'],
      default: '',
    },
    year: {
      type: String,
      trim: true,
      maxlength: [20, 'Year cannot exceed 20 characters'],
      default: '',
    },
    summary: {
      type: String,
      required: [true, 'Project summary is required'],
      trim: true,
      maxlength: [280, 'Summary cannot exceed 280 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
      default: '',
    },
    challenge: {
      type: String,
      trim: true,
      maxlength: [5000, 'Challenge section cannot exceed 5000 characters'],
      default: '',
    },
    solution: {
      type: String,
      trim: true,
      maxlength: [5000, 'Solution section cannot exceed 5000 characters'],
      default: '',
    },
    highlights: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 8,
        message: 'Highlights cannot exceed 8 items',
      },
    },
    techStack: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 12,
        message: 'Tech stack cannot exceed 12 items',
      },
    },
    liveUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Live URL cannot exceed 500 characters'],
      default: '',
      validate: urlValidator,
    },
    repoUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Source URL cannot exceed 500 characters'],
      default: '',
      validate: urlValidator,
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: [800, 'Image URL cannot exceed 800 characters'],
      default: '',
      validate: urlValidator,
    },
    imagePublicId: {
      type: String,
      trim: true,
      maxlength: [240, 'Invalid image identifier'],
      default: '',
    },
    gallery: {
      type: [galleryItemSchema],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 6,
        message: 'Gallery cannot exceed 6 images',
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: [120, 'SEO title cannot exceed 120 characters'],
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: [300, 'SEO description cannot exceed 300 characters'],
      default: '',
    },
    order: {
      type: Number,
      default: 0,
      min: [-9999, 'Order out of range'],
      max: [9999, 'Order out of range'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

projectSchema.pre('validate', function () {
  if (!this.slug && this.title) {
    this.slug = toSlug(this.title);
  } else if (this.slug) {
    this.slug = toSlug(this.slug);
  }
  if (!this.slug) {
    this.slug = `project-${Date.now().toString(36)}`;
  }
});

projectSchema.index({ status: 1, featured: -1, order: 1, createdAt: -1 });
projectSchema.index({ featured: -1, order: 1, createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
