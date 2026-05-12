const { getRecommendations, getRelatedMedicines } = require('../services/recommendationService');

// @desc    Get personalized recommendations
// @route   GET /api/recommendations/personalized
// @access  Private
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const recommendations = await getRecommendations(req.user.id);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get related medicines for a tablet
// @route   GET /api/recommendations/related/:tabletId
// @access  Public
exports.getRelatedMedicines = async (req, res) => {
  try {
    const { tabletId } = req.params;
    const { category } = req.query;
    const related = await getRelatedMedicines(tabletId, category);
    res.json(related);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
