const express = require('express');
const { 
  trackOrder, 
  updateDeliveryStatus, 
  getAllOrdersForDelivery, 
  batchUpdateDeliveryStatus 
} = require('../controllers/deliveryController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Get user's order tracking
router.get('/track/:orderId', protect, trackOrder);

// Update delivery status (Admin only)
router.put('/status/:orderId', protect, admin, updateDeliveryStatus);

// Get all orders (Admin only)
router.get('/admin/all', protect, admin, getAllOrdersForDelivery);

// Update multiple delivery statuses (Admin only)
router.put('/batch-update', protect, admin, batchUpdateDeliveryStatus);

module.exports = router;