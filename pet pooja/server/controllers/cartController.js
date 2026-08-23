const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Food = require('../models/Food');

const calculateTotals = (cart) => {
  const subtotal = cart.items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const deliveryFee = subtotal > 500 || subtotal === 0 ? 0 : 40;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  cart.subtotal = subtotal;
  cart.deliveryFee = deliveryFee;
  cart.tax = tax;
  cart.total = total;

  return cart;
};

// ==========================================
// GET CART
// ==========================================
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      userId: req.user.id,
    }).populate({
      path: 'items.foodId',
      select: 'name image price discountPrice isVeg isAvailable',
    });

    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        items: [],
        subtotal: 0,
        deliveryFee: 0,
        tax: 0,
        total: 0,
      });
    }

    res.json({
      success: true,
      data: cart,
    });
  } catch (error) {
    console.error('Get cart error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// ADD TO CART / UPDATE QUANTITY
// POST /api/cart
// ==========================================
exports.addToCart = async (req, res) => {
  try {
    const { foodId, restaurantId, quantity = 1 } = req.body;

    // ------------------------------------------
    // PUT request = update existing item quantity
    // ------------------------------------------
    if (req.method === 'PUT') {
      const { itemId } = req.body;

      if (!itemId) {
        return res.status(400).json({
          success: false,
          message: 'Cart item ID is required',
        });
      }

      const cart = await Cart.findOne({
        userId: req.user.id,
      });

      if (!cart) {
        return res.status(404).json({
          success: false,
          message: 'Cart not found',
        });
      }

      const item = cart.items.id(itemId);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Cart item not found',
        });
      }

      const newQuantity = Number(quantity);

      if (newQuantity < 1) {
        item.deleteOne();
      } else {
        item.quantity = newQuantity;
      }

      calculateTotals(cart);

      await cart.save();

      const updatedCart = await Cart.findById(cart._id).populate({
        path: 'items.foodId',
        select: 'name image price discountPrice isVeg isAvailable',
      });

      return res.json({
        success: true,
        message: 'Cart updated successfully',
        data: updatedCart,
      });
    }

    // ------------------------------------------
    // POST = Add new food
    // ------------------------------------------

    if (!foodId) {
      return res.status(400).json({
        success: false,
        message: 'Food ID is required',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Food ID',
      });
    }

    if (
      restaurantId &&
      !mongoose.Types.ObjectId.isValid(restaurantId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Restaurant ID',
      });
    }

    const food = await Food.findById(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found',
      });
    }

    if (!food.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This food is currently unavailable',
      });
    }

    const qty = Math.max(1, Number(quantity) || 1);

    // Use discount price if available
    const itemPrice =
      food.discountPrice &&
      food.discountPrice < food.price
        ? food.discountPrice
        : food.price;

    let cart = await Cart.findOne({
      userId: req.user.id,
    });

    // ------------------------------------------
    // Create cart if it doesn't exist
    // ------------------------------------------
    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        restaurantId: restaurantId || food.restaurantId,
        items: [],
      });
    }

    // ------------------------------------------
    // If cart belongs to another restaurant,
    // clear it before adding the new restaurant's food
    // ------------------------------------------
    const currentRestaurantId = cart.restaurantId
      ? cart.restaurantId.toString()
      : null;

    const newRestaurantId = (
      restaurantId ||
      food.restaurantId
    )?.toString();

    if (
      currentRestaurantId &&
      newRestaurantId &&
      currentRestaurantId !== newRestaurantId
    ) {
      cart.items = [];
    }

    cart.restaurantId =
      restaurantId || food.restaurantId;

    // ------------------------------------------
    // Check whether food already exists
    // ------------------------------------------
    const existingItem = cart.items.find(
      (item) =>
        item.foodId.toString() === foodId.toString()
    );

    if (existingItem) {
      existingItem.quantity += qty;
      existingItem.price = itemPrice;
    } else {
      cart.items.push({
        foodId: food._id,
        quantity: qty,
        price: itemPrice,
      });
    }

    calculateTotals(cart);

    await cart.save();

    // Populate food information before returning
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.foodId',
      select: 'name image price discountPrice isVeg isAvailable',
    });

    res.status(200).json({
      success: true,
      message: 'Food added to cart successfully',
      data: updatedCart,
    });
  } catch (error) {
    console.error('Add to cart error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// REMOVE ITEM FROM CART
// DELETE /api/cart/:itemId
// ==========================================
exports.removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({
      userId: req.user.id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    item.deleteOne();

    calculateTotals(cart);

    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.foodId',
      select: 'name image price discountPrice isVeg isAvailable',
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: updatedCart,
    });
  } catch (error) {
    console.error('Remove from cart error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// CLEAR CART
// DELETE /api/cart/clear
// ==========================================
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      userId: req.user.id,
    });

    if (!cart) {
      return res.json({
        success: true,
        message: 'Cart already empty',
        data: null,
      });
    }

    cart.items = [];
    cart.restaurantId = undefined;
    cart.subtotal = 0;
    cart.deliveryFee = 0;
    cart.tax = 0;
    cart.total = 0;

    await cart.save();

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: cart,
    });
  } catch (error) {
    console.error('Clear cart error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};