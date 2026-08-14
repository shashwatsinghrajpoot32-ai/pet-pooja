const mongoose = require('mongoose');
const Food = require('../models/Food');
const { uploadToCloudinary } = require('../config/cloudinary');


// ==========================================
// GET ALL FOODS
// ==========================================
exports.getFoods = async (req, res) => {
  try {
    let query;

    if (req.query.restaurantId) {
      query = Food.find({
        restaurantId: req.query.restaurantId,
      })
        .populate({
          path: 'restaurantId',
          select: 'name',
        })
        .populate({
          path: 'category',
          select: 'name',
        });
    } else {
      query = Food.find()
        .populate({
          path: 'restaurantId',
          select: 'name',
        })
        .populate({
          path: 'category',
          select: 'name',
        });
    }

    const foods = await query.sort({ createdAt: -1 });

    res.json({
      success: true,
      count: foods.length,
      data: foods,
    });
  } catch (error) {
    console.error('Get foods error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// GET SINGLE FOOD
// ==========================================
exports.getFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id)
      .populate({
        path: 'restaurantId',
        select: 'name description',
      })
      .populate({
        path: 'category',
        select: 'name',
      });

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found',
      });
    }

    res.json({
      success: true,
      data: food,
    });
  } catch (error) {
    console.error('Get food error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// CREATE FOOD
// ==========================================
exports.createFood = async (req, res) => {
  try {
    console.log('Create food body:', req.body);
    console.log('Create food file:', req.file ? req.file.originalname : 'No file');

    const {
      restaurantId,
      name,
      description,
      category,
      price,
      discountPrice,
      rating,
      isVeg,
      preparationTime,
      isAvailable,
      ingredients,
    } = req.body;


    // ------------------------------
    // Required field validation
    // ------------------------------
    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID is required',
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Food name is required',
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Food description is required',
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Food category is required',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Restaurant ID',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Category ID',
      });
    }

    if (price === undefined || price === '') {
      return res.status(400).json({
        success: false,
        message: 'Price is required',
      });
    }


    // ------------------------------
    // Upload image to Cloudinary
    // ------------------------------
    let imageUrl = 'no-photo.jpg';

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'foods'
      );

      imageUrl = result.secure_url;
    }


    // ------------------------------
    // Prepare food data
    // ------------------------------
    const foodData = {
      restaurantId,
      name: name.trim(),
      description: description.trim(),
      category,
      price: Number(price),
      image: imageUrl,
      isVeg: isVeg === undefined ? true : isVeg === 'true' || isVeg === true,
      isAvailable:
        isAvailable === undefined
          ? true
          : isAvailable === 'true' || isAvailable === true,
    };


    if (discountPrice !== undefined && discountPrice !== '') {
      foodData.discountPrice = Number(discountPrice);
    }

    if (rating !== undefined && rating !== '') {
      foodData.rating = Number(rating);
    }

    if (preparationTime !== undefined && preparationTime !== '') {
      foodData.preparationTime = Number(preparationTime);
    }

    if (ingredients) {
      try {
        foodData.ingredients =
          typeof ingredients === 'string'
            ? JSON.parse(ingredients)
            : ingredients;
      } catch {
        foodData.ingredients = [ingredients];
      }
    }


    // ------------------------------
    // Create food
    // ------------------------------
    const food = await Food.create(foodData);

    const populatedFood = await Food.findById(food._id)
      .populate({
        path: 'restaurantId',
        select: 'name',
      })
      .populate({
        path: 'category',
        select: 'name',
      });

    res.status(201).json({
      success: true,
      message: 'Food created successfully',
      data: populatedFood,
    });

  } catch (error) {
    console.error('Create food error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// UPDATE FOOD
// ==========================================
exports.updateFood = async (req, res) => {
  try {
    console.log('Update food body:', req.body);
    console.log('Update food file:', req.file ? req.file.originalname : 'No file');

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found',
      });
    }


    // ------------------------------
    // Validate restaurant ID
    // ------------------------------
    if (req.body.restaurantId) {
      if (!mongoose.Types.ObjectId.isValid(req.body.restaurantId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Restaurant ID',
        });
      }

      food.restaurantId = req.body.restaurantId;
    }


    // ------------------------------
    // Validate category
    // ------------------------------
    if (req.body.category) {
      if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Category ID',
        });
      }

      food.category = req.body.category;
    }


    // ------------------------------
    // Normal fields
    // ------------------------------
    if (req.body.name !== undefined) {
      food.name = req.body.name.trim();
    }

    if (req.body.description !== undefined) {
      food.description = req.body.description.trim();
    }

    if (req.body.price !== undefined && req.body.price !== '') {
      food.price = Number(req.body.price);
    }

    if (
      req.body.discountPrice !== undefined &&
      req.body.discountPrice !== ''
    ) {
      food.discountPrice = Number(req.body.discountPrice);
    }

    if (req.body.rating !== undefined && req.body.rating !== '') {
      food.rating = Number(req.body.rating);
    }

    if (
      req.body.preparationTime !== undefined &&
      req.body.preparationTime !== ''
    ) {
      food.preparationTime = Number(req.body.preparationTime);
    }

    if (req.body.isVeg !== undefined) {
      food.isVeg =
        req.body.isVeg === 'true' || req.body.isVeg === true;
    }

    if (req.body.isAvailable !== undefined) {
      food.isAvailable =
        req.body.isAvailable === 'true' || req.body.isAvailable === true;
    }


    // ------------------------------
    // Ingredients
    // ------------------------------
    if (req.body.ingredients) {
      try {
        food.ingredients =
          typeof req.body.ingredients === 'string'
            ? JSON.parse(req.body.ingredients)
            : req.body.ingredients;
      } catch {
        food.ingredients = [req.body.ingredients];
      }
    }


    // ------------------------------
    // New image upload
    // ------------------------------
    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'foods'
      );

      food.image = result.secure_url;
    }


    // ------------------------------
    // Save
    // ------------------------------
    await food.save();

    const populatedFood = await Food.findById(food._id)
      .populate({
        path: 'restaurantId',
        select: 'name',
      })
      .populate({
        path: 'category',
        select: 'name',
      });

    res.json({
      success: true,
      message: 'Food updated successfully',
      data: populatedFood,
    });

  } catch (error) {
    console.error('Update food error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// DELETE FOOD
// ==========================================
exports.deleteFood = async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found',
      });
    }

    res.json({
      success: true,
      message: 'Food deleted successfully',
      data: {},
    });

  } catch (error) {
    console.error('Delete food error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};