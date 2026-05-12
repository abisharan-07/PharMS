const express = require('express');
const multer = require('multer');
const { registerUser, loginUser } = require('../controllers/authController');
const router = express.Router();

// Configure multer for memory storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

// Register
router.post('/register', upload.fields([
  { name: 'nicFront', maxCount: 1 },
  { name: 'nicBack', maxCount: 1 }
]), registerUser);

// Login
router.post('/login', loginUser);

module.exports = router;