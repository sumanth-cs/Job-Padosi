import Resource from '../models/resource.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for creating/updating resources
export const validateResource = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 1 })
    .withMessage('Title cannot be empty'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 1 })
    .withMessage('Content cannot be empty'),
  body('category')
    .isIn(['resume-tips', 'interview-preparation', 'career-growth'])
    .withMessage('Invalid category'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Create a resource (admin only)
export const createResource = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    // Create resource
    const resource = new Resource({
      title,
      content,
      category,
    });
    await resource.save();

    res.status(201).json({ message: 'Resource created successfully', resource });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all resources
export const getResources = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const resources = await Resource.find(query).sort({ createdAt: -1 });
    res.json({ resources });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a resource (admin only)
export const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category } = req.body;

    // Verify resource exists
    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Update resource
    resource.title = title;
    resource.content = content;
    resource.category = category;
    await resource.save();

    res.json({ message: 'Resource updated successfully', resource });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a resource (admin only)
export const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify resource exists
    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    await resource.deleteOne();
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};