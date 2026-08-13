const express = require('express');
const { getRestaurants, getRestaurant, createRestaurant, updateRestaurant, deleteRestaurant } = require('../controllers/restaurantController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getRestaurants)
  .post(protect, adminOnly, createRestaurant);

router.route('/:id')
  .get(getRestaurant)
  .put(protect, adminOnly, updateRestaurant)
  .delete(protect, adminOnly, deleteRestaurant);

module.exports = router;
