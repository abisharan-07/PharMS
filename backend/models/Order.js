const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'failed'], 
    default: 'pending' 
  },
  deliveryStatus: {
    type: String,
    enum: ['confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'],
    default: 'confirmed'
  },
  paymentId: { type: String },
  trackingUpdates: [{
    status: String,
    timestamp: Date,
    location: String
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);