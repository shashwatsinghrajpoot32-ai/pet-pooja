const express = require('express');
const { getCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.route('/')
  .get(getCategories)
  .post(protect, adminOnly, upload.single('image'), createCategory);

router.route('/:id')
  .get(getCategory)
  .put(protect, adminOnly, upload.single('image'), updateCategory)
  .delete(protect, adminOnly, deleteCategory);

module.exports = router;
