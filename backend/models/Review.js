const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema(
  {
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: 1,
      max: 5,
    },
    questions: [{
      question: {
        type: String,
        required: true,
      },
      answer: {
        type: String,
        enum: ['yes', 'no'],
        required: true,
      },
    }],
    reviewText: {
      type: String,
      required: [true, 'Please provide a review'],
      minlength: 10,
      maxlength: 1000,
    },
  },
  { timestamps: true }
)

// One review per booking
reviewSchema.index({ booking: 1 }, { unique: true })

// Populate user and hotel
reviewSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'user',
    select: 'name',
  }).populate({
    path: 'hotel',
    select: 'name',
  })
  next()
})

module.exports = mongoose.model('Review', reviewSchema)