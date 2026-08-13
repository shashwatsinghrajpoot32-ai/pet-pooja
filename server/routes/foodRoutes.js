const express = require('express');
const { getFoods, getFood, createFood, updateFood, deleteFood } = require('../controllers/foodController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getFoods)
  .post(protect, adminOnly, createFood);

router.route('/:id')
  .get(getFood)
  .put(protect, adminOnly, updateFood)
  .delete(protect, adminOnly, deleteFood);

module.exports = router;
