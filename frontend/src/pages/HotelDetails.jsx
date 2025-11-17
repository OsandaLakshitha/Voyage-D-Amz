import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { format, addDays, differenceInDays } from 'date-fns'

// Amenities with icons (same as AddHotel)
const AMENITY_ICONS = {
  'Air Conditioning': '❄️',
  'Bedroom and Laundry': '🛏️',
  'Hanger': '👔',
  'Internet - WiFi': '📶',
  'Ocean View': '🌊',
  'Toiletries': '🧴',
  'Views': '🏞️',
  'Bathroom': '🚿',
  'Extra Pillows & Linens': '🛌',
  'Hot Water': '♨️',
  'Iron': '👕',
  'Pool': '🏊',
  'Towel': '🧺',
  'Wardrobe': '🚪',
  'BBQ': '🍖',
  'Hair Dryer': '💇',
  'In-House Chef': '👨‍🍳',
  'Kitchen': '🍳',
  'Safe': '🔒',
  'TV': '📺',
}

const HotelDetails = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingData, setBookingData] = useState({
    checkIn: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    checkOut: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
    promoCode: '',
  })
  const [discount, setDiscount] = useState(0)
  const [verifyingPromo, setVerifyingPromo] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(() => {
    fetchHotel()
    fetchReviews()
  }, [id])

  const fetchHotel = async () => {
    try {
      const { data } = await api.get(`/hotels/${id}`)
      setHotel(data.hotel)
      if (data.hotel.images && data.hotel.images.length > 0) {
        setSelectedImage(0)
      }
    } catch (error) {
      console.error(error)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async () => {
    try {
      const { data } = await api.get(`/reviews/hotels/${id}/reviews`)
      setReviews(data.reviews || [])
    } catch (error) {
      console.error(error)
    }
  }

  const verifyPromoCode = async () => {
    if (!bookingData.promoCode) {
      setDiscount(0)
      return
    }

    setVerifyingPromo(true)
    try {
      const { data } = await api.post(`/hotels/${id}/verify-promo`, {
        code: bookingData.promoCode,
      })
      setDiscount(data.discount)
      toast.success(`Promo code applied! ${data.discount}% off`)
    } catch (error) {
      setDiscount(0)
      toast.error(error.response?.data?.message || 'Invalid promo code')
    } finally {
      setVerifyingPromo(false)
    }
  }

  const calculateTotal = () => {
    if (!hotel) return 0
    const days = differenceInDays(
      new Date(bookingData.checkOut),
      new Date(bookingData.checkIn)
    )
    if (days <= 0) return 0
    
    const subtotal = hotel.pricePerNight * days
    const discountAmount = (subtotal * discount) / 100
    return subtotal - discountAmount
  }

  const handleBooking = async () => {
    if (!user) {
      toast.error('Please login to book')
      navigate('/login')
      return
    }

    const days = differenceInDays(
      new Date(bookingData.checkOut),
      new Date(bookingData.checkIn)
    )

    if (days <= 0) {
      toast.error('Check-out date must be after check-in date')
      return
    }

    try {
      await api.post(`/hotels/${id}/book`, {
        ...bookingData,
        totalAmount: calculateTotal(),
        discount: discount,
      })
      toast.success('Booking successful! Check your bookings for hotel owner contact.')
      navigate('/my-bookings')
    } catch (error) {
      console.error(error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading hotel details...</p>
        </div>
      </div>
    )
  }

  if (!hotel) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Hotel not found</h2>
      </div>
    )
  }

  const days = differenceInDays(
    new Date(bookingData.checkOut),
    new Date(bookingData.checkIn)
  )

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-600 animate-fadeIn">
          <a href="/" className="hover:text-indigo-600">Home</a>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <a href="/" className="hover:text-indigo-600">Hotels</a>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-gray-900 font-medium">{hotel.name}</span>
        </div>

        {/* Image Gallery */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 border border-gray-100 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
            <div className="lg:col-span-2">
              <img
                src={hotel.images?.[selectedImage] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'}
                alt={hotel.name}
                className="w-full h-96 object-cover rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {hotel.images?.slice(0, 4).map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${hotel.name} ${index + 1}`}
                  onClick={() => setSelectedImage(index)}
                  className={`h-28 w-full object-cover rounded-xl cursor-pointer transition-all ${
                    selectedImage === index ? 'ring-4 ring-indigo-500 scale-95' : 'hover:opacity-75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Hotel Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 animate-slideUp">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">{hotel.name}</h1>
                  
                  <div className="flex items-center gap-4 text-gray-600 mb-4">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-lg font-medium">{hotel.location}</span>
                    </div>
                  </div>

                  {/* Rating */}
                  {reviews.length > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`w-5 h-5 ${
                              star <= Math.round(avgRating) ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-gray-700 font-semibold">{avgRating}</span>
                      <span className="text-gray-500">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-gray-500 text-sm mb-1">From</p>
                  <span className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                    ${hotel.pricePerNight}
                  </span>
                  <p className="text-gray-600 text-sm mt-1">per night</p>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About this hotel</h2>
                <p className="text-gray-700 leading-relaxed text-lg">{hotel.description}</p>
              </div>

              {/* Amenities */}
              {hotel.amenities && hotel.amenities.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-5">Amenities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {hotel.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-blue-50 px-4 py-3 rounded-xl border border-indigo-100"
                      >
                        <span className="text-2xl">{AMENITY_ICONS[amenity] || '✓'}</span>
                        <span className="text-sm font-medium text-gray-900">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hotel.activePromoCode && (
                <div className="bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-500 p-5 rounded-xl">
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-red-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                    </svg>
                    <div>
                      <p className="font-bold text-red-800 text-lg">Special Offer Available!</p>
                      <p className="text-red-700 mt-1">Use code <span className="font-bold text-red-900">{hotel.activePromoCode.code}</span> for {hotel.activePromoCode.discount}% off!</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            {reviews.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Guest Reviews</h2>
                <div className="space-y-6">
                  {reviews.slice(0, 3).map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-6 last:border-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold text-gray-900">{review.user?.name}</p>
                          <p className="text-sm text-gray-500">{format(new Date(review.createdAt), 'MMM dd, yyyy')}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                              key={star}
                              className={`w-4 h-4 ${
                                star <= review.rating ? 'text-yellow-400' : 'text-gray-300'
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-24 border border-gray-100 animate-slideUp">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Book Your Stay</h3>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    min={format(new Date(), 'yyyy-MM-dd')}
                    value={bookingData.checkIn}
                    onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    min={bookingData.checkIn}
                    value={bookingData.checkOut}
                    onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Promo Code (Optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bookingData.promoCode}
                      onChange={(e) => setBookingData({ ...bookingData, promoCode: e.target.value.toUpperCase() })}
                      placeholder="Enter code"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <button
                      onClick={verifyPromoCode}
                      disabled={verifyingPromo}
                      className="bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 disabled:bg-gray-400 font-semibold transition-all"
                    >
                      {verifyingPromo ? '...' : 'Apply'}
                    </button>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-gray-200 pt-5 space-y-3">
                  <div className="flex justify-between text-gray-700">
                    <span>${hotel.pricePerNight} × {days > 0 ? days : 0} nights</span>
                    <span className="font-semibold">${hotel.pricePerNight * (days > 0 ? days : 0)}</span>
                  </div>
                  
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({discount}%)</span>
                      <span className="font-semibold">-${((hotel.pricePerNight * days * discount) / 100).toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-2xl font-bold text-gray-900 border-t border-gray-200 pt-3">
                    <span>Total</span>
                    <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                      ${calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={days <= 0}
                  className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-4 rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                >
                  {user ? 'Confirm Booking' : 'Login to Book'}
                </button>

                {days <= 0 && (
                  <p className="text-red-600 text-sm text-center font-medium">
                    Please select valid dates
                  </p>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Note:</span> After booking, you'll receive the hotel owner's contact information in your booking details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HotelDetails