const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const Zone = require('../models/Zone');
const { protect } = require('../middleware/auth');
const { postValidation, validate } = require('../middleware/validators');

// @route   GET /api/posts
// @desc    Get all posts (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { zone, type, sort = 'recent', limit = 20, page = 1 } = req.query;

    const query = { isDeleted: false };

    if (zone) query.zone = zone;
    if (type) query.type = type;

    let sortOption = '-createdAt';
    if (sort === 'popular') sortOption = '-stats.interactionScore';
    if (sort === 'controversial') sortOption = '-stats.commentsCount';

    const posts = await Post.find(query)
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color')
      .sort(sortOption)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Post.countDocuments(query);

    res.json({
      success: true,
      count: posts.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/posts/feed
// @desc    Get personalized feed for user
// @access  Private
router.get('/feed', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { limit = 20, page = 1 } = req.query;

    // Get posts from user's zones and interests
    const posts = await Post.find({
      $or: [
        { zone: { $in: user.zones } },
        { tags: { $in: user.interests } }
      ],
      isDeleted: false
    })
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/posts/trending
// @desc    Get trending posts
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const posts = await Post.find({ isDeleted: false })
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color')
      .sort('-stats.interactionScore')
      .limit(10);

    res.json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/posts/:id
// @desc    Get single post
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar isVerified bio')
      .populate('zone', 'name slug icon color description')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username avatar isVerified'
        }
      });

    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Increment views
    post.stats.viewsCount += 1;
    await post.save();

    res.json({
      success: true,
      post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', protect, postValidation, validate, async (req, res) => {
  try {
    const { title, content, type, zone, images, pollOptions, pollSettings, tags } = req.body;

    // Verify zone exists
    const zoneExists = await Zone.findById(zone);
    if (!zoneExists) {
      return res.status(404).json({
        success: false,
        message: 'Zone not found'
      });
    }

    const postData = {
      title,
      content,
      type,
      zone,
      author: req.user.id,
      images: images || [],
      tags: tags || []
    };

    if (type === 'poll') {
      postData.pollOptions = pollOptions;
      postData.pollSettings = pollSettings;
    }

    const post = await Post.create(postData);

    // Update user and zone stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.postsCount': 1 }
    });

    await Zone.findByIdAndUpdate(zone, {
      $inc: { 'stats.postsCount': 1 }
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color');

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: populatedPost
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/posts/:id
// @desc    Update a post
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }

    const { title, content } = req.body;
    post.title = title || post.title;
    post.content = content || post.content;

    await post.save();

    res.json({
      success: true,
      message: 'Post updated successfully',
      post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    post.isDeleted = true;
    await post.save();

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/posts/:id/like
// @desc    Like a post
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if already liked
    if (post.likes.includes(req.user.id)) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== req.user.id);
      post.stats.likesCount -= 1;
    } else {
      // Like
      post.likes.push(req.user.id);
      post.stats.likesCount += 1;
    }

    post.calculateInteractionScore();
    await post.save();

    res.json({
      success: true,
      message: 'Post liked/unliked successfully',
      likesCount: post.stats.likesCount,
      isLiked: post.likes.includes(req.user.id)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/posts/:id/vote
// @desc    Vote on a poll
// @access  Private
router.post('/:id/vote', protect, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post || post.type !== 'poll') {
      return res.status(404).json({
        success: false,
        message: 'Poll not found'
      });
    }

    if (optionIndex < 0 || optionIndex >= post.pollOptions.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid option'
      });
    }

    // Check if user already voted
    const hasVoted = post.pollOptions.some(option =>
      option.votes.some(vote => vote.user.toString() === req.user.id)
    );

    if (hasVoted && !post.pollSettings.multipleVotes) {
      return res.status(400).json({
        success: false,
        message: 'You have already voted on this poll'
      });
    }

    // Add vote
    post.pollOptions[optionIndex].votes.push({ user: req.user.id });
    post.pollOptions[optionIndex].voteCount += 1;
    post.stats.totalVotes += 1;

    post.calculateInteractionScore();
    await post.save();

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
