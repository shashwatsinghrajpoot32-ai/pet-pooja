const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: String,
  image: {
    type: String,
    required: true
  },
  offerText: String,
  buttonText: String,
  targetType: {
    type: String,
    enum: ['RESTAURANT', 'FOOD', 'OFFER', 'LINK', 'NONE'],
    default: 'NONE'
  },
  targetId: mongoose.Schema.Types.ObjectId,
  active: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 0
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Banner', bannerSchema);
