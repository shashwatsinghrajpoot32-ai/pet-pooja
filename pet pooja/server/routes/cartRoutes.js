const express = require('express');

const {
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// =====================================================
// GET CART / ADD TO CART / UPDATE QUANTITY
// =====================================================
router.route('/')
  .get(protect, getCart)
  .post(protect, addToCart)
  .put(protect, addToCart);

// =====================================================
// CLEAR CART
// =====================================================
router.delete(
  '/clear',
  protect,
  clearCart
);

// =====================================================
// REMOVE SINGLE CART ITEM
// =====================================================
router.delete(
  '/:itemId',
  protect,
  removeFromCart
);

module.exports = router;