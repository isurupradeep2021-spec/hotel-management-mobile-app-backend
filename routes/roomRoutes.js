const express = require('express');
const router = express.Router();
const { createRoom, getAllRooms, getRoomById, updateRoom, deleteRoom, updateRoomStatus } = require('../controllers/roomController');
const { protect, adminOnly, staffOrAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', getAllRooms);
router.get('/:id', getRoomById);
router.post('/', protect, adminOnly, upload.single('image'), createRoom);
router.put('/:id', protect, adminOnly, upload.single('image'), updateRoom);
router.delete('/:id', protect, adminOnly, deleteRoom);
router.patch('/:id/status', protect, staffOrAdmin, updateRoomStatus);

module.exports = router;
