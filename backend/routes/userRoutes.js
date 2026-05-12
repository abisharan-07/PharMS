const express = require('express');
const { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser 
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all users (Admin only)
router.get('/', protect, admin, getAllUsers);

// Get single user
router.get('/:id', protect, getUserById);

// Update user (Admin only)
router.put('/:id', protect, admin, updateUser);

// Delete user (Admin only)
router.delete('/:id', protect, admin, deleteUser);

module.exports = router;