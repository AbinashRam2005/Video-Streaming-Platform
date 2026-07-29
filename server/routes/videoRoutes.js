const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  uploadVideo,
  getVideos,
  getVideoById,
  deleteVideo,
  streamVideo,
  likeVideo,
  getRecommended,
} = require('../controllers/videoController');
const { protect } = require('../middleware/authMiddleware');
const Comment = require('../models/Comment');

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /mp4|mkv|avi|mov|webm/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype) || file.mimetype.startsWith('video/');
  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error('Only video files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
});

// Video CRUD
router.post('/upload', protect, upload.single('video'), uploadVideo);
router.get('/', getVideos);
router.get('/recommended/:userId', getRecommended);
router.get('/stream/:id', streamVideo);
router.get('/:id', getVideoById);
router.delete('/:id', protect, deleteVideo);
router.post('/:id/like', protect, likeVideo);

// Comments
router.post('/comments', protect, async (req, res) => {
  try {
    const { text, videoId } = req.body;
    const comment = await Comment.create({
      text,
      video: videoId,
      user: req.user._id,
    });
    const populated = await comment.populate('user', 'username avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/comments/:videoId', async (req, res) => {
  try {
    const comments = await Comment.find({ video: req.params.videoId })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
