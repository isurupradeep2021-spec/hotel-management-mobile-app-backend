const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room is required'],
    },
    checkInDate: {
      type: Date,
      required: [true, 'Check-in date is required'],
    },
    checkOutDate: {
      type: Date,
      required: [true, 'Check-out date is required'],
    },
    numberOfGuests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'Must have at least 1 guest'],
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'CheckedIn', 'CheckedOut', 'Cancelled'],
      default: 'Pending',
    },
    specialRequests: {
      type: String,
      trim: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded'],
      default: 'Unpaid',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Calculate total amount before saving
bookingSchema.pre('save', async function (next) {
  if (this.isModified('checkInDate') || this.isModified('checkOutDate') || this.isModified('roomId')) {
    const Room = mongoose.model('Room');
    const room = await Room.findById(this.roomId);
    if (room) {
      const days = Math.ceil((this.checkOutDate - this.checkInDate) / (1000 * 60 * 60 * 24));
      this.totalAmount = days * room.pricePerNight;
    }
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
