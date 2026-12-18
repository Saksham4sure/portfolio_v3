import mongoose from 'mongoose';
import { isSafeHttpUrl } from '../middleware/sanitize.js';

function toSlug(value) {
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
    summary: {
      type: String,
      required: [true, 'Project summary is required'],
      trim: true,
      maxlength: [280, 'Summary cannot exceed 280 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: '',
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
    featured: {
      type: Boolean,
      default: false,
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
});

projectSchema.index({ featured: -1, order: 1, createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
