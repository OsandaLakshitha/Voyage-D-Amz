const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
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
    checkIn: {
      type: Date,
      required: [true, 'Check-in date is required'],
    },
    checkOut: {
      type: Date,
      required: [true, 'Check-out date is required'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    promoCode: {
      type: String,
      uppercase: true,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 50,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'confirmed',
    },
    // 20% platform commission
    platformCommission: {
      type: Number,
      default: function() {
        return this.totalAmount * 0.2
      }
    },
    ownerEarnings: {
      type: Number,
      default: function() {
        return this.totalAmount * 0.8
      }
    }
  },
  { timestamps: true }
)

// Validate check-out is after check-in
bookingSchema.pre('save', function (next) {
  if (this.checkOut <= this.checkIn) {
    return next(new Error('Check-out date must be after check-in date'))
  }
  
  // Calculate commission and earnings
  this.platformCommission = this.totalAmount * 0.2
  this.ownerEarnings = this.totalAmount * 0.8
  
  next()
})

// Populate hotel and user with nested owner info
bookingSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'hotel',
    select: 'name location pricePerNight images owner',
    populate: {
      path: 'owner',
      select: 'name email mobileNumber',
    }
  }).populate({
    path: 'user',
    select: 'name email',
  })
  next()
})

module.exports = mongoose.model('Booking', bookingSchema)