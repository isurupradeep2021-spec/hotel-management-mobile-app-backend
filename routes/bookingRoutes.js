const express = require('express');
const router = express.Router();
const { createBooking, getAllBookings, getMyBookings, getBookingById, updateBookingStatus, cancelBooking } = require('../controllers/bookingController');
const { protect, adminOnly, staffOrAdmin } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyBookings);
router.get('/', protect, staffOrAdmin, getAllBookings);
router.get('/:id', protect, getBookingById);
router.post('/', protect, createBooking);
router.put('/:id/status', protect, staffOrAdmin, updateBookingStatus);
router.delete('/:id', protect, cancelBooking);

module.exports = router;
