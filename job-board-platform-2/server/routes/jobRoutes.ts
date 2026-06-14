import express from 'express';
import { getAllJobs, getJobById, createJob, updateJob, deleteJob } from '../controllers/jobController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Protected recruiter/admin endpoints
router.post('/', protect, restrictTo('recruiter', 'admin'), createJob);
router.put('/:id', protect, restrictTo('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, restrictTo('recruiter', 'admin'), deleteJob);

export default router;
