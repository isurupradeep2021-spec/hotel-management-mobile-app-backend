const Visitor = require('../models/Visitor');

const checkInVisitor = async (req, res) => {
  try {
    const { visitorName, phone, email, nationalId, purpose, hostName, hostUserId, roomId, vehicleNumber } = req.body;
    const photo = req.file ? req.file.path : '';
    const badgeNumber = `VIS-${Date.now()}`;

    const visitor = await Visitor.create({
      visitorName, phone, email, nationalId, purpose, hostName, hostUserId, roomId,
      vehicleNumber, photo, badgeNumber, registeredBy: req.user._id,
    });

    const populated = await Visitor.findById(visitor._id)
      .populate('roomId', 'roomNumber')
      .populate('registeredBy', 'name');

    res.status(201).json({ success: true, message: 'Visitor checked in', visitor: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllVisitors = async (req, res) => {
  try {
    const { status, date } = req.query;
    const query = {};
    if (status) query.status = status;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.checkInTime = { $gte: start, $lte: end };
    }

    const visitors = await Visitor.find(query)
      .populate('roomId', 'roomNumber')
      .populate('registeredBy', 'name')
      .sort({ checkInTime: -1 });

    res.json({ success: true, count: visitors.length, visitors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVisitorById = async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id)
      .populate('roomId', 'roomNumber floor')
      .populate('hostUserId', 'name email')
      .populate('registeredBy', 'name');

    if (!visitor) return res.status(404).json({ success: false, message: 'Visitor not found' });
    res.json({ success: true, visitor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const checkOutVisitor = async (req, res) => {
  try {
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      { status: 'Checked Out', checkOutTime: new Date() },
      { new: true }
    );

    if (!visitor) return res.status(404).json({ success: false, message: 'Visitor not found' });

    res.json({ success: true, message: 'Visitor checked out', visitor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateVisitor = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) updateData.photo = req.file.path;

    const visitor = await Visitor.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!visitor) return res.status(404).json({ success: false, message: 'Visitor not found' });

    res.json({ success: true, message: 'Visitor updated', visitor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteVisitor = async (req, res) => {
  try {
    const visitor = await Visitor.findByIdAndDelete(req.params.id);
    if (!visitor) return res.status(404).json({ success: false, message: 'Visitor not found' });
    res.json({ success: true, message: 'Visitor record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { checkInVisitor, getAllVisitors, getVisitorById, checkOutVisitor, updateVisitor, deleteVisitor };
