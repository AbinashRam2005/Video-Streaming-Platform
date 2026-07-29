const User = require('../models/User');
const Video = require('../models/Video');

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const videoCount = await Video.countDocuments({ uploader: user._id });
    res.json({ ...user.toObject(), videoCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { username, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (username) user.username = username;
    if (avatar) user.avatar = avatar;

    const updated = await user.save();
    res.json({
      _id: updated._id,
      username: updated.username,
      email: updated.email,
      avatar: updated.avatar,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users/subscribe/:channelId
const subscribe = async (req, res) => {
  try {
    const channelId = req.params.channelId;
    const userId = req.user._id;

    if (channelId === userId.toString()) {
      return res.status(400).json({ message: 'Cannot subscribe to yourself' });
    }

    const user = await User.findById(userId);
    const channel = await User.findById(channelId);

    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    const index = user.subscribedTo.indexOf(channelId);
    if (index === -1) {
      user.subscribedTo.push(channelId);
      channel.subscribers += 1;
    } else {
      user.subscribedTo.splice(index, 1);
      channel.subscribers = Math.max(0, channel.subscribers - 1);
    }

    await user.save();
    await channel.save();

    res.json({
      subscribed: index === -1,
      subscribers: channel.subscribers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/dashboard
const getDashboard = async (req, res) => {
  try {
    const videos = await Video.find({ uploader: req.user._id })
      .sort({ createdAt: -1 });

    const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
    const totalLikes = videos.reduce((sum, v) => sum + v.likes.length, 0);

    res.json({
      videos,
      stats: {
        totalVideos: videos.length,
        totalViews,
        totalLikes,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUserById, updateProfile, subscribe, getDashboard };
