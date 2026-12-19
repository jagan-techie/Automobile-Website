import { Router, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { protect, authorize } from '../middleware/auth.js';
import { uploadImage, uploadMultipleImages } from '../middleware/upload.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const router = Router();
const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

async function persistUploadedFile(file: Express.Multer.File) {
  if (isCloudinaryConfigured) {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'autospare-media',
          resource_type: 'image',
          transformation: [{ width: 1800, height: 1800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
        },
        (error, uploaded) => {
          if (error || !uploaded) return reject(error || new Error('Upload failed'));
          resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
        }
      );
      stream.end(file.buffer);
    });
    return { url: result.secure_url, publicId: result.public_id, provider: 'cloudinary' as const };
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
  await fs.writeFile(fullPath, file.buffer);
  return { url: `/uploads/${filename}`, publicId: filename, provider: 'local' as const };
}

router.post(
  '/image',
  protect,
  authorize('admin'),
  uploadImage.single('image'),
  asyncHandler(async (req, res: Response) => {
    if (!req.file) {
      throw new AppError('Please attach an image file under the "image" field.', 400);
    }
    const image = await persistUploadedFile(req.file);
    res.status(201).json({ success: true, image });
  })
);

router.post(
  '/images',
  protect,
  authorize('admin'),
  uploadMultipleImages.array('images', 10),
  asyncHandler(async (req, res: Response) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (!files.length) {
      throw new AppError('Please attach up to 10 image files under the "images" field.', 400);
    }
    const images = [];
    for (const file of files) {
      const saved = await persistUploadedFile(file);
      images.push({ ...saved, originalName: file.originalname });
    }
    res.status(201).json({ success: true, images });
  })
);

export default router;
