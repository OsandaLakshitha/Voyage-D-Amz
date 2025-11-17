import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

// Amenities with icons
const AMENITIES = [
  { name: 'Air Conditioning', icon: '❄️' },
  { name: 'Bedroom and Laundry', icon: '🛏️' },
  { name: 'Hanger', icon: '👔' },
  { name: 'Internet - WiFi', icon: '📶' },
  { name: 'Ocean View', icon: '🌊' },
  { name: 'Toiletries', icon: '🧴' },
  { name: 'Views', icon: '🏞️' },
  { name: 'Bathroom', icon: '🚿' },
  { name: 'Extra Pillows & Linens', icon: '🛌' },
  { name: 'Hot Water', icon: '♨️' },
  { name: 'Iron', icon: '👕' },
  { name: 'Pool', icon: '🏊' },
  { name: 'Towel', icon: '🧺' },
  { name: 'Wardrobe', icon: '🚪' },
  { name: 'BBQ', icon: '🍖' },
  { name: 'Hair Dryer', icon: '💇' },
  { name: 'In-House Chef', icon: '👨‍🍳' },
  { name: 'Kitchen', icon: '🍳' },
  { name: 'Safe', icon: '🔒' },
  { name: 'TV', icon: '📺' },
]

const AddHotel = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    pricePerNight: '',
    images: ['', '', '', ''],
    amenities: [],
  })

  useEffect(() => {
    if (id) {
      fetchHotel()
    }
  }, [id])

  const fetchHotel = async () => {
    try {
      const { data } = await api.get(`/hotels/${id}`)
      const hotel = data.hotel
      setFormData({
        name: hotel.name,
        description: hotel.description,
        location: hotel.location,
        pricePerNight: hotel.pricePerNight,
        images: [...hotel.images, '', '', '', ''].slice(0, 4),
        amenities: hotel.amenities || [],
      })
    } catch (error) {
      console.error(error)
      navigate('/owner/dashboard')
    }
  }

  const handleImageChange = (index, value) => {
    const newImages = [...formData.images]
    newImages[index] = value
    setFormData({ ...formData, images: newImages })
  }

  const toggleAmenity = (amenityName) => {
    const newAmenities = formData.amenities.includes(amenityName)
      ? formData.amenities.filter(a => a !== amenityName)
      : [...formData.amenities, amenityName]
    
    setFormData({ ...formData, amenities: newAmenities })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const dataToSend = {
        ...formData,
        images: formData.images.filter(img => img.trim() !== ''),
      }

      if (id) {
        await api.put(`/hotels/${id}`, dataToSend)
        toast.success('Hotel updated successfully!')
      } else {
        await api.post('/hotels', dataToSend)
        toast.success('Hotel created successfully!')
      }
      navigate('/owner/dashboard')
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="mb-10 animate-fadeIn">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {id ? 'Edit Hotel' : 'Add New Hotel'}
          </h1>
          <p className="text-lg text-gray-600">Fill in the details to {id ? 'update' : 'create'} your hotel listing</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 animate-slideUp">
          <div className="space-y-8">
            {/* Basic Info */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-5">Basic Information</h3>
              <div className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Hotel Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Grand Plaza Hotel"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="description"
                    required
                    rows={5}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    placeholder="Describe your hotel, amenities, and what makes it special..."
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    {formData.description.length} characters
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-2">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="location"
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="New York, NY"
                    />
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
                      Price Per Night ($) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">$</span>
                      <input
                        id="price"
                        type="number"
                        required
                        min="1"
                        value={formData.pricePerNight}
                        onChange={(e) => setFormData({ ...formData, pricePerNight: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="150"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-5">Amenities</h3>
              <p className="text-sm text-gray-600 mb-5">Select all amenities available at your hotel</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {AMENITIES.map((amenity) => (
                  <button
                    key={amenity.name}
                    type="button"
                    onClick={() => toggleAmenity(amenity.name)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                      formData.amenities.includes(amenity.name)
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <span className="text-xl">{amenity.icon}</span>
                    <span className="text-sm font-medium">{amenity.name}</span>
                    {formData.amenities.includes(amenity.name) && (
                      <svg className="w-4 h-4 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-gray-500">
                {formData.amenities.length} amenities selected
              </p>
            </div>

            {/* Images */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-5">Hotel Images</h3>
              <p className="text-sm text-gray-600 mb-4">Add up to 4 image URLs. First image will be the main display.</p>
              <div className="space-y-4">
                {formData.images.map((image, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 w-20">Image {index + 1}</span>
                      <input
                        type="url"
                        value={image}
                        onChange={(e) => handleImageChange(index, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder={`https://example.com/image${index + 1}.jpg`}
                      />
                    </div>
                    {image && (
                      <img
                        src={image}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-40 object-cover rounded-xl border border-gray-200"
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-4 rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 font-bold text-lg shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {id ? 'Updating...' : 'Creating...'}
                </span>
              ) : (
                id ? 'Update Hotel' : 'Create Hotel'
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/owner/dashboard')}
              className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddHotel