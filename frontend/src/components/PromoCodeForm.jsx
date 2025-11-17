import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'

const PromoCodeForm = ({ hotelId, onSuccess }) => {
  const [formData, setFormData] = useState({
    code: '',
    discount: '',
    validFrom: '',
    validUntil: '',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.discount > 50) {
      toast.error('Maximum discount is 50%')
      return
    }

    setLoading(true)
    try {
      await api.post(`/hotels/${hotelId}/promo-codes`, formData)
      toast.success('Promo code created successfully!')
      setFormData({ code: '', discount: '', validFrom: '', validUntil: '' })
      if (onSuccess) onSuccess()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <h3 className="text-xl font-bold text-gray-900 mb-5">Create Promo Code</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Promo Code
          </label>
          <input
            type="text"
            required
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="SUMMER2024"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Discount (%) - Max 50%
          </label>
          <input
            type="number"
            required
            min="1"
            max="50"
            value={formData.discount}
            onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="20"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Valid From
          </label>
          <input
            type="date"
            required
            value={formData.validFrom}
            onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Valid Until
          </label>
          <input
            type="date"
            required
            value={formData.validUntil}
            onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>
      
      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 font-semibold transition-all shadow-md hover:shadow-lg"
      >
        {loading ? 'Creating...' : 'Create Promo Code'}
      </button>
    </form>
  )
}

export default PromoCodeForm