const express = require('express');
const { 
  submitFeedback, 
  getTabletFeedback, 
  getUserFeedback, 
  getAllFeedback 
} = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Submit feedback
router.post('/', protect, submitFeedback);

// Get feedback for a tablet
router.get('/tablet/:tabletId', getTabletFeedback);

// Get user feedback
router.get('/my-feedback', protect, getUserFeedback);

// Get all feedback (Admin only)
router.get('/admin/all', protect, admin, getAllFeedback);

module.exports = router;