const Room = require('../models/Room');

// @desc    Create room
// @route   POST /api/rooms
// @access  Admin
const createRoom = async (req, res) => {
  try {
    const { roomNumber, roomType, pricePerNight, capacity, floor, description, amenities } = req.body;

    const existing = await Room.findOne({ roomNumber });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Room number already exists' });
    }

    const image = req.file ? req.file.path : '';

    const room = await Room.create({
      roomNumber,
      roomType,
      pricePerNight,
      capacity,
      floor,
      description,
      amenities: amenities ? amenities.split(',').map((a) => a.trim()) : [],
      image,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Room created successfully', room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
const getAllRooms = async (req, res) => {
  try {
    const { type, status, minPrice, maxPrice } = req.query;
    const query = {};

    if (type) query.roomType = type;
    if (status) query.availabilityStatus = status;
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }

    const rooms = await Room.find(query).populate('createdBy', 'name email').sort({ createdAt: -1 });

    res.json({ success: true, count: rooms.length, rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('createdBy', 'name email');

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Admin
const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const updateData = { ...req.body };
    if (req.file) updateData.image = req.file.path;
    if (updateData.amenities && typeof updateData.amenities === 'string') {
      updateData.amenities = updateData.amenities.split(',').map((a) => a.trim());
    }

    const updatedRoom = await Room.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Room updated successfully', room: updatedRoom });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Admin
const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    await Room.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update room availability
// @route   PATCH /api/rooms/:id/status
// @access  Admin/Staff
const updateRoomStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Available', 'Occupied', 'Maintenance', 'Reserved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { availabilityStatus: status },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    res.json({ success: true, message: 'Room status updated', room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createRoom, getAllRooms, getRoomById, updateRoom, deleteRoom, updateRoomStatus };
