const express = require('express')
const {
  getAllHotels,
  getHotel,
  getMyHotels,
  createHotel,
  updateHotel,
  deleteHotel,
  createPromoCode,
  getHotelPromoCodes,
  deletePromoCode,
  verifyPromoCode,
} = require('../controllers/hotelController')
const { protect } = require('../middleware/auth')
const { restrictTo } = require('../middleware/roleCheck')

const router = express.Router()

// Public routes
router.get('/', getAllHotels)

// Protected routes - PUT SPECIFIC ROUTES BEFORE /:id
router.use(protect)

// Owner/Admin routes - SPECIFIC ROUTES FIRST
router.get('/my-hotels', restrictTo('owner', 'admin'), getMyHotels)
router.post('/', restrictTo('owner', 'admin'), createHotel)

// Promo code routes - SPECIFIC ROUTES
router.post('/:id/promo-codes', restrictTo('owner', 'admin'), createPromoCode)
router.get('/:id/promo-codes', getHotelPromoCodes)
router.delete('/:id/promo-codes/:promoId', restrictTo('owner', 'admin'), deletePromoCode)
router.post('/:id/verify-promo', verifyPromoCode)

// Generic /:id routes LAST
router.get('/:id', getHotel)
router.put('/:id', restrictTo('owner', 'admin'), updateHotel)
router.delete('/:id', restrictTo('owner', 'admin'), deleteHotel)

module.exports = router