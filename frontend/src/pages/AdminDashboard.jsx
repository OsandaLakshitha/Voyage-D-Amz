import { useState, useEffect } from 'react'
import api from '../utils/api'
import { format } from 'date-fns'
import ProfileTab from '../components/ProfileTab'
import toast from 'react-hot-toast'

const AdminDashboard = () => {
  const [stats, setStats] = useState({})
  const [hotels, setHotels] = useState([])
  const [bookings, setBookings] = useState([])
  const [promoCodes, setPromoCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('overview')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (activeTab !== 'profile') {
      fetchData()
    }
  }, [filter, activeTab])

  const fetchData = async () => {
    try {
      const [statsRes, hotelsRes, bookingsRes, promosRes] = await Promise.all([
        api.get(`/admin/stats?period=${filter}`),
        api.get('/hotels'),
        api.get('/admin/bookings'),
        api.get('/admin/promo-codes'),
      ])
      
      setStats(statsRes.data)
      setHotels(hotelsRes.data.hotels)
      setBookings(bookingsRes.data.bookings)
      setPromoCodes(promosRes.data.promoCodes)
    } catch (error) {
      console.error(error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteHotel = async (hotelId, hotelName) => {
    if (!window.confirm(`Are you sure you want to delete "${hotelName}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(hotelId)
    try {
      await api.delete(`/admin/hotels/${hotelId}`)
      toast.success('Hotel deleted successfully')
      setHotels(hotels.filter(h => h._id !== hotelId))
      fetchData()
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to delete hotel')
    } finally {
      setDeletingId(null)
    }
  }

  const handleDeletePromo = async (promoId, promoCode) => {
    if (!window.confirm(`Are you sure you want to delete promo code "${promoCode}"?`)) {
      return
    }

    setDeletingId(promoId)
    try {
      await api.delete(`/admin/promo-codes/${promoId}`)
      toast.success('Promo code deleted successfully')
      setPromoCodes(promoCodes.filter(p => p._id !== promoId))
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to delete promo code')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 animate-fadeIn">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-lg text-gray-600">Manage platform, monitor revenue & oversee operations</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 stagger-animation">
          {/* Total Hotels */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <p className="text-blue-100 text-sm font-medium mb-1">Total Hotels</p>
            <p className="text-5xl font-bold">{stats.totalHotels || 0}</p>
          </div>

          {/* Total Bookings */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <p className="text-green-100 text-sm font-medium mb-1">Total Bookings</p>
            <p className="text-5xl font-bold">{stats.totalBookings || 0}</p>
          </div>

          {/* Platform Revenue */}
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-purple-100 text-sm font-medium mb-1">Platform Revenue</p>
            <p className="text-5xl font-bold">${stats.totalRevenue?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Commission (20%) */}
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="text-yellow-100 text-sm font-medium mb-1">Our Commission (20%)</p>
            <p className="text-5xl font-bold">${stats.platformCommission?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="mb-8 flex justify-end animate-fadeIn">
          <div className="bg-white rounded-xl shadow-md p-2 border border-gray-100 inline-flex gap-2">
            {['all', '7days', 'month', 'year'].map((period) => (
              <button
                key={period}
                onClick={() => setFilter(period)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  filter === period
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {period === 'all' ? 'All Time' : period === '7days' ? 'Last 7 Days' : period === 'month' ? 'This Month' : 'This Year'}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {['overview', 'hotels', 'bookings', 'promos', 'profile'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`${
                    activeTab === tab
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base capitalize transition-all flex items-center gap-2`}
                >
                  {tab === 'overview' && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  )}
                  {tab === 'profile' && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  )}
                  {tab === 'profile' ? 'Profile Settings' : tab}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Revenue Breakdown */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Revenue Breakdown
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-6 rounded-xl">
                  <p className="text-gray-600 text-sm font-medium mb-2">Gross Revenue</p>
                  <p className="text-4xl font-bold text-gray-900 mb-1">${stats.totalRevenue?.toFixed(2) || '0.00'}</p>
                  <p className="text-sm text-gray-500">Total booking value</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-green-500 p-6 rounded-xl">
                  <p className="text-gray-600 text-sm font-medium mb-2">Owner Earnings (80%)</p>
                  <p className="text-4xl font-bold text-gray-900 mb-1">${stats.ownerEarnings?.toFixed(2) || '0.00'}</p>
                  <p className="text-sm text-gray-500">Paid to hotel owners</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-l-4 border-purple-500 p-6 rounded-xl">
                  <p className="text-gray-600 text-sm font-medium mb-2">Platform Commission (20%)</p>
                  <p className="text-4xl font-bold text-purple-600 mb-1">${stats.platformCommission?.toFixed(2) || '0.00'}</p>
                  <p className="text-sm text-gray-500">Your earnings</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Platform Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                  <p className="text-blue-600 text-sm font-semibold mb-2">Active Hotels</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalHotels || 0}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                  <p className="text-green-600 text-sm font-semibold mb-2">Active Promos</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.activePromos || 0}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-5 border border-purple-100">
                  <p className="text-purple-600 text-sm font-semibold mb-2">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalUsers || 0}</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-5 border border-yellow-100">
                  <p className="text-yellow-600 text-sm font-semibold mb-2">Avg Booking Value</p>
                  <p className="text-3xl font-bold text-gray-900">${stats.avgBookingValue?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hotels' && (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 animate-fadeIn">
            <div className="p-6 border-b bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-2xl font-bold text-gray-900">All Hotels on Platform ({hotels.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Hotel</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Owner</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Price/Night</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Amenities</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {hotels.map((hotel) => (
                    <tr key={hotel._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img
                            src={hotel.images?.[0] || 'https://via.placeholder.com/50'}
                            alt={hotel.name}
                            className="w-16 h-16 rounded-xl object-cover mr-4"
                          />
                          <div>
                            <div className="text-sm font-bold text-gray-900">{hotel.name}</div>
                            <div className="text-xs text-gray-500">{hotel._id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">{hotel.owner?.name}</div>
                        <div className="text-xs text-gray-500">{hotel.owner?.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {hotel.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                        ${hotel.pricePerNight}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">{hotel.amenities?.length || 0} amenities</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(hotel.createdAt), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleDeleteHotel(hotel._id, hotel.name)}
                          disabled={deletingId === hotel._id}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {deletingId === hotel._id ? (
                            <>
                              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Deleting...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 animate-fadeIn">
            <div className="p-6 border-b bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-2xl font-bold text-gray-900">All Platform Bookings ({bookings.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Booking ID</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Hotel</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Guest</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Dates</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Commission (20%)</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-mono text-gray-500">...{booking._id.slice(-8)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{booking.hotel?.name}</div>
                        <div className="text-xs text-gray-500">{booking.hotel?.location}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 font-medium">{booking.user?.name}</div>
                        <div className="text-xs text-gray-500">{booking.user?.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="text-gray-900">{format(new Date(booking.checkIn), 'MMM dd')}</div>
                        <div className="text-gray-500 text-xs">to {format(new Date(booking.checkOut), 'MMM dd, yyyy')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                        ${booking.totalAmount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-purple-600">
                        ${(booking.totalAmount * 0.2).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'promos' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 animate-fadeIn">
            <div className="p-6 border-b bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">All Promo Codes ({promoCodes.length})</h3>
              <p className="text-gray-600">Monitor all promotional codes across the platform</p>
            </div>
            <div className="p-6">
              {promoCodes.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <p className="text-gray-600">No promo codes created yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {promoCodes.map((promo) => (
                    <div key={promo._id} className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-indigo-300 transition-all relative">
                      <button
                        onClick={() => handleDeletePromo(promo._id, promo.code)}
                        disabled={deletingId === promo._id}
                        className="absolute top-4 right-4 bg-red-100 hover:bg-red-600 hover:text-white text-red-600 p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete promo code"
                      >
                        {deletingId === promo._id ? (
                          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                      
                      <div className="flex items-start justify-between mb-4 pr-8">
                        <div>
                          <p className="font-bold text-2xl text-gray-900 mb-1">{promo.code}</p>
                          <p className="text-sm text-gray-600 font-medium">{promo.hotel?.name}</p>
                        </div>
                        <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-md ${
                          promo.discount >= 40 ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' :
                          promo.discount >= 25 ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white' :
                          'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                        }`}>
                          {promo.discount}% OFF
                        </span>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          Owner: {promo.hotel?.owner?.name}
                        </div>
                        <div className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Valid: {format(new Date(promo.validFrom), 'MMM dd')} - {format(new Date(promo.validUntil), 'MMM dd, yyyy')}
                        </div>
                        <div className="pt-2 border-t">
                          <p className={`font-bold text-sm ${promo.isActive ? 'text-green-600' : 'text-red-600'}`}>
                            {promo.isActive ? '✓ Active' : '✗ Inactive'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'profile' && <ProfileTab />}
      </div>
    </div>
  )
}

export default AdminDashboard