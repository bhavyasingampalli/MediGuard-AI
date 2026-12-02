import multer from 'multer';
import { AppError } from '../utils/AppError.js';

// Memory storage for immediate Gemini inline processing
const storage = multer.memoryStorage();

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
];

const fileFilter = (_req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Invalid file type "${file.mimetype}". Only images (JPEG, PNG, WEBP, GIF, HEIC) are allowed.`,
        400,
        'INVALID_FILE_TYPE'
      ),
      false
    );
  }
};

export const uploadMedicineImage = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter,
}).single('image');

export function handleUploadMiddleware(req, res, next) {
  uploadMedicineImage(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          new AppError('File size exceeds maximum limit of 10MB.', 400, 'FILE_TOO_LARGE')
        );
      }
      return next(new AppError(`Upload error: ${err.message}`, 400, 'UPLOAD_ERROR'));
    } else if (err) {
      return next(err);
    }
    next();
  });
}
