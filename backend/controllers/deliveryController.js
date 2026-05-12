const Order = require('../models/Order');
const { sendEmail } = require('../services/notificationService');

// @desc    Get user's order tracking
// @route   GET /api/delivery/track/:orderId
// @access  Private
exports.trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.orderId,
      userId: req.user.id
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update delivery status (Admin only)
// @route   PUT /api/delivery/status/:orderId
// @access  Private/Admin
exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { status, location } = req.body;
    const validStatuses = ['confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const order = await Order.findById(req.params.orderId).populate('userId');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    order.deliveryStatus = status;
    order.trackingUpdates.push({
      status,
      timestamp: new Date(),
      location: location || ''
    });
    
    await order.save();
    
    // Send notification to user
    const statusMessages = {
      confirmed: 'Your order has been confirmed.',
      packed: 'Your order has been packed and is ready for shipping.',
      shipped: 'Your order has been shipped!',
      out_for_delivery: 'Your order is out for delivery!',
      delivered: 'Your order has been delivered. Thank you for shopping with us!'
    };
    
    await sendEmail(
      order.userId.email,
      `Order Status Update: ${status}`,
      statusMessages[status]
    );
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/delivery/admin/all
// @access  Private/Admin
exports.getAllOrdersForDelivery = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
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

// @desc    Update multiple delivery statuses (Admin only)
// @route   PUT /api/delivery/batch-update
// @access  Private/Admin
exports.batchUpdateDeliveryStatus = async (req, res) => {
  try {
    const { orderIds, status } = req.body;
    
    await Order.updateMany(
      { _id: { $in: orderIds } },
      { 
        deliveryStatus: status,
        $push: { trackingUpdates: { status, timestamp: new Date() } }
      }
    );
    
    res.json({ message: `${orderIds.length} orders updated` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
