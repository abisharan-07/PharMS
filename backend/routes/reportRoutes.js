const express = require('express');
const { 
  getDashboardStats, 
  getSalesReport, 
  getPopularMedicines, 
  getUserActivity 
} = require('../controllers/reportController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Dashboard statistics
router.get('/dashboard', protect, admin, getDashboardStats);

// Sales report by date range
router.get('/sales', protect, admin, getSalesReport);

// Medicine popularity report
router.get('/popular-medicines', protect, admin, getPopularMedicines);

// User activity report
router.get('/user-activity', protect, admin, getUserActivity);

module.exports = router;