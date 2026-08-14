const express = require('express');

const {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
} = require('../controllers/restaurantController');

const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.route('/')
  .get(getRestaurants)
  .post(
    protect,
    adminOnly,
    upload.single('image'),
    createRestaurant
  );

router.route('/:id')
  .get(getRestaurant)
  .put(
    protect,
    adminOnly,
    upload.single('image'),
    updateRestaurant
  )
  .delete(
    protect,
    adminOnly,
    deleteRestaurant
  );

module.exports = router;