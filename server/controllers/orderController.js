const Order = require('../models/Order');
const Cart = require('../models/Cart');

exports.createOrder = async (req, res) => {
  try {
    // In a real scenario, this would validate prices from DB, not just trust req.body
    const order = await Order.create({ ...req.body, userId: req.user.id });
    
    // Clear user cart after order
    await Cart.findOneAndUpdate({ userId: req.user.id }, { items: [], subtotal: 0, total: 0 });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort('-createdAt');
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id, 
      { orderStatus: req.body.status }, 
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Emit socket event for real-time tracking
    req.io.emit('orderStatusUpdated', {
      orderId: order._id,
      status: order.orderStatus
    });

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
