const express = require('express')
const {
  getAllBookings,
  getAllPromoCodes,
  getAdminStats,
  deleteHotel,      // ADD THIS
  deletePromo,      // ADD THIS
} = require('../controllers/adminController')
const { protect } = require('../middleware/auth')
const { restrictTo } = require('../middleware/roleCheck')

const router = express.Router()

// All routes require admin role
router.use(protect, restrictTo('admin'))

router.get('/bookings', getAllBookings)
router.get('/promo-codes', getAllPromoCodes)
router.get('/stats', getAdminStats)

// ADD THESE TWO LINES:
router.delete('/hotels/:id', deleteHotel)
router.delete('/promo-codes/:id', deletePromo)

module.exports = router