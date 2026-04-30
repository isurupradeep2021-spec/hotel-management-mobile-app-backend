const express = require('express');
const router = express.Router();
const { createStaff, getAllStaff, getStaffById, updateStaff, deleteStaff } = require('../controllers/staffController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', protect, adminOnly, getAllStaff);
router.get('/:id', protect, adminOnly, getStaffById);
router.post('/', protect, adminOnly, upload.single('image'), createStaff);
router.put('/:id', protect, adminOnly, upload.single('image'), updateStaff);
router.delete('/:id', protect, adminOnly, deleteStaff);

module.exports = router;
