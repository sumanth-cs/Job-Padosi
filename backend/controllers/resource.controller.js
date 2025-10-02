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
    .isIn(['resume-tips', 'interview-preparation', 'career-growth', 'training', 'internship'])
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
    const { title, content, category, type, metadata, order } = req.body;
    
    // Create resource
    const resource = new Resource({
      title,
      content,
      category,
      type: type || 'article',
      metadata: metadata || {},
      order: order || 0,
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
    const { category, type } = req.query;
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (type) query.type = type;

    const resources = await Resource.find(query).sort({ order: 1, createdAt: -1 });
    res.json({ resources });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get services data for frontend
export const getServices = async (req, res) => {
  try {
    const services = await Resource.find({ 
      type: 'service',
      isActive: true 
    }).sort({ order: 1 });

    // Group by category
    const servicesByCategory = {
      training: services.filter(s => s.category === 'training'),
      internship: services.filter(s => s.category === 'internship'),
      'interview-preparation': services.filter(s => s.category === 'interview-preparation')
    };

    res.json({ 
      success: true,
      services: servicesByCategory 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Update a resource (admin only)
export const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, type, metadata, order, isActive } = req.body;

    // Verify resource exists
    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Update resource
    resource.title = title;
    resource.content = content;
    resource.category = category;
    resource.type = type || resource.type;
    resource.metadata = metadata || resource.metadata;
    resource.order = order || resource.order;
    resource.isActive = isActive !== undefined ? isActive : resource.isActive;
    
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