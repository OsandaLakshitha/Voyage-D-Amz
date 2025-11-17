import { format } from 'date-fns'
import { useState } from 'react'

const BookingCard = ({ booking }) => {
  const [showContact, setShowContact] = useState(false)

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'cancelled':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'pending':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      default:
        return null
    }
  }

  // Debug: Log the booking data to console
  console.log('Booking Data:', booking)
  console.log('Hotel Owner:', booking.hotel?.owner)
  console.log('Mobile Number:', booking.hotel?.owner?.mobileNumber)

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-100">
      <div className="flex justify-between items-start mb-5">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {booking.hotel?.name || 'Hotel Name'}
          </h3>
          <div className="flex items-center text-gray-500 text-sm">
            <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {booking.hotel?.location || 'Location'}
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold capitalize border-2 ${getStatusColor(booking.status)}`}>
          {getStatusIcon(booking.status)}
          {booking.status}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-100">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            <p className="text-indigo-700 text-xs font-semibold">Check-in</p>
          </div>
          <p className="font-bold text-gray-900">
            {format(new Date(booking.checkIn), 'MMM dd, yyyy')}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            <p className="text-blue-700 text-xs font-semibold">Check-out</p>
          </div>
          <p className="font-bold text-gray-900">
            {format(new Date(booking.checkOut), 'MMM dd, yyyy')}
          </p>
        </div>
      </div>
      
      <div className="border-t border-gray-100 pt-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-gray-600 font-medium text-sm">Total Amount</span>
          <span className="text-2xl font-bold gradient-text">${booking.totalAmount}</span>
        </div>
        
        {booking.promoCode && (
          <div className="flex justify-between items-center text-sm bg-green-50 px-4 py-2.5 rounded-xl border border-green-100 mb-3">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span className="text-green-700 font-medium">
                Promo: {booking.promoCode}
              </span>
            </div>
            <span className="text-green-700 font-bold">-{booking.discount}%</span>
          </div>
        )}

        {/* Owner Contact Info - ALWAYS SHOW FOR CONFIRMED BOOKINGS */}
        {booking.status === 'confirmed' && booking.hotel?.owner && (
          <div className="mt-4 p-4 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-100">
            <button
              type="button"
              onClick={() => setShowContact(!showContact)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="font-semibold text-indigo-900">Hotel Owner Contact</span>
              </div>
              <svg className={`w-5 h-5 text-indigo-600 transition-transform ${showContact ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showContact && (
              <div className="mt-3 pt-3 border-t border-indigo-200 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-indigo-700 font-medium mb-1">
                      {booking.hotel?.owner?.name || 'Hotel Owner'}
                    </p>
                    {booking.hotel?.owner?.mobileNumber ? (
                      <p className="text-lg font-bold text-indigo-900">
                        {booking.hotel.owner.mobileNumber}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 italic">
                        Contact info not available
                      </p>
                    )}
                  </div>
                  {booking.hotel?.owner?.mobileNumber && (
                    <a
                      href={`tel:${booking.hotel.owner.mobileNumber}`}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all text-sm font-semibold"
                    >
                      Call Now
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-5 pt-5 border-t border-gray-100 flex items-center text-xs text-gray-500">
        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Booked on {format(new Date(booking.createdAt), 'MMM dd, yyyy')}
      </div>
    </div>
  )
}

export default BookingCard