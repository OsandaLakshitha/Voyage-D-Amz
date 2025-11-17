const Booking = require('../models/Booking')
const Hotel = require('../models/Hotel')
const PromoCode = require('../models/PromoCode')

// Create booking
exports.createBooking = async (req, res) => {
  try {
    const { checkIn, checkOut, totalAmount, promoCode, discount } = req.body
    const hotelId = req.params.id

    const hotel = await Hotel.findById(hotelId)

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      })
    }

    // Validate dates
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (checkInDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book past dates',
      })
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date',
      })
    }

    const booking = await Booking.create({
      hotel: hotelId,
      user: req.user.id,
      checkIn,
      checkOut,
      totalAmount,
      promoCode: promoCode || '',
      discount: discount || 0,
    })

    res.status(201).json({
      success: true,
      booking,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get my bookings
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort('-createdAt')

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get owner bookings
exports.getOwnerBookings = async (req, res) => {
  try {
    // Get all hotels owned by the user
    const hotels = await Hotel.find({ owner: req.user.id })
    const hotelIds = hotels.map((hotel) => hotel._id)

    // Get all bookings for these hotels
    const bookings = await Booking.find({ hotel: { $in: hotelIds } }).sort('-createdAt')

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get owner stats
exports.getOwnerStats = async (req, res) => {
  try {
    const { period } = req.query
    
    // Get all hotels owned by the user
    const hotels = await Hotel.find({ owner: req.user.id })
    const hotelIds = hotels.map((hotel) => hotel._id)

    // Build date filter
    let dateFilter = {}
    const now = new Date()

    switch (period) {
      case '7days':
        dateFilter = { createdAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } }
        break
      case 'month':
        dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } }
        break
      case 'year':
        dateFilter = { createdAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } }
        break
      default:
        dateFilter = {}
    }

    // Get bookings
    const bookings = await Booking.find({
      hotel: { $in: hotelIds },
      ...dateFilter,
    })

    // Calculate stats
    const totalBookings = bookings.length
    const grossRevenue = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0)
    const netRevenue = bookings.reduce((sum, booking) => sum + booking.ownerEarnings, 0)

    res.status(200).json({
      success: true,
      totalBookings,
      grossRevenue,
      netRevenue,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}