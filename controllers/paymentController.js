const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const crypto = require('crypto');

const createPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod, description } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const transactionId = crypto.randomBytes(16).toString('hex').toUpperCase();

    const payment = await Payment.create({
      bookingId,
      userId: req.user._id,
      amount,
      paymentMethod,
      transactionId,
      description,
      status: 'Completed',
      processedBy: req.user._id,
    });

    // Update booking payment status
    await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'Paid' });

    const populated = await Payment.findById(payment._id)
      .populate('bookingId', 'checkInDate checkOutDate totalAmount')
      .populate('userId', 'name email');

    res.status(201).json({ success: true, message: 'Payment recorded', payment: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllPayments = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const payments = await Payment.find(query)
      .populate('userId', 'name email')
      .populate('bookingId', 'checkInDate checkOutDate')
      .sort({ createdAt: -1 });

    const total = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({ success: true, count: payments.length, totalRevenue: total, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('bookingId', 'checkInDate checkOutDate roomId')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('bookingId');

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const refundPayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { status: 'Refunded' },
      { new: true }
    );

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    await Booking.findByIdAndUpdate(payment.bookingId, { paymentStatus: 'Refunded' });

    res.json({ success: true, message: 'Payment refunded', payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createPayment, getAllPayments, getMyPayments, getPaymentById, refundPayment };
