const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a restaurant name'],
    trim: true,
  },
  image: {
    type: String,
    default: 'no-photo.jpg'
  },
  logo: {
    type: String,
    default: 'no-logo.jpg'
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  cuisine: {
    type: [String],
    required: [true, 'Please add cuisine types'],
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5'],
    default: 1
  },
  deliveryTime: {
    type: Number, // in minutes
    required: true
  },
  priceForTwo: {
    type: Number,
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    formattedAddress: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Reverse populate with virtuals for foods
restaurantSchema.virtual('foods', {
  ref: 'Food',
  localField: '_id',
  foreignField: 'restaurantId',
  justOne: false
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
