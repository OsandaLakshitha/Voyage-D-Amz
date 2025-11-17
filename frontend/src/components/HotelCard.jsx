import { Link } from 'react-router-dom'

const HotelCard = ({ hotel }) => {
  const mainImage = hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80'

  return (
    <Link to={`/hotel/${hotel._id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 card-hover">
        <div className="relative h-64 overflow-hidden bg-gray-200">
          <img
            src={mainImage}
            alt={hotel.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          
          {hotel.activePromoCode && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-red-500 text-white shadow-xl">
                {hotel.activePromoCode.discount}% OFF
              </span>
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4">
            <div className="inline-flex items-center px-3 py-2 rounded-xl text-sm font-medium bg-white/95 backdrop-blur-sm text-gray-900 shadow-lg">
              <svg className="w-4 h-4 mr-1.5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              {hotel.location}
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {hotel.name}
          </h3>
          
          <p className="text-sm text-gray-600 mb-6 line-clamp-2 leading-relaxed">
            {hotel.description}
          </p>
          
          <div className="flex items-center justify-between pt-5 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium">Starting from</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold gradient-text">
                  ${hotel.pricePerNight}
                </span>
                <span className="text-sm text-gray-500 font-medium">/ night</span>
              </div>
            </div>
            
            <button className="px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl transition-all shadow-md hover:shadow-lg group-hover:scale-105">
              View Details
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default HotelCard