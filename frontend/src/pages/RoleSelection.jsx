import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const RoleSelection = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { checkAuth } = useAuth()
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState('user')
  const [mobileNumber, setMobileNumber] = useState('')
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      toast.error('Invalid access. Please login again.')
      navigate('/login')
    } else {
      // Store token temporarily
      localStorage.setItem('temp_token', token)
    }
  }, [token, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (selectedRole === 'owner' && !mobileNumber) {
      toast.error('Mobile number is required for hotel owners')
      return
    }

    setLoading(true)

    try {
      // Set the token for this request
      const tempToken = localStorage.getItem('temp_token')
      
      const { data } = await api.put(
        '/auth/update-oauth-role',
        {
          role: selectedRole,
          mobileNumber: selectedRole === 'owner' ? mobileNumber : undefined,
        },
        {
          headers: {
            Authorization: `Bearer ${tempToken}`,
          },
        }
      )

      // Remove temp token and set real token
      localStorage.removeItem('temp_token')
      localStorage.setItem('token', tempToken)

      toast.success(`Account created as ${selectedRole === 'owner' ? 'Hotel Owner' : 'Guest'}!`)
      
      // Refresh auth state
      await checkAuth()

      // Redirect based on role
      if (selectedRole === 'owner') {
        navigate('/owner/dashboard')
      } else {
        navigate('/')
      }
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to update role')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-10 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl mb-5 shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
            <p className="text-gray-600">Tell us how you'll be using Voyage D'Amz</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                I want to use this platform as:
              </label>
              
              <div className="space-y-3">
                {/* Guest Option */}
                <div
                  onClick={() => setSelectedRole('user')}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                    selectedRole === 'user'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-300 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedRole === 'user' ? 'border-indigo-600' : 'border-gray-300'
                    }`}>
                      {selectedRole === 'user' && (
                        <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <span className="font-bold text-gray-900">Guest</span>
                      </div>
                      <p className="text-sm text-gray-600">Browse and book hotels for your trips</p>
                    </div>
                  </div>
                </div>

                {/* Owner Option */}
                <div
                  onClick={() => setSelectedRole('owner')}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                    selectedRole === 'owner'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-300 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedRole === 'owner' ? 'border-indigo-600' : 'border-gray-300'
                    }`}>
                      {selectedRole === 'owner' && (
                        <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span className="font-bold text-gray-900">Hotel Owner</span>
                      </div>
                      <p className="text-sm text-gray-600">List and manage your hotel properties</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Number - Show only for owners */}
            {selectedRole === 'owner' && (
              <div className="animate-fadeIn">
                <label htmlFor="mobile" className="block text-sm font-semibold text-gray-700 mb-2">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="mobile"
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="+1 (555) 000-0000"
                />
                <p className="mt-2 text-xs text-gray-500">
                  📞 This will be shared with guests after they book your hotel
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-3.5 rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Setting up...
                </span>
              ) : (
                'Continue'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RoleSelection