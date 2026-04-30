const Booking = require('../models/Booking');
const Room = require('../models/Room');

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests } = req.body;

    if (new Date(checkInDate) >= new Date(checkOutDate)) {
      return res.status(400).json({ success: false, message: 'Check-out must be after check-in' });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (room.availabilityStatus !== 'Available') {
      return res.status(400).json({ success: false, message: 'Room is not available' });
    }
    if (numberOfGuests > room.capacity) {
      return res.status(400).json({ success: false, message: `Room capacity is ${room.capacity}` });
    }

    // Check for conflicting bookings
    const conflict = await Booking.findOne({
      roomId,
      status: { $in: ['Approved', 'CheckedIn'] },
      $or: [
        { checkInDate: { $lt: new Date(checkOutDate) }, checkOutDate: { $gt: new Date(checkInDate) } },
      ],
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'Room already booked for these dates' });
    }

    const days = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24));
    const totalAmount = days * room.pricePerNight;

    const booking = await Booking.create({
      userId: req.user._id,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      specialRequests,
      totalAmount,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight image');

    res.status(201).json({ success: true, message: 'Booking request created', booking: populatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
// @access  Admin
const getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight image')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('roomId', 'roomNumber roomType pricePerNight image')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('roomId', 'roomNumber roomType pricePerNight image amenities');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (req.user.role !== 'admin' && booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve or reject booking
// @route   PUT /api/bookings/:id/status
// @access  Admin
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Approved', 'Rejected', 'CheckedIn', 'CheckedOut', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, approvedBy: req.user._id, approvedAt: new Date() },
      { new: true }
    ).populate('roomId', 'roomNumber');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Update room status when checked in/out
    if (status === 'CheckedIn') {
      await Room.findByIdAndUpdate(booking.roomId._id, { availabilityStatus: 'Occupied' });
    } else if (status === 'CheckedOut' || status === 'Cancelled') {
      await Room.findByIdAndUpdate(booking.roomId._id, { availabilityStatus: 'Available' });
    }

    res.json({ success: true, message: `Booking ${status}`, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking (by user)
// @route   DELETE /api/bookings/:id
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (['CheckedIn', 'CheckedOut'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel active/completed booking' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createBooking, getAllBookings, getMyBookings, getBookingById, updateBookingStatus, cancelBooking };
