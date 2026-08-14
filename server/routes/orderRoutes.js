const express = require('express');

const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
} = require('../controllers/orderController');

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware');

const router = express.Router();

// =====================================================
// CREATE ORDER
// =====================================================
router.post(
  '/',
  protect,
  createOrder
);

// =====================================================
// GET ALL ORDERS - ADMIN
// IMPORTANT: Keep /all before /:id
// =====================================================
router.get(
  '/all',
  protect,
  adminOnly,
  getAllOrders
);

// =====================================================
// GET MY ORDERS - LOGGED-IN USER
// =====================================================
router.get(
  '/',
  protect,
  getMyOrders
);

// =====================================================
// UPDATE ORDER STATUS - ADMIN
// =====================================================
router.put(
  '/:id/status',
  protect,
  adminOnly,
  updateOrderStatus
);

// =====================================================
// GET SINGLE ORDER
// =====================================================
router.get(
  '/:id',
  protect,
  getOrder
);

module.exports = router;