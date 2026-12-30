import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

function pdfFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
    const err = new Error('Only PDF files (.pdf) are allowed for answer sheet uploads.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
}

export const pdfAnswerUpload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
});
