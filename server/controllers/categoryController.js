const Category = require('../models/Category');
const { uploadToCloudinary } = require('../config/cloudinary');

const DEFAULT_CATEGORIES = [
  {
    name: 'Main Course',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Starters',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Breads',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Rice & Biryani',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Desserts',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Beverages',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Chinese',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'South Indian',
    imageUrl: 'no-photo.jpg',
  },
  {
    name: 'Fast Food',
    imageUrl: 'no-photo.jpg',
  },
];


// ==========================================
// GET ALL CATEGORIES
// ==========================================
exports.getCategories = async (req, res) => {
  try {
    let categories = await Category.find().sort({ name: 1 });

    // If database has no categories,
    // create default categories automatically.
    if (categories.length === 0) {
      categories = await Category.insertMany(DEFAULT_CATEGORIES);
      categories.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    res.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// GET SINGLE CATEGORY
// ==========================================
exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('Get category error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// CREATE CATEGORY
// ==========================================
exports.createCategory = async (req, res) => {
  try {
    const { name, imageUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const existingCategory = await Category.findOne({
      name: name.trim(),
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category already exists',
      });
    }

    // ------------------------------
    // Upload image to Cloudinary (if a file was sent)
    // ------------------------------
    let finalImageUrl = imageUrl || 'no-photo.jpg';

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'categories'
      );

      finalImageUrl = result.secure_url;
    }

    const category = await Category.create({
      name: name.trim(),
      imageUrl: finalImageUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    console.error('Create category error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// UPDATE CATEGORY
// ==========================================
exports.updateCategory = async (req, res) => {
  try {
    const { name, imageUrl } = req.body;

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    if (name !== undefined) {
      category.name = name.trim();
    }

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'categories'
      );

      category.imageUrl = result.secure_url;
    } else if (imageUrl !== undefined) {
      category.imageUrl = imageUrl;
    }

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    console.error('Update category error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// DELETE CATEGORY
// ==========================================
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(
      req.params.id
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully',
      data: {},
    });
  } catch (error) {
    console.error('Delete category error:', error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};