const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['discussion', 'poll'],
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  zone: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zone',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters']
  },
  content: {
    type: String,
    required: [true, 'Please provide content'],
    maxlength: [5000, 'Content cannot exceed 5000 characters']
  },
  images: [{
    type: String
  }],
  // Poll-specific fields
  pollOptions: [{
    text: {
      type: String,
      required: function() { return this.type === 'poll'; }
    },
    description: String,
    votes: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      votedAt: {
        type: Date,
        default: Date.now
      }
    }],
    voteCount: {
      type: Number,
      default: 0
    }
  }],
  pollSettings: {
    multipleVotes: {
      type: Boolean,
      default: false
    },
    showResultsImmediately: {
      type: Boolean,
      default: true
    },
    allowComments: {
      type: Boolean,
      default: true
    },
    endsAt: Date
  },
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  shares: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  stats: {
    viewsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
    totalVotes: { type: Number, default: 0 },
    interactionScore: { type: Number, default: 0 }
  },
  isReported: {
    type: Boolean,
    default: false
  },
  reports: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  tags: [String]
}, {
  timestamps: true
});

// Calculate interaction score for daily competition
postSchema.methods.calculateInteractionScore = function() {
  const ageInHours = (Date.now() - this.createdAt) / (1000 * 60 * 60);
  const recencyFactor = Math.max(0, 24 - ageInHours) / 24;

  this.stats.interactionScore = (
    (this.stats.totalVotes * 2) +
    (this.stats.commentsCount * 3) +
    (this.stats.likesCount * 1) +
    (this.stats.sharesCount * 4)
  ) * recencyFactor;

  return this.stats.interactionScore;
};

// Index for better query performance
postSchema.index({ zone: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ 'stats.interactionScore': -1 });

module.exports = mongoose.model('Post', postSchema);
