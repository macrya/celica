const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// @route   GET /api/polls/daily-competition
// @desc    Get today's top polls for daily competition
// @access  Public
router.get('/daily-competition', async (req, res) => {
  try {
    // Get polls created today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const polls = await Post.find({
      type: 'poll',
      isDeleted: false,
      createdAt: { $gte: today }
    })
      .populate('author', 'username avatar isVerified')
      .populate('zone', 'name slug icon color')
      .sort('-stats.interactionScore')
      .limit(20);

    // Calculate interaction scores
    polls.forEach(poll => poll.calculateInteractionScore());
    await Promise.all(polls.map(poll => poll.save()));

    // Re-sort by updated scores
    polls.sort((a, b) => b.stats.interactionScore - a.stats.interactionScore);

    res.json({
      success: true,
      count: polls.length,
      polls,
      resetTime: new Date(today.getTime() + 24 * 60 * 60 * 1000) // Midnight tomorrow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/polls/stats
// @desc    Get overall poll statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const totalPolls = await Post.countDocuments({ type: 'poll', isDeleted: false });
    const todayPolls = await Post.countDocuments({
      type: 'poll',
      isDeleted: false,
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
    });

    const totalVotesAgg = await Post.aggregate([
      { $match: { type: 'poll', isDeleted: false } },
      { $group: { _id: null, totalVotes: { $sum: '$stats.totalVotes' } } }
    ]);

    const totalVotes = totalVotesAgg.length > 0 ? totalVotesAgg[0].totalVotes : 0;

    res.json({
      success: true,
      stats: {
        totalPolls,
        todayPolls,
        totalVotes
      }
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
