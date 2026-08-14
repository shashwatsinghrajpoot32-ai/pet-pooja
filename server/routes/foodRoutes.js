const express = require('express');

const {
  getFoods,
  getFood,
  createFood,
  updateFood,
  deleteFood,
} = require('../controllers/foodController');

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware');

const {
  upload,
} = require('../config/cloudinary');

const router = express.Router({ mergeParams: true });


// ===============================
// GET ALL FOODS / CREATE FOOD
// ===============================
router.route('/')
  .get(getFoods)
  .post(
    protect,
    adminOnly,
    upload.single('image'),
    createFood
  );


// ===============================
// GET / UPDATE / DELETE FOOD
// ===============================
router.route('/:id')
  .get(getFood)
  .put(
    protect,
    adminOnly,
    upload.single('image'),
    updateFood
  )
  .delete(
    protect,
    adminOnly,
    deleteFood
  );

module.exports = router;