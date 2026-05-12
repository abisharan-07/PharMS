const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  nic: { type: String, required: true },
  nicFront: { type: String }, // URL to uploaded NIC front image
  nicBack: { type: String },  // URL to uploaded NIC back image
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  preferredLanguage: { type: String, default: 'english' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);