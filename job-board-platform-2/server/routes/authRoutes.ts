import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { register, login, getProfile, updateProfile, getAnalyticsStats } from '../controllers/authController';
import { protect, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = express.Router();

// Configure storage for Multer
const resumesDir = path.join(process.cwd(), 'data', 'resumes');
if (!fs.existsSync(resumesDir)) {
  fs.mkdirSync(resumesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, resumesDir);
  },
  filename: (req: any, file, cb) => {
    const userId = req.user ? req.user._id : 'anonymous';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `resume_${userId}_${timestamp}${ext}`);
  },
});

// Limit file size (e.g. 10MB)
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, or DOCX documents are supported.') as any);
    }
  },
});

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/analytics', protect, getAnalyticsStats);

// Upload endpoint
router.post('/upload-resume', protect, (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'File upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file was provided.' });
    }
    const fileUrl = `/api/auth/resumes/${req.file.filename}`;
    return res.status(200).json({
      message: 'Resume uploaded successfully!',
      resumeUrl: fileUrl,
    });
  });
});

// Securely download and serve credentials PDF files
router.get('/resumes/:filename', (req, res) => {
  const { filename } = req.params;
  
  // Prevent directory traversal attacks!
  const safeFilename = path.basename(filename);
  const filePath = path.join(resumesDir, safeFilename);

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ message: 'Requested resume file not found.' });
  }
});

export default router;
