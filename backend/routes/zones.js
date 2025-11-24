const express = require('express');
const router = express.Router();
const Zone = require('../models/Zone');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { zoneValidation, validate } = require('../middleware/validators');

// @route   GET /api/zones
// @desc    Get all zones
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { featured, search } = req.query;

    const query = {};
    if (featured) query.isFeatured = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const zones = await Zone.find(query)
      .populate('createdBy', 'username avatar')
      .sort('-stats.membersCount');

    res.json({
      success: true,
      count: zones.length,
      zones
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/zones/:slug
// @desc    Get single zone
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const zone = await Zone.findOne({ slug: req.params.slug })
      .populate('createdBy', 'username avatar isVerified')
      .populate('moderators', 'username avatar isVerified');

    if (!zone) {
      return res.status(404).json({
        success: false,
        message: 'Zone not found'
      });
    }

    res.json({
      success: true,
      zone
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/zones
// @desc    Create a new zone
// @access  Private
router.post('/', protect, zoneValidation, validate, async (req, res) => {
  try {
    const { name, description, icon, color, rules, tags } = req.body;

    // Check if zone already exists
    const zoneExists = await Zone.findOne({ name });
    if (zoneExists) {
      return res.status(400).json({
        success: false,
        message: 'Zone with this name already exists'
      });
    }

    const zone = await Zone.create({
      name,
      description,
      icon: icon || '',
      color: color || '#6C63FF',
      rules: rules || [],
      tags: tags || [],
      createdBy: req.user.id,
      members: [req.user.id],
      moderators: [req.user.id]
    });

    // Add zone to user's zones
    await User.findByIdAndUpdate(req.user.id, {
      $push: { zones: zone._id }
    });

    res.status(201).json({
      success: true,
      message: 'Zone created successfully',
      zone
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/zones/:id/join
// @desc    Join a zone
// @access  Private
router.post('/:id/join', protect, async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        message: 'Zone not found'
      });
    }

    // Check if already a member
    if (zone.members.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Already a member of this zone'
      });
    }

    zone.members.push(req.user.id);
    zone.stats.membersCount += 1;
    await zone.save();

    // Add zone to user's zones
    await User.findByIdAndUpdate(req.user.id, {
      $push: { zones: zone._id }
    });

    res.json({
      success: true,
      message: 'Joined zone successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/zones/:id/leave
// @desc    Leave a zone
// @access  Private
router.post('/:id/leave', protect, async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        message: 'Zone not found'
      });
    }

    zone.members = zone.members.filter(id => id.toString() !== req.user.id);
    zone.stats.membersCount -= 1;
    await zone.save();

    // Remove zone from user's zones
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { zones: zone._id }
    });

    res.json({
      success: true,
      message: 'Left zone successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/zones/:id/posts
// @desc    Get posts in a zone
// @access  Public
router.get('/:id/posts', async (req, res) => {
  try {
    const { sort = 'recent', limit = 20, page = 1 } = req.query;

    let sortOption = '-createdAt';
    if (sort === 'popular') sortOption = '-stats.interactionScore';

    const posts = await require('../models/Post').find({
      zone: req.params.id,
      isDeleted: false
    })
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color')
      .sort(sortOption)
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

module.exports = router;
