const express = require('express');
const { 
  createOrder, 
  getOrderById, 
  getUserOrders 
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Create order from approved request
router.post('/create', protect, createOrder);

// Get user's all orders
router.get('/user/all', protect, getUserOrders);

// Get single order
router.get('/:id', protect, getOrderById);

module.exports = router;
