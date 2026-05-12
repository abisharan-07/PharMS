const Request = require('../models/Request');
const Order = require('../models/Order');
const Tablet = require('../models/Tablet');
const User = require('../models/User');
const { sendEmail } = require('../services/notificationService');

const savePrescriptionFile = (file) => {
  if (!file) return null;
  return `/uploads/prescriptions/${file.filename}`;
};

// @desc    Submit request (with prescription upload)
// @route   POST /api/requests
// @access  Private
exports.submitRequest = async (req, res) => {
  try {
    const { tabletId, nic } = req.body;
    const tablet = await Tablet.findById(tabletId);
    
    if (!tablet) {
      return res.status(404).json({ message: 'Tablet not found' });
    }
    
    if (tablet.prescriptionRequired && !req.file) {
      return res.status(400).json({ message: 'Prescription file is required for this medicine' });
    }

    const prescriptionUrl = tablet.prescriptionRequired
      ? await savePrescriptionFile(req.file)
      : null;
    
    const request = new Request({
      userId: req.user.id,
      tabletId,
      prescriptionFile: prescriptionUrl,
      nic,
      status: tablet.prescriptionRequired ? 'pending' : 'approved'
    });
    
    await request.save();
    
    // Send notification to admin
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await sendEmail(admin.email, 'New Medicine Request', `A new request for ${tablet.name} has been submitted.`);
    }
    
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's requests
// @route   GET /api/requests/user
// @access  Private
exports.getUserRequests = async (req, res) => {
  try {
    const requests = await Request.find({ userId: req.user.id })
      .populate('tabletId')
      .sort('-createdAt');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all requests (Admin only)
// @route   GET /api/requests
// @access  Private/Admin
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('userId', 'name email')
      .populate('tabletId')
      .sort('-createdAt');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update request status (Admin only)
// @route   PUT /api/requests/:id/status
// @access  Private/Admin
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, adminRemarks } = req.body;
    const request = await Request.findById(req.params.id).populate('userId').populate('tabletId');
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;
    request.adminRemarks = adminRemarks;
    await request.save();
    
    // If approved, create order
    if (status === 'approved') {
      const existingOrder = await Order.findOne({ requestId: request._id });
      if (!existingOrder) {
        const order = new Order({
          requestId: request._id,
          userId: request.userId._id,
          amount: request.tabletId.price,
          trackingUpdates: [{
            status: 'confirmed',
            timestamp: new Date(),
            location: 'Order confirmed'
          }]
        });
        await order.save();
      }
      
      await sendEmail(request.userId.email, 'Request Approved', `Your request for ${request.tabletId.name} has been approved. Please proceed to payment.`);
    } else if (status === 'rejected') {
      await sendEmail(request.userId.email, 'Request Rejected', `Your request for ${request.tabletId.name} has been rejected. Reason: ${adminRemarks || 'Invalid prescription or NIC'}`);
    }
    
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
