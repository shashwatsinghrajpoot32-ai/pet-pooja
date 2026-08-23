const Order = require('../models/Order');
const Cart = require('../models/Cart');

// =====================================================
// CREATE ORDER
// =====================================================
exports.createOrder = async (req, res) => {
  try {
    const order = await Order.create({
      ...req.body,
      userId: req.user.id,
    });

    // Clear user cart after successful order
    await Cart.findOneAndUpdate(
      { userId: req.user.id },
      {
        items: [],
        restaurantId: undefined,
        subtotal: 0,
        deliveryFee: 0,
        tax: 0,
        total: 0,
      }
    );

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error(
      'Create order error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET MY ORDERS
// For normal logged-in users
// =====================================================
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    })
      .populate({
        path: 'restaurantId',
        select: 'name',
      })
      .sort('-createdAt');

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error(
      'Get my orders error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET ALL ORDERS
// For Admin Dashboard
// =====================================================
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: 'userId',
        select: 'name email phone',
      })
      .populate({
        path: 'restaurantId',
        select: 'name',
      })
      .populate({
        path: 'items.foodId',
        select: 'name image price',
      })
      .sort('-createdAt');

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error(
      'Get all orders error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET SINGLE ORDER
// =====================================================
exports.getOrder = async (req, res) => {
  try {
    const order =
      await Order.findById(
        req.params.id
      )
        .populate({
          path: 'userId',
          select: 'name email phone',
        })
        .populate({
          path: 'restaurantId',
          select: 'name',
        })
        .populate({
          path: 'items.foodId',
          select: 'name image price',
        });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Normal user can only see their own order
    if (
      req.user.role !== 'ADMIN' &&
      order.userId?._id?.toString() !==
        req.user.id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error(
      'Get order error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// UPDATE ORDER STATUS
// Admin only route will protect this
// =====================================================
exports.updateOrderStatus = async (
  req,
  res
) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'PLACED',
      'CONFIRMED',
      'PREPARING',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED',
    ];

    if (
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status',
      });
    }

    const order =
      await Order.findByIdAndUpdate(
        req.params.id,
        {
          orderStatus: status,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Emit socket event if socket.io is available
    if (req.io) {
      req.io.emit(
        'orderStatusUpdated',
        {
          orderId: order._id,
          status: order.orderStatus,
        }
      );
    }

    res.json({
      success: true,
      message:
        'Order status updated successfully',
      data: order,
    });
  } catch (error) {
    console.error(
      'Update order status error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};