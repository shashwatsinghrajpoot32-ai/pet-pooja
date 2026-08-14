const Offer = require('../models/Offer');
const { uploadToCloudinary } = require('../config/cloudinary');

// =====================================================
// GET ACTIVE OFFERS
// =====================================================
exports.getOffers = async (req, res) => {
  try {
    const offers =
      await Offer.find({
        active: true,
      }).sort('-priority');

    res.json({
      success: true,
      count: offers.length,
      data: offers,
    });
  } catch (error) {
    console.error(
      'Get offers error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET SINGLE OFFER
// =====================================================
exports.getOffer = async (req, res) => {
  try {
    const offer =
      await Offer.findById(
        req.params.id
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found',
      });
    }

    res.json({
      success: true,
      data: offer,
    });
  } catch (error) {
    console.error(
      'Get offer error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// CREATE OFFER
// =====================================================
exports.createOffer = async (req, res) => {
  try {
    const {
      title,
      description,
      discountType,
      discountValue,
      originalPrice,
      discountedPrice,
      expiryDate,
      active,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Offer title is required',
      });
    }

    if (
      discountValue === undefined ||
      discountValue === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Discount value is required',
      });
    }

    let imageUrl = 'no-photo.jpg';

    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'offers'
        );

      imageUrl = result.secure_url;
    }

    const offer =
      await Offer.create({
        title: title.trim(),
        description:
          description || '',
        discountType:
          discountType || 'PERCENTAGE',
        discountValue:
          Number(discountValue),
        originalPrice:
          originalPrice !== undefined &&
          originalPrice !== ''
            ? Number(originalPrice)
            : undefined,
        discountedPrice:
          discountedPrice !== undefined &&
          discountedPrice !== ''
            ? Number(discountedPrice)
            : undefined,
        expiryDate:
          expiryDate || undefined,
        active:
          active === undefined
            ? true
            : active === 'true' ||
              active === true,
        image: imageUrl,
      });

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: offer,
    });
  } catch (error) {
    console.error(
      'Create offer error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// UPDATE OFFER
// =====================================================
exports.updateOffer = async (req, res) => {
  try {
    const offer =
      await Offer.findById(
        req.params.id
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found',
      });
    }

    if (req.body.title !== undefined) {
      if (!req.body.title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Offer title is required',
        });
      }

      offer.title =
        req.body.title.trim();
    }

    if (
      req.body.description !== undefined
    ) {
      offer.description =
        req.body.description;
    }

    if (
      req.body.discountType !== undefined
    ) {
      offer.discountType =
        req.body.discountType;
    }

    if (
      req.body.discountValue !== undefined &&
      req.body.discountValue !== ''
    ) {
      offer.discountValue =
        Number(
          req.body.discountValue
        );
    }

    if (
      req.body.originalPrice !== undefined
    ) {
      offer.originalPrice =
        req.body.originalPrice === ''
          ? undefined
          : Number(
              req.body.originalPrice
            );
    }

    if (
      req.body.discountedPrice !== undefined
    ) {
      offer.discountedPrice =
        req.body.discountedPrice === ''
          ? undefined
          : Number(
              req.body.discountedPrice
            );
    }

    if (
      req.body.expiryDate !== undefined
    ) {
      offer.expiryDate =
        req.body.expiryDate || undefined;
    }

    if (req.body.active !== undefined) {
      offer.active =
        req.body.active === 'true' ||
        req.body.active === true;
    }

    if (req.file) {
      const result =
        await uploadToCloudinary(
          req.file.buffer,
          'offers'
        );

      offer.image =
        result.secure_url;
    }

    await offer.save();

    res.json({
      success: true,
      message: 'Offer updated successfully',
      data: offer,
    });
  } catch (error) {
    console.error(
      'Update offer error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// DELETE OFFER
// =====================================================
exports.deleteOffer = async (req, res) => {
  try {
    const offer =
      await Offer.findByIdAndDelete(
        req.params.id
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found',
      });
    }

    res.json({
      success: true,
      message: 'Offer deleted successfully',
      data: {},
    });
  } catch (error) {
    console.error(
      'Delete offer error:',
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};