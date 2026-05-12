const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { 
  getPersonalizedRecommendations, 
  getRelatedMedicines 
} = require('../controllers/recommendationController');
const router = express.Router();

// Get personalized recommendations
router.get('/personalized', protect, getPersonalizedRecommendations);

// Get related medicines for a tablet
router.get('/related/:tabletId', getRelatedMedicines);

module.exports = router;