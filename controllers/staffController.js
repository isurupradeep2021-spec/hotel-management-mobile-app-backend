const Staff = require('../models/Staff');

const createStaff = async (req, res) => {
  try {
    const { employeeId, name, email, phone, department, position, salary, joiningDate, shift } = req.body;

    const existing = await Staff.findOne({ $or: [{ employeeId }, { email }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Employee ID or email already exists' });
    }

    const image = req.file ? req.file.path : '';

    const staff = await Staff.create({
      employeeId, name, email, phone, department, position, salary, joiningDate, shift, image,
    });

    res.status(201).json({ success: true, message: 'Staff created successfully', staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllStaff = async (req, res) => {
  try {
    const { department, status } = req.query;
    const query = {};
    if (department) query.department = department;
    if (status) query.status = status;

    const staff = await Staff.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: staff.length, staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateStaff = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) updateData.image = req.file.path;

    const staff = await Staff.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });

    res.json({ success: true, message: 'Staff updated', staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, message: 'Staff deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createStaff, getAllStaff, getStaffById, updateStaff, deleteStaff };
