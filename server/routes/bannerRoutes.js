const express = require('express');
const { getBanners, createBanner } = require('../controllers/bannerController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getBanners)
  .post(protect, adminOnly, createBanner);

module.exports = router;
