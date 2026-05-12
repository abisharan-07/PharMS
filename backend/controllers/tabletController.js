const Tablet = require('../models/Tablet');

const getTabletImageUrl = (file) => {
  if (!file) return null;
  const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${backendUrl}/uploads/tablets/${file.filename}`;
};

const buildTabletPayload = (body, file) => {
  const payload = {
    ...body,
    price: Number(body.price),
    stock: Number(body.stock),
    prescriptionRequired: body.prescriptionRequired === true || body.prescriptionRequired === 'true'
  };

  const imageUrl = getTabletImageUrl(file);
  if (imageUrl) {
    payload.imageUrl = imageUrl;
  }

  return payload;
};

// @desc    Get all tablets (with search & filter)
// @route   GET /api/tablets
// @access  Public
exports.getTablets = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, prescription } = req.query;
    let filter = {};
    
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (prescription) {
      filter.prescriptionRequired = prescription === 'true';
    }
    
    const tablets = await Tablet.find(filter);
    res.json(tablets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single tablet
// @route   GET /api/tablets/:id
// @access  Public
exports.getTabletById = async (req, res) => {
  try {
    const tablet = await Tablet.findById(req.params.id);
    if (!tablet) {
      return res.status(404).json({ message: 'Tablet not found' });
    }
    res.json(tablet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create tablet (Admin only)
// @route   POST /api/tablets
// @access  Private/Admin
exports.createTablet = async (req, res) => {
  try {
    const payload = buildTabletPayload(req.body, req.file);
    const tablet = new Tablet(payload);
    await tablet.save();
    res.status(201).json(tablet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update tablet (Admin only)
// @route   PUT /api/tablets/:id
// @access  Private/Admin
exports.updateTablet = async (req, res) => {
  try {
    const payload = buildTabletPayload(req.body, req.file);
    const tablet = await Tablet.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!tablet) {
      return res.status(404).json({ message: 'Tablet not found' });
    }
    res.json(tablet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete tablet (Admin only)
// @route   DELETE /api/tablets/:id
// @access  Private/Admin
exports.deleteTablet = async (req, res) => {
  try {
    await Tablet.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tablet deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
