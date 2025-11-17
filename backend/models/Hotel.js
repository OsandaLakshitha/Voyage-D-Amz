const mongoose = require('mongoose')

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Hotel description is required'],
    },
    location: {
      type: String,
      required: [true, 'Hotel location is required'],
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: 0,
    },
    images: [{
      type: String,
    }],
    amenities: [{
      type: String,
      enum: [
        'Air Conditioning',
        'Bedroom and Laundry',
        'Hanger',
        'Internet - WiFi',
        'Ocean View',
        'Toiletries',
        'Views',
        'Bathroom',
        'Extra Pillows & Linens',
        'Hot Water',
        'Iron',
        'Pool',
        'Towel',
        'Wardrobe',
        'BBQ',
        'Hair Dryer',
        'In-House Chef',
        'Kitchen',
        'Safe',
        'TV'
      ],
    }],
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
)

// Populate owner info
hotelSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'owner',
    select: 'name email role mobileNumber',
  })
  next()
})

module.exports = mongoose.model('Hotel', hotelSchema)