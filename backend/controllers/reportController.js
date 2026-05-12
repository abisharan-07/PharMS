const Order = require('../models/Order');
const User = require('../models/User');
const Tablet = require('../models/Tablet');
const Request = require('../models/Request');

// @desc    Dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    
    const [
      totalUsers,
      totalTableTablets,
      totalOrders,
      pendingRequests,
      monthlyRevenue,
      weeklyOrders,
      topMedicines,
      lowStockItems
    ] = await Promise.all([
      User.countDocuments(),
      Tablet.countDocuments(),
      Order.countDocuments(),
      Request.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfWeek } } },
        { $group: { _id: { $dayOfWeek: '$createdAt' }, count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: '$requestId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'requests', localField: '_id', foreignField: '_id', as: 'request' } },
        { $unwind: '$request' },
        { $lookup: { from: 'tablets', localField: 'request.tabletId', foreignField: '_id', as: 'tablet' } },
        { $unwind: '$tablet' }
      ]),
      Tablet.find({ stock: { $lt: 20 } }).sort('stock').limit(10)
    ]);
    
    res.json({
      stats: {
        totalUsers,
        totalTablets: totalTableTablets,
        totalOrders,
        pendingRequests,
        monthlyRevenue: monthlyRevenue[0]?.total || 0
      },
      weeklyOrders,
      topMedicines,
      lowStockItems
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sales report by date range
// @route   GET /api/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { paymentStatus: 'paid' };
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const salesData = await Order.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalSales: { $sum: '$amount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    const totalRevenue = salesData.reduce((sum, day) => sum + day.totalSales, 0);
    const totalOrders = salesData.reduce((sum, day) => sum + day.orderCount, 0);
    
    res.json({
      salesData,
      summary: { totalRevenue, totalOrders, dateRange: { startDate, endDate } }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Medicine popularity report
// @route   GET /api/reports/popular-medicines
// @access  Private/Admin
exports.getPopularMedicines = async (req, res) => {
  try {
    const popularMedicines = await Request.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$tabletId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
      { $lookup: { from: 'tablets', localField: '_id', foreignField: '_id', as: 'tablet' } },
      { $unwind: '$tablet' }
    ]);
    
    res.json(popularMedicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    User activity report
// @route   GET /api/reports/user-activity
// @access  Private/Admin
exports.getUserActivity = async (req, res) => {
  try {
    const userActivity = await User.aggregate([
      {
        $lookup: {
          from: 'requests',
          localField: '_id',
          foreignField: 'userId',
          as: 'requests'
        }
      },
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'userId',
          as: 'orders'
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          createdAt: 1,
          requestCount: { $size: '$requests' },
          orderCount: { $size: '$orders' },
          totalSpent: { $sum: '$orders.amount' }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 50 }
    ]);
    
    res.json(userActivity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
