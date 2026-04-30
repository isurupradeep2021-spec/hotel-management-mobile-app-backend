const express = require('express');
const router = express.Router();
const { createPayment, getAllPayments, getMyPayments, getPaymentById, refundPayment } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyPayments);
router.get('/', protect, adminOnly, getAllPayments);
router.get('/:id', protect, getPaymentById);
router.post('/', protect, createPayment);
router.put('/:id/refund', protect, adminOnly, refundPayment);

module.exports = router;
