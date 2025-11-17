const express = require('express')
const {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  getOwnerStats,
} = require('../controllers/bookingController')
const { protect } = require('../middleware/auth')
const { restrictTo } = require('../middleware/roleCheck')

const router = express.Router()

// All routes are protected
router.use(protect)

// SPECIFIC ROUTES FIRST
router.get('/my-bookings', getMyBookings)
router.get('/owner/bookings', restrictTo('owner', 'admin'), getOwnerBookings)
router.get('/owner/stats', restrictTo('owner', 'admin'), getOwnerStats)

module.exports = router