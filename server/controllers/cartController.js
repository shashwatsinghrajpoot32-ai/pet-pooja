const Cart = require('../models/Cart');

exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate('items.foodId');
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addToCart = async (req, res) => {
  // Logic to add to cart
  res.json({ success: true, message: 'Added to cart' });
};

exports.removeFromCart = async (req, res) => {
  // Logic to remove from cart
  res.json({ success: true, message: 'Removed from cart' });
};
