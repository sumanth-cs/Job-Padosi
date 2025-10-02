import express from 'express';
import {
  createResource,
  getResources,
  updateResource,
  deleteResource,
  validateResource,
  getServices,
} from '../controllers/resource.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Get resources (public)
router.get('/', getResources);

// Get services data (public)
router.get('/services', getServices);

// Protected and admin-only routes
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', validateResource, createResource);
router.put('/:id', validateResource, updateResource);
router.delete('/:id', deleteResource);

export default router;