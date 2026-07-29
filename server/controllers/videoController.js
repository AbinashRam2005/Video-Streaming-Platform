const path = require('path');
const fs = require('fs');
const Video = require('../models/Video');
const History = require('../models/History');

let ffmpeg;
try {
  ffmpeg = require('fluent-ffmpeg');
} catch (e) {
  console.warn('fluent-ffmpeg not available, thumbnail generation disabled');
}

// POST /api/videos/upload
const uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file uploaded' });
    }

    const { title, description, tags, category } = req.body;
    const videoUrl = `/uploads/${req.file.filename}`;
    let thumbnailUrl = '';

    // Attempt thumbnail generation with ffmpeg
    if (ffmpeg) {
      try {
        const thumbName = `thumb_${Date.now()}.png`;
        const thumbPath = path.join(__dirname, '..', 'uploads', thumbName);
        const videoPath = path.join(__dirname, '..', 'uploads', req.file.filename);

        await new Promise((resolve, reject) => {
          ffmpeg(videoPath)
            .screenshots({
              timestamps: ['00:00:02'],
              filename: thumbName,
              folder: path.join(__dirname, '..', 'uploads'),
              size: '320x240',
            })
            .on('end', resolve)
            .on('error', (err) => {
              console.warn('Thumbnail generation failed:', err.message);
              resolve(); // Don't fail the upload if thumbnail fails
            });
        });

        if (fs.existsSync(thumbPath)) {
          thumbnailUrl = `/uploads/${thumbName}`;
        }
      } catch (err) {
        console.warn('FFmpeg thumbnail error:', err.message);
      }
    }

    const video = await Video.create({
      title,
      description: description || '',
      videoUrl,
      thumbnailUrl,
      uploader: req.user._id,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      category: category || 'General',
    });

    const populated = await video.populate('uploader', 'username avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/videos
const getVideos = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    const query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (category && category !== 'All') {
      query.category = category;
    }

    const videos = await Video.find(query)
      .populate('uploader', 'username avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Video.countDocuments(query);

    res.json({
      videos,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/videos/:id
const getVideoById = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id).populate(
      'uploader',
      'username avatar subscribers'
    );

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Increment views
    video.views += 1;
    await video.save();

    res.json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/videos/:id
const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this video' });
    }

    // Delete video file
    const videoPath = path.join(__dirname, '..', video.videoUrl);
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    // Delete thumbnail
    if (video.thumbnailUrl) {
      const thumbPath = path.join(__dirname, '..', video.thumbnailUrl);
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }

    await Video.findByIdAndDelete(req.params.id);
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/videos/stream/:id
const streamVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const videoPath = path.join(__dirname, '..', video.videoUrl);
    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({ message: 'Video file not found' });
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      const file = fs.createReadStream(videoPath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4',
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      });
      fs.createReadStream(videoPath).pipe(res);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/videos/:id/like
const likeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const userId = req.user._id;

    // Remove from dislikes if present
    video.dislikes = video.dislikes.filter((id) => id.toString() !== userId.toString());

    // Toggle like
    const likeIndex = video.likes.findIndex((id) => id.toString() === userId.toString());
    if (likeIndex === -1) {
      video.likes.push(userId);
    } else {
      video.likes.splice(likeIndex, 1);
    }

    await video.save();
    res.json({ likes: video.likes.length, dislikes: video.dislikes.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/videos/recommended/:userId
const getRecommended = async (req, res) => {
  try {
    // Get user's watch history
    const history = await History.find({ user: req.params.userId })
      .sort({ watchedAt: -1 })
      .limit(10)
      .populate('video');

    // Get categories and tags from watched videos
    const watchedIds = history.map((h) => h.video?._id).filter(Boolean);
    const categories = [...new Set(history.map((h) => h.video?.category).filter(Boolean))];
    const tags = [...new Set(history.flatMap((h) => h.video?.tags || []))];

    const query = {
      _id: { $nin: watchedIds },
    };

    if (categories.length > 0 || tags.length > 0) {
      query.$or = [];
      if (categories.length > 0) query.$or.push({ category: { $in: categories } });
      if (tags.length > 0) query.$or.push({ tags: { $in: tags } });
    }

    let videos = await Video.find(query.$or ? query : {})
      .populate('uploader', 'username avatar')
      .sort({ views: -1, createdAt: -1 })
      .limit(12);

    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadVideo,
  getVideos,
  getVideoById,
  deleteVideo,
  streamVideo,
  likeVideo,
  getRecommended,
};
