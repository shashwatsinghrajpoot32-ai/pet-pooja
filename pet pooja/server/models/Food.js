const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a food name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  image: {
    type: String,
    default: 'no-photo.jpg'
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  discountPrice: {
    type: Number
  },
  rating: {
    type: Number,
    default: 0
  },
  isVeg: {
    type: Boolean,
    default: true
  },
  preparationTime: {
    type: Number // in minutes
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  ingredients: {
    type: [String]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Food', foodSchema);
