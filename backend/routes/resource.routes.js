import express from 'express';
import {
  createResource,
  getResources,
  updateResource,
  deleteResource,
  validateResource,
} from '../controllers/resource.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Get resources (public)
router.get('/', getResources);

// Protected and admin-only routes
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', validateResource, createResource);
router.put('/:id', validateResource, updateResource);
router.delete('/:id', deleteResource);

export default router;