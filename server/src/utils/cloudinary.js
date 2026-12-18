import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

if (env.isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

// Strict binary signature check — blocks SVG scripts, polyglot HTML, and spoofed extensions
export function detectImageMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  // AVIF: ....ftypavif / ftypavis
  if (buffer.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buffer.toString('ascii', 8, 12);
    if (brand === 'avif' || brand === 'avis') {
      return 'image/avif';
    }
  }

  return null;
}

export function isOwnedCloudinaryId(publicId) {
  if (typeof publicId !== 'string' || !publicId) return false;
  if (!publicId.startsWith(`${env.cloudinaryFolder}/`)) return false;
  return /^[a-zA-Z0-9/_-]+$/.test(publicId);
}

export async function uploadProjectImageBuffer(buffer) {
  if (!env.isCloudinaryConfigured) {
    throw new AppError(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
      503
    );
  }

  const mime = detectImageMime(buffer);
  if (!mime) {
    throw new AppError('Invalid image file. Only PNG, JPEG, WebP, and AVIF images are allowed.', 400);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: env.cloudinaryFolder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
        unique_filename: true,
        overwrite: false,
        transformation: [
          { width: 1800, crop: 'limit' },
          { quality: 'auto:good', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(new AppError('Failed to store image in Cloudinary', 502));
          return;
        }
        resolve({
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryAsset(publicId) {
  if (!env.isCloudinaryConfigured || !isOwnedCloudinaryId(publicId)) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    });
  } catch (err) {
    console.warn('Cloudinary cleanup warning:', err.message);
  }
}
