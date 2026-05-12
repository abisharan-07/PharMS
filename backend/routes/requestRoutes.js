const express = require('express');
const multer = require('multer');
const { 
  submitRequest, 
  getUserRequests, 
  getAllRequests, 
  updateRequestStatus 
} = require('../controllers/requestController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Configure multer for disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/prescriptions/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image prescription files are allowed'));
    }
  }
});

// Submit request (with prescription upload)
router.post('/', protect, upload.single('prescription'), submitRequest);

// Get user's requests
router.get('/user', protect, getUserRequests);

// Get all requests (Admin only)
router.get('/', protect, admin, getAllRequests);

// Update request status (Admin only)
router.put('/:id/status', protect, admin, updateRequestStatus);

module.exports = router;
