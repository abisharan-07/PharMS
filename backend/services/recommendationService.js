const Request = require('../models/Request');
const Tablet = require('../models/Tablet');

const getRecommendations = async (userId) => {
  try {
    // Get user's request history
    const userRequests = await Request.find({ userId }).populate('tabletId');
    
    if (userRequests.length === 0) {
      // No history - return popular items
      const popularTablets = await Tablet.find()
        .sort({ stock: -1 })
        .limit(10);
      return popularTablets;
    }
    
    // Get categories user is interested in
    const userCategories = [...new Set(userRequests.map(req => req.tabletId?.category))];
    
    // Get tablets from same categories
    const categoryRecommendations = await Tablet.find({
      category: { $in: userCategories },
      _id: { $nin: userRequests.map(req => req.tabletId?._id) }
    }).limit(15);
    
    if (categoryRecommendations.length >= 5) {
      return categoryRecommendations.slice(0, 10);
    }
    
    // Fallback to popular items
    const popularTablets = await Tablet.find()
      .sort({ stock: -1 })
      .limit(10);
    
    return [...categoryRecommendations, ...popularTablets].slice(0, 10);
  } catch (error) {
    console.error('Recommendation error:', error);
    return [];
  }
};

const getRelatedMedicines = async (tabletId, category) => {
  try {
    const related = await Tablet.find({
      category: category,
      _id: { $ne: tabletId }
    }).limit(8);
    return related;
  } catch (error) {
    console.error('Related medicines error:', error);
    return [];
  }
};

module.exports = { getRecommendations, getRelatedMedicines };