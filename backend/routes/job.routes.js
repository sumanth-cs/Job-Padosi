import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import {
  createJob,
  updateJob,
  deleteJob,
  getJobById,
  searchJobs,
  getFeaturedJobs,
  getEmployerJobs,
  getSimilarJobs,
  saveJob,
  applyForJob,
  submitReport,
  getSavedJobs,
  removeSavedJob
} from '../controllers/job.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateJob } from '../middleware/validation.middleware.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Public routes
router.get('/', searchJobs);
router.get('/featured', getFeaturedJobs);
router.get('/:id', getJobById);

// Protected routes for job seekers
router.get('/similar/:jobId', protect, restrictTo('jobseeker', 'admin', 'employer'), getSimilarJobs);
router.post('/save/:jobId', protect, restrictTo('jobseeker'), saveJob);
router.delete('/unsave/:jobId', protect, restrictTo('jobseeker'), removeSavedJob);
router.get('/saved/jobs', protect, restrictTo('jobseeker'), getSavedJobs);
router.post('/:jobId/apply', protect, restrictTo('jobseeker'), upload.single('resume'), applyForJob);
router.post('/report', protect, restrictTo('jobseeker', 'admin'), submitReport);

// Protected routes for employers only
router.use(protect, restrictTo('employer'));
router.post('/', validateJob, createJob);
router.put('/:id', validateJob, updateJob);
router.delete('/:id', deleteJob);
router.get('/employer/jobs', getEmployerJobs);

export default router;