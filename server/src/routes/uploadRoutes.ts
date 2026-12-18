import { Router, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { protect, authorize } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const router = Router();
const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

router.post(
  '/image',
  protect,
  authorize('admin'),
  uploadImage.single('image'),
  asyncHandler(async (req, res: Response) => {
    if (!req.file) {
      throw new AppError('Please attach an image file under the "image" field.', 400);
    }

    if (isCloudinaryConfigured) {
      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'autospare-products',
            resource_type: 'image',
            transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto' }],
          },
          (error, uploaded) => {
            if (error || !uploaded) return reject(error || new Error('Upload failed'));
            resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
          }
        );
        stream.end(req.file!.buffer);
      });

      res.status(201).json({
        success: true,
        image: { url: result.secure_url, publicId: result.public_id, provider: 'cloudinary' },
      });
      return;
    }

    // Fallback: safe local disk upload
    await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
    await fs.writeFile(fullPath, req.file.buffer);

    res.status(201).json({
      success: true,
      image: { url: `/uploads/${filename}`, publicId: filename, provider: 'local' },
    });
  })
);

export default router;
