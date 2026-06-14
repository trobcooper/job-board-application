import express from 'express';
import { applyJob, getMyApplications, getApplicantsByJob, updateApplicationStatus } from '../controllers/applicationController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Job Seeker endpoints
router.post('/', protect, restrictTo('job_seeker'), applyJob);
router.get('/my', protect, restrictTo('job_seeker'), getMyApplications);

// Recruiter/Admin endpoints
router.get('/job/:jobId', protect, restrictTo('recruiter', 'admin'), getApplicantsByJob);
router.put('/:id/status', protect, restrictTo('recruiter', 'admin'), updateApplicationStatus);

export default router;
