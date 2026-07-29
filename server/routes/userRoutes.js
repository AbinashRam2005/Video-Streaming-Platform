const express = require('express');
const router = express.Router();
const {
  getUserById,
  updateProfile,
  subscribe,
  getDashboard,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, getDashboard);
router.put('/profile', protect, updateProfile);
router.post('/subscribe/:channelId', protect, subscribe);
router.get('/:id', getUserById);

module.exports = router;
