const express = require('express');
const multer = require('multer');
const { 
  getTablets, 
  getTabletById, 
  createTablet, 
  updateTablet, 
  deleteTablet 
} = require('../controllers/tabletController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/tablets/');
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '');
    cb(null, `${Date.now()}-${safeName}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WEBP tablet images are allowed'));
    }
  }
});

// Get all tablets (with search & filter)
router.get('/', getTablets);

// Get single tablet
router.get('/:id', getTabletById);

// Create tablet (Admin only)
router.post('/', protect, admin, upload.single('image'), createTablet);

// Update tablet (Admin only)
router.put('/:id', protect, admin, upload.single('image'), updateTablet);

// Delete tablet (Admin only)
router.delete('/:id', protect, admin, deleteTablet);

module.exports = router;
