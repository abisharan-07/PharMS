const mongoose = require('mongoose');

const TabletSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  manufacturer: { type: String, required: true },
  prescriptionRequired: { type: Boolean, default: false },
  stock: { type: Number, required: true, default: 0 },
  imageUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Tablet', TabletSchema);