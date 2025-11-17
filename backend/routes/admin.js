const express = require('express')
const {
  getAllBookings,
  getAllPromoCodes,
  getAdminStats,
} = require('../controllers/adminController')
const { protect } = require('../middleware/auth')
const { restrictTo } = require('../middleware/roleCheck')

const router = express.Router()

// All routes require admin role
router.use(protect, restrictTo('admin'))

router.get('/bookings', getAllBookings)
router.get('/promo-codes', getAllPromoCodes)
router.get('/stats', getAdminStats)

module.exports = router