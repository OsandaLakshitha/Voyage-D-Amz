const Booking = require('../models/Booking')
const Hotel = require('../models/Hotel')
const PromoCode = require('../models/PromoCode')
const User = require('../models/User')

// Get all bookings (admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort('-createdAt')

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

// Get all promo codes (admin)
exports.getAllPromoCodes = async (req, res) => {
  try {
    const promoCodes = await PromoCode.find().sort('-createdAt')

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

// Get admin stats
exports.getAdminStats = async (req, res) => {
  try {
    const { period } = req.query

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

    // Get all bookings
    const bookings = await Booking.find(dateFilter)

    // Calculate stats
    const totalBookings = bookings.length
    const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0)
    const platformCommission = bookings.reduce((sum, booking) => sum + booking.platformCommission, 0)
    const ownerEarnings = bookings.reduce((sum, booking) => sum + booking.ownerEarnings, 0)

    // Get other stats
    const totalHotels = await Hotel.countDocuments()
    const totalUsers = await User.countDocuments()
    const activePromos = await PromoCode.countDocuments({
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() },
    })

    const avgBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0

    res.status(200).json({
      success: true,
      totalBookings,
      totalRevenue,
      platformCommission,
      ownerEarnings,
      totalHotels,
      totalUsers,
      activePromos,
      avgBookingValue,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete hotel (admin)
exports.deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
    
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      })
    }

    // Optional: Check if hotel has active bookings
    const activeBookings = await Booking.find({
      hotel: req.params.id,
      status: 'confirmed',
      checkOut: { $gte: new Date() }
    })

    if (activeBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete hotel with ${activeBookings.length} active booking(s)`
      })
    }

    await Hotel.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully'
    })
  } catch (error) {
    console.error('Delete hotel error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Delete promo code (admin)
exports.deletePromo = async (req, res) => {
  try {
    const promo = await PromoCode.findById(req.params.id)
    
    if (!promo) {
      return res.status(404).json({
        success: false,
        message: 'Promo code not found'
      })
    }

    await PromoCode.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Promo code deleted successfully'
    })
  } catch (error) {
    console.error('Delete promo error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}