const express = require('express');
const router = express.Router();
const { createComplaint, getAllComplaints, getMyComplaints, getComplaintById, updateComplaintStatus, deleteComplaint } = require('../controllers/complaintController');
const { protect, adminOnly, staffOrAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/my', protect, getMyComplaints);
router.get('/', protect, staffOrAdmin, getAllComplaints);
router.get('/:id', protect, getComplaintById);
router.post('/', protect, upload.single('image'), createComplaint);
router.put('/:id/status', protect, staffOrAdmin, updateComplaintStatus);
router.delete('/:id', protect, deleteComplaint);

module.exports = router;
