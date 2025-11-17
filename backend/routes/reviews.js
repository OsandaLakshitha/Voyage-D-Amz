const express = require('express')
const {
  getRandomQuestions,
  createReview,
  getHotelReviews,
  canUserReview,
} = require('../controllers/reviewController')
const { protect } = require('../middleware/auth')

const router = express.Router()

// Public routes
router.get('/hotels/:hotelId/reviews', getHotelReviews)

// Protected routes
router.use(protect)

router.get('/questions', getRandomQuestions)
router.post('/', createReview)
router.get('/can-review/:bookingId', canUserReview)

module.exports = router