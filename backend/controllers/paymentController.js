const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Request = require('../models/Request');
const { sendEmail } = require('../services/notificationService');

// @desc    Create order from approved request
// @route   POST /api/payments/create-order
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { requestId, amount } = req.body;
    
    // Verify request exists and is approved
    const request = await Request.findOne({ 
      _id: requestId, 
      userId: req.user.id,
      status: 'approved'
    });
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found or not approved' });
    }
    
    // Check if order already exists
    const existingOrder = await Order.findOne({ requestId });
    if (existingOrder) {
      return res.json({ orderId: existingOrder._id, existing: true });
    }
    
    // Create order
    const order = new Order({
      requestId,
      userId: req.user.id,
      amount,
      paymentStatus: 'pending',
      deliveryStatus: 'confirmed',
      trackingUpdates: [{
        status: 'confirmed',
        timestamp: new Date(),
        location: 'Order confirmed'
      }]
    });
    
    await order.save();
    
    res.status(201).json({ orderId: order._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create payment intent for Stripe
// @route   POST /api/payments/create-payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate('userId');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Order already paid' });
    }
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.amount * 100),
      currency: 'usd',
      metadata: { 
        orderId: order._id.toString(),
        userId: order.userId._id.toString()
      }
    });
    
    res.json({ 
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get payment status for an order
// @route   GET /api/payments/status/:orderId
// @access  Private
exports.getPaymentStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Verify user owns this order or is admin
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    res.json({ 
      paymentStatus: order.paymentStatus,
      amount: order.amount,
      orderId: order._id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .populate({
        path: 'requestId',
        populate: { path: 'tabletId' }
      })
      .sort('-createdAt');
    
    const paymentHistory = orders.map(order => ({
      orderId: order._id,
      amount: order.amount,
      paymentStatus: order.paymentStatus,
      date: order.createdAt,
      tabletName: order.requestId?.tabletId?.name || 'Unknown'
    }));
    
    res.json(paymentHistory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all payments (Admin only)
// @route   GET /api/payments/admin/all
// @access  Private/Admin
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Order.find()
      .populate('userId', 'name email')
      .populate({
        path: 'requestId',
        populate: { path: 'tabletId' }
      })
      .sort('-createdAt');
    
    const totalRevenue = payments
      .filter(p => p.paymentStatus === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);
    
    const pendingPayments = payments.filter(p => p.paymentStatus === 'pending').length;
    const failedPayments = payments.filter(p => p.paymentStatus === 'failed').length;
    const successfulPayments = payments.filter(p => p.paymentStatus === 'paid').length;
    
    res.json({ 
      payments, 
      summary: {
        totalRevenue,
        pendingPayments,
        failedPayments,
        successfulPayments,
        totalOrders: payments.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Confirm a demo payment without a live gateway
// @route   POST /api/payments/demo-confirm
// @access  Private
exports.confirmDemoPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate('userId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    order.paymentStatus = 'paid';
    order.paymentId = `demo_${Date.now()}`;
    await order.save();

    await sendEmail(
      order.userId.email,
      'Payment Successful',
      `Your payment of $${order.amount} has been confirmed. Order ID: ${order._id}`
    );

    res.json({
      message: 'Payment confirmed',
      orderId: order._id,
      paymentStatus: order.paymentStatus
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Stripe Webhook (for payment confirmation)
// @route   POST /api/payments/webhook
// @access  Public
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle the event
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;
    
    const order = await Order.findByIdAndUpdate(
      orderId, 
      { 
        paymentStatus: 'paid',
        paymentId: paymentIntent.id
      },
      { new: true }
    ).populate('userId');
    
    if (order) {
      await sendEmail(
        order.userId.email,
        'Payment Successful',
        `Your payment of $${order.amount} has been confirmed. 
        Your order is now being processed. 
        Order ID: ${order._id}
        You can track your order at: ${process.env.FRONTEND_URL}/track-order/${order._id}`
      );
    }
  }
  
  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;
    
    await Order.findByIdAndUpdate(orderId, { paymentStatus: 'failed' });
  }
  
  res.json({ received: true });
};
