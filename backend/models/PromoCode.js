const mongoose = require('mongoose')

const promoCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Promo code is required'],
      uppercase: true,
      trim: true,
    },
    discount: {
      type: Number,
      required: [true, 'Discount percentage is required'],
      min: 1,
      max: 50, // Maximum 50% discount
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
    },
    validFrom: {
      type: Date,
      required: [true, 'Valid from date is required'],
    },
    validUntil: {
      type: Date,
      required: [true, 'Valid until date is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

// Check if promo code is currently valid
promoCodeSchema.methods.isCurrentlyValid = function () {
  const now = new Date()
  return this.isActive && now >= this.validFrom && now <= this.validUntil
}

// Auto-populate hotel
promoCodeSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'hotel',
    select: 'name location owner',
    populate: {
      path: 'owner',
      select: 'name email',
    },
  })
  next()
})

module.exports = mongoose.model('PromoCode', promoCodeSchema)