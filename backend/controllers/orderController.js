const Order = require('../models/Order');
const Request = require('../models/Request');

// @desc    Create order from approved request
// @route   POST /api/orders/create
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

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id,
      userId: req.user.id
    }).populate({
      path: 'requestId',
      populate: { path: 'tabletId' }
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's all orders
// @route   GET /api/orders/user/all
// @access  Private
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .populate({
        path: 'requestId',
        populate: { path: 'tabletId' }
      })
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
