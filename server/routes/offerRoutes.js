const express = require('express');
const { getOffers, createOffer } = require('../controllers/offerController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getOffers)
  .post(protect, adminOnly, createOffer);

module.exports = router;
