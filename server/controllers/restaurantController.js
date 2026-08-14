const Restaurant = require('../models/Restaurant');
const { uploadToCloudinary } = require('../config/cloudinary');

// ==========================================
// GET ALL RESTAURANTS
// ==========================================
exports.getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find()
      .populate('foods');

    res.json({
      success: true,
      data: restaurants,
      count: restaurants.length,
    });
  } catch (error) {
    console.error(
      'Get restaurants error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// GET SINGLE RESTAURANT
// ==========================================
exports.getRestaurant = async (req, res) => {
  try {
    const restaurant =
      await Restaurant.findById(
        req.params.id
      ).populate('foods');

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    res.json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    console.error(
      'Get restaurant error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// CREATE RESTAURANT
// ==========================================
exports.createRestaurant = async (
  req,
  res
) => {
  try {
    const {
      name,
      description,
      cuisine,
      deliveryTime,
      priceForTwo,
      rating,
      address,
      location,
      isActive,
    } = req.body;

    // Required fields
    if (
      !name ||
      !description ||
      !deliveryTime ||
      !priceForTwo
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Name, description, delivery time and price for two are required',
      });
    }

    // Cuisine
    let cuisineArray = cuisine;

    if (typeof cuisine === 'string') {
      cuisineArray = cuisine
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
    }

    if (
      !cuisineArray ||
      cuisineArray.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please add at least one cuisine',
      });
    }

    // ======================================
    // VALIDATE RATING
    // ======================================

    let restaurantRating = 1;

    if (
      rating !== undefined &&
      rating !== ''
    ) {
      restaurantRating = Number(rating);
    }

    if (
      !Number.isFinite(restaurantRating) ||
      restaurantRating < 1 ||
      restaurantRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Rating must be between 1 and 5',
      });
    }

    // ======================================
    // IMAGE
    // ======================================

    let imageUrl = 'no-photo.jpg';

    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'restaurants'
        );

      imageUrl = result.secure_url;
    }

    // ======================================
    // CREATE
    // ======================================

    const restaurant =
      await Restaurant.create({
        name: name.trim(),

        description:
          description.trim(),

        cuisine: cuisineArray,

        rating: restaurantRating,

        deliveryTime:
          Number(deliveryTime),

        priceForTwo:
          Number(priceForTwo),

        image: imageUrl,

        address,

        location,

        isActive:
          isActive !== undefined
            ? isActive === true ||
              isActive === 'true'
            : true,
      });

    res.status(201).json({
      success: true,
      data: restaurant,
    });

  } catch (error) {
    console.error(
      'Create restaurant error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// UPDATE RESTAURANT
// ==========================================
exports.updateRestaurant = async (
  req,
  res
) => {
  try {
    const updateData = {
      ...req.body,
    };

    // Cuisine
    if (
      typeof updateData.cuisine ===
      'string'
    ) {
      updateData.cuisine =
        updateData.cuisine
          .split(',')
          .map(item =>
            item.trim()
          )
          .filter(Boolean);
    }

    // Delivery time
    if (
      updateData.deliveryTime !==
      undefined
    ) {
      updateData.deliveryTime =
        Number(
          updateData.deliveryTime
        );
    }

    // Price for two
    if (
      updateData.priceForTwo !==
      undefined
    ) {
      updateData.priceForTwo =
        Number(
          updateData.priceForTwo
        );
    }

    // Rating
    if (
      updateData.rating !==
      undefined
    ) {
      updateData.rating =
        Number(updateData.rating);

      if (
        !Number.isFinite(
          updateData.rating
        ) ||
        updateData.rating < 1 ||
        updateData.rating > 5
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Rating must be between 1 and 5',
        });
      }
    }

    // Active
    if (
      updateData.isActive !==
      undefined
    ) {
      updateData.isActive =
        updateData.isActive === true ||
        updateData.isActive === 'true';
    }

    // ======================================
    // NEW IMAGE
    // ======================================

    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'restaurants'
        );

      updateData.image =
        result.secure_url;
    }

    // ======================================
    // UPDATE
    // ======================================

    const restaurant =
      await Restaurant.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message:
          'Restaurant not found',
      });
    }

    res.json({
      success: true,
      data: restaurant,
    });

  } catch (error) {
    console.error(
      'Update restaurant error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// DELETE RESTAURANT
// ==========================================
exports.deleteRestaurant = async (
  req,
  res
) => {
  try {
    const restaurant =
      await Restaurant.findByIdAndDelete(
        req.params.id
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message:
          'Restaurant not found',
      });
    }

    res.json({
      success: true,
      data: {},
    });

  } catch (error) {
    console.error(
      'Delete restaurant error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};