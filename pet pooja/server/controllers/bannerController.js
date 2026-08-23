const Banner = require('../models/Banner');
const { uploadToCloudinary } = require('../config/cloudinary');

// =====================================================
// GET ALL ACTIVE BANNERS
// =====================================================
exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.find({
      active: true,
    }).sort('-priority');

    res.json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error(
      'Get banners error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET SINGLE BANNER
// =====================================================
exports.getBanner = async (req, res) => {
  try {
    const banner =
      await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    res.json({
      success: true,
      data: banner,
    });
  } catch (error) {
    console.error(
      'Get banner error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// CREATE BANNER
// =====================================================
exports.createBanner = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      offerText,
      buttonText,
      priority,
      active,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Banner title is required',
      });
    }

    let imageUrl = 'no-photo.jpg';

    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'banners'
        );

      imageUrl = result.secure_url;
    }

    const banner =
      await Banner.create({
        title: title.trim(),
        subtitle: subtitle || '',
        offerText: offerText || '',
        buttonText: buttonText || '',
        priority:
          priority !== undefined &&
          priority !== ''
            ? Number(priority)
            : 0,
        active:
          active === undefined
            ? true
            : active === 'true' ||
              active === true,
        image: imageUrl,
      });

    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: banner,
    });
  } catch (error) {
    console.error(
      'Create banner error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// UPDATE BANNER
// =====================================================
exports.updateBanner = async (req, res) => {
  try {
    const banner =
      await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    if (req.body.title !== undefined) {
      if (!req.body.title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Banner title is required',
        });
      }

      banner.title =
        req.body.title.trim();
    }

    if (req.body.subtitle !== undefined) {
      banner.subtitle =
        req.body.subtitle;
    }

    if (req.body.offerText !== undefined) {
      banner.offerText =
        req.body.offerText;
    }

    if (req.body.buttonText !== undefined) {
      banner.buttonText =
        req.body.buttonText;
    }

    if (
      req.body.priority !== undefined &&
      req.body.priority !== ''
    ) {
      banner.priority =
        Number(req.body.priority);
    }

    if (req.body.active !== undefined) {
      banner.active =
        req.body.active === 'true' ||
        req.body.active === true;
    }

    // New image
    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'banners'
        );

      banner.image =
        result.secure_url;
    }

    await banner.save();

    res.json({
      success: true,
      message: 'Banner updated successfully',
      data: banner,
    });
  } catch (error) {
    console.error(
      'Update banner error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// DELETE BANNER
// =====================================================
exports.deleteBanner = async (req, res) => {
  try {
    const banner =
      await Banner.findByIdAndDelete(
        req.params.id
      );

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    res.json({
      success: true,
      message: 'Banner deleted successfully',
      data: {},
    });
  } catch (error) {
    console.error(
      'Delete banner error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};