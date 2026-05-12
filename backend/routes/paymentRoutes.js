const express = require('express');
const { 
  createOrder, 
  createPaymentIntent, 
  getPaymentStatus, 
  getPaymentHistory, 
  getAllPayments, 
  confirmDemoPayment,
  stripeWebhook 
} = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// ============= ORDER CREATION =============
router.post('/create-order', protect, createOrder);

// ============= PAYMENT INTEGRATION =============
router.post('/create-payment-intent', protect, createPaymentIntent);

router.post('/demo-confirm', protect, confirmDemoPayment);

router.get('/status/:orderId', protect, getPaymentStatus);

router.get('/history', protect, getPaymentHistory);

router.get('/admin/all', protect, admin, getAllPayments);

// Stripe Webhook
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;
