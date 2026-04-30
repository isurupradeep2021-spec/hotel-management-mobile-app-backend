const express = require('express');
const router = express.Router();
const { checkInVisitor, getAllVisitors, getVisitorById, checkOutVisitor, updateVisitor, deleteVisitor } = require('../controllers/visitorController');
const { protect, staffOrAdmin, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', protect, staffOrAdmin, getAllVisitors);
router.get('/:id', protect, staffOrAdmin, getVisitorById);
router.post('/', protect, staffOrAdmin, upload.single('photo'), checkInVisitor);
router.put('/:id/checkout', protect, staffOrAdmin, checkOutVisitor);
router.put('/:id', protect, staffOrAdmin, upload.single('photo'), updateVisitor);
router.delete('/:id', protect, adminOnly, deleteVisitor);

module.exports = router;
