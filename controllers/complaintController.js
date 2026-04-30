const Complaint = require('../models/Complaint');

const createComplaint = async (req, res) => {
  try {
    const { roomId, title, description, category, priority } = req.body;
    const image = req.file ? req.file.path : '';

    const complaint = await Complaint.create({
      userId: req.user._id,
      roomId,
      title,
      description,
      category,
      priority: priority || 'Medium',
      image,
    });

    res.status(201).json({ success: true, message: 'Complaint submitted', complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const complaints = await Complaint.find(query)
      .populate('userId', 'name email')
      .populate('roomId', 'roomNumber')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.user._id })
      .populate('roomId', 'roomNumber')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('roomId', 'roomNumber')
      .populate('assignedTo', 'name department');

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status, resolutionNote, assignedTo } = req.body;
    const updateData = { status };

    if (resolutionNote) updateData.resolutionNote = resolutionNote;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (status === 'Resolved') updateData.resolvedAt = new Date();

    const complaint = await Complaint.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    res.json({ success: true, message: 'Complaint updated', complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createComplaint, getAllComplaints, getMyComplaints, getComplaintById, updateComplaintStatus, deleteComplaint };
