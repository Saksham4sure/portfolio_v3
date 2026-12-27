import mongoose from 'mongoose';
import { isSafeHttpUrl } from '../middleware/sanitize.js';

const safeUrlValidator = {
  validator: (value) => isSafeHttpUrl(value),
  message: 'URL must use http:// or https://',
};

const skillCategorySchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, maxlength: 40, default: '' },
    index: { type: String, trim: true, maxlength: 10, default: '' },
    title: { type: String, trim: true, maxlength: 80, required: true },
    meta: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    imageUrl: { type: String, trim: true, maxlength: 800, default: '', validate: safeUrlValidator },
    imagePublicId: { type: String, trim: true, maxlength: 240, default: '' },
    items: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 16,
        message: 'Each skill cannot exceed 16 legacy items',
      },
    },
  },
  { _id: false }
);

const journeyItemSchema = new mongoose.Schema(
  {
    year: { type: String, trim: true, maxlength: 30, default: '' },
    title: { type: String, trim: true, maxlength: 120, default: '' },
    detail: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { _id: false }
);

const socialLinkSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 40, required: true },
    url: { type: String, trim: true, maxlength: 400, required: true, validate: safeUrlValidator },
    handle: { type: String, trim: true, maxlength: 80, default: '' },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
      enum: ['default'],
    },
    brandName: { type: String, trim: true, maxlength: 40, default: 'SAKSHAM®' },
    fullName: { type: String, trim: true, maxlength: 80, default: 'Saksham Shrestha' },
    role: { type: String, trim: true, maxlength: 120, default: '' },
    location: { type: String, trim: true, maxlength: 80, default: 'Kathmandu, Nepal' },
    timezone: { type: String, trim: true, maxlength: 60, default: 'Asia/Kathmandu' },
    coordinates: { type: String, trim: true, maxlength: 60, default: '27.7172° N / 85.3240° E' },
    availability: {
      isAvailable: { type: Boolean, default: true },
      label: { type: String, trim: true, maxlength: 60, default: 'Available for Select Work' },
      note: { type: String, trim: true, maxlength: 160, default: '' },
    },
    hero: {
      eyebrow: { type: String, trim: true, maxlength: 100, default: '' },
      headlineLines: { type: [String], default: [] },
      intro: { type: String, trim: true, maxlength: 420, default: '' },
      archiveTag: { type: String, trim: true, maxlength: 80, default: '' },
      portraitUrl: { type: String, trim: true, maxlength: 800, default: '', validate: safeUrlValidator },
      portraitPublicId: { type: String, trim: true, maxlength: 240, default: '' },
      portraitAlt: { type: String, trim: true, maxlength: 200, default: '' },
    },
    manifesto: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
      statement: { type: String, trim: true, maxlength: 600, default: '' },
      paragraphs: { type: [String], default: [] },
      marqueeText: { type: String, trim: true, maxlength: 160, default: '' },
    },
    skills: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
      title: { type: String, trim: true, maxlength: 120, default: '' },
      subtitle: { type: String, trim: true, maxlength: 320, default: '' },
      categories: { type: [skillCategorySchema], default: [] },
    },
    about: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
      title: { type: String, trim: true, maxlength: 120, default: '' },
      headline: { type: String, trim: true, maxlength: 240, default: '' },
      bioParagraphs: { type: [String], default: [] },
      philosophy: { type: String, trim: true, maxlength: 400, default: '' },
      technicalInterests: { type: [String], default: [] },
      personalInterests: { type: [String], default: [] },
      journey: { type: [journeyItemSchema], default: [] },
    },
    experiments: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
      title: { type: String, trim: true, maxlength: 120, default: '' },
      description: { type: String, trim: true, maxlength: 360, default: '' },
      promptPhrase: { type: String, trim: true, maxlength: 120, default: '' },
    },
    contact: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
      headlineLines: { type: [String], default: [] },
      intro: { type: String, trim: true, maxlength: 400, default: '' },
      email: { type: String, trim: true, maxlength: 120, default: '' },
      topics: { type: [String], default: [] },
      responseNote: { type: String, trim: true, maxlength: 160, default: '' },
    },
    socials: { type: [socialLinkSchema], default: [] },
    seo: {
      title: { type: String, trim: true, maxlength: 140, default: '' },
      description: { type: String, trim: true, maxlength: 320, default: '' },
      keywords: { type: [String], default: [] },
      ogImageUrl: { type: String, trim: true, maxlength: 800, default: '', validate: safeUrlValidator },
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

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
