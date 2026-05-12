const Feedback = require('../models/Feedback');

// @desc    Submit feedback
// @route   POST /api/feedback
// @access  Private
exports.submitFeedback = async (req, res) => {
  try {
    const { orderId, tabletId, rating, comment } = req.body;
    const feedback = new Feedback({
      userId: req.user.id,
      orderId,
      tabletId,
      rating,
      comment
    });
    await feedback.save();
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feedback for a tablet
// @route   GET /api/feedback/tablet/:tabletId
// @access  Public
exports.getTabletFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ tabletId: req.params.tabletId })
      .populate('userId', 'name')
      .sort('-createdAt');
    const averageRating = feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1);
    res.json({ feedback, averageRating, total: feedback.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user feedback
// @route   GET /api/feedback/my-feedback
// @access  Private
exports.getUserFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ userId: req.user.id })
      .populate('tabletId', 'name')
      .sort('-createdAt');
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all feedback (Admin only)
// @route   GET /api/feedback/admin/all
// @access  Private/Admin
exports.getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('userId', 'name email')
      .populate('tabletId', 'name')
      .sort('-createdAt');
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
