const express = require('express');

const {
  getBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require('../controllers/bannerController');

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware');

const {
  upload,
} = require('../config/cloudinary');

const router = express.Router();

// =====================================================
// GET ALL BANNERS / CREATE BANNER
// =====================================================
router.route('/')
  .get(getBanners)
  .post(
    protect,
    adminOnly,
    upload.single('image'),
    createBanner
  );

// =====================================================
// GET / UPDATE / DELETE BANNER
// =====================================================
router.route('/:id')
  .get(getBanner)
  .put(
    protect,
    adminOnly,
    upload.single('image'),
    updateBanner
  )
  .delete(
    protect,
    adminOnly,
    deleteBanner
  );

module.exports = router;