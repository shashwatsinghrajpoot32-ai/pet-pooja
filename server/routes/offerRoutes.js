const express = require('express');

const {
  getOffers,
  getOffer,
  createOffer,
  updateOffer,
  deleteOffer,
} = require('../controllers/offerController');

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware');

const {
  upload,
} = require('../config/cloudinary');

const router = express.Router();

// =====================================================
// GET OFFERS / CREATE OFFER
// =====================================================
router.route('/')
  .get(getOffers)
  .post(
    protect,
    adminOnly,
    upload.single('image'),
    createOffer
  );

// =====================================================
// GET / UPDATE / DELETE OFFER
// =====================================================
router.route('/:id')
  .get(getOffer)
  .put(
    protect,
    adminOnly,
    upload.single('image'),
    updateOffer
  )
  .delete(
    protect,
    adminOnly,
    deleteOffer
  );

module.exports = router;