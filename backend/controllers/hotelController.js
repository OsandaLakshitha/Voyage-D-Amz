const Hotel = require('../models/Hotel')
const PromoCode = require('../models/PromoCode')

// Get all hotels
exports.getAllHotels = async (req, res) => {
  try {
    const hotels = await Hotel.find()

    // Attach active promo code for each hotel
    const hotelsWithPromos = await Promise.all(
      hotels.map(async (hotel) => {
        const activePromo = await PromoCode.findOne({
          hotel: hotel._id,
          isActive: true,
          validFrom: { $lte: new Date() },
          validUntil: { $gte: new Date() },
        })

        return {
          ...hotel.toObject(),
          activePromoCode: activePromo,
        }
      })
    )

    res.status(200).json({
      success: true,
      count: hotelsWithPromos.length,
      hotels: hotelsWithPromos,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get single hotel
exports.getHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Get active promo code
    const activePromo = await PromoCode.findOne({
      hotel: hotel._id,
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() },
    })

    res.status(200).json({
      success: true,
      hotel: {
        ...hotel.toObject(),
        activePromoCode: activePromo,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get my hotels (owner)
exports.getMyHotels = async (req, res) => {
  try {
    const hotels = await Hotel.find({ owner: req.user.id })

    res.status(200).json({
      success: true,
      count: hotels.length,
      hotels,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create hotel
exports.createHotel = async (req, res) => {
  try {
    const { name, description, location, pricePerNight, images, amenities } = req.body

    const hotel = await Hotel.create({
      name,
      description,
      location,
      pricePerNight,
      images,
      amenities: amenities || [],
      owner: req.user.id,
    })

    res.status(201).json({
      success: true,
      hotel,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update hotel
exports.updateHotel = async (req, res) => {
  try {
    let hotel = await Hotel.findById(req.params.id)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Check ownership (allow admin and owner) - FIXED
    if (hotel.owner._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this hotel',
      })
    }

    hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({
      success: true,
      hotel,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete hotel
exports.deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Check ownership (allow admin and owner) - FIXED
    if (hotel.owner._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this hotel',
      })
    }

    await Hotel.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create promo code
exports.createPromoCode = async (req, res) => {
  try {
    const { code, discount, validFrom, validUntil } = req.body
    const hotelId = req.params.id

    const hotel = await Hotel.findById(hotelId)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Check ownership - FIXED
    if (hotel.owner._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create promo codes for this hotel',
      })
    }

    // Validate discount
    if (discount > 50) {
      return res.status(400).json({
        success: false,
        message: 'Maximum discount is 50%',
      })
    }

    // Check if promo code already exists for this hotel
    const existingPromo = await PromoCode.findOne({ code, hotel: hotelId })
    if (existingPromo) {
      return res.status(400).json({
        success: false,
        message: 'Promo code already exists for this hotel',
      })
    }

    const promoCode = await PromoCode.create({
      code,
      discount,
      hotel: hotelId,
      validFrom,
      validUntil,
    })

    res.status(201).json({
      success: true,
      promoCode,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get hotel promo codes
exports.getHotelPromoCodes = async (req, res) => {
  try {
    const hotelId = req.params.id

    const promoCodes = await PromoCode.find({ hotel: hotelId })

    res.status(200).json({
      success: true,
      count: promoCodes.length,
      promoCodes,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete promo code
exports.deletePromoCode = async (req, res) => {
  try {
    const { id, promoId } = req.params

    const hotel = await Hotel.findById(id)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Check ownership - FIXED
    if (hotel.owner._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      })
    }

    await PromoCode.findByIdAndDelete(promoId)

    res.status(200).json({
      success: true,
      message: 'Promo code deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Verify promo code
exports.verifyPromoCode = async (req, res) => {
  try {
    const { code } = req.body
    const hotelId = req.params.id

    const promoCode = await PromoCode.findOne({
      code,
      hotel: hotelId,
      isActive: true,
    })

    if (!promoCode) {
      return res.status(404).json({
        success: false,
        message: 'Invalid promo code',
      })
    }

    // Check if promo is currently valid
    if (!promoCode.isCurrentlyValid()) {
      return res.status(400).json({
        success: false,
        message: 'Promo code has expired or not yet valid',
      })
    }

    res.status(200).json({
      success: true,
      discount: promoCode.discount,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}