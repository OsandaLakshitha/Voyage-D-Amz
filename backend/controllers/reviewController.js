const Review = require('../models/Review')
const Booking = require('../models/Booking')

// Questions pool
const REVIEW_QUESTIONS = [
  'Is it the same as advertised?',
  'Did this hotel have WiFi?',
  'Was the room clean?',
  'Was the staff friendly?',
  'Would you recommend this hotel?',
  'Was the location convenient?',
  'Did you feel safe?',
  'Was it value for money?',
  'Were the amenities as described?',
  'Was check-in/check-out smooth?',
]

// Get 3 random questions
exports.getRandomQuestions = async (req, res) => {
  try {
    const shuffled = REVIEW_QUESTIONS.sort(() => 0.5 - Math.random())
    const selected = shuffled.slice(0, 3)

    res.status(200).json({
      success: true,
      questions: selected,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create review
exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, questions, reviewText } = req.body

    // Check if booking exists and belongs to user
    const booking = await Booking.findById(bookingId)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    if (booking.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      })
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ booking: bookingId })
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Review already exists for this booking',
      })
    }

    // Check if checkout date has passed
    if (new Date() < new Date(booking.checkOut)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot review before checkout date',
      })
    }

    const review = await Review.create({
      hotel: booking.hotel._id,
      user: req.user.id,
      booking: bookingId,
      rating,
      questions,
      reviewText,
    })

    res.status(201).json({
      success: true,
      review,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get hotel reviews
exports.getHotelReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ hotel: req.params.hotelId }).sort('-createdAt')

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0

    res.status(200).json({
      success: true,
      count: reviews.length,
      avgRating: avgRating.toFixed(1),
      reviews,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Check if user can review
exports.canUserReview = async (req, res) => {
  try {
    const { bookingId } = req.params

    const booking = await Booking.findById(bookingId)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    if (booking.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        canReview: false,
        message: 'Not your booking',
      })
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ booking: bookingId })
    if (existingReview) {
      return res.status(200).json({
        success: true,
        canReview: false,
        message: 'Already reviewed',
      })
    }

    // Check if checkout date has passed
    if (new Date() < new Date(booking.checkOut)) {
      return res.status(200).json({
        success: true,
        canReview: false,
        message: 'Checkout date not passed',
      })
    }

    res.status(200).json({
      success: true,
      canReview: true,
      booking,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}