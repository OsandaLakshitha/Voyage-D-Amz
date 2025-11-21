import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import AuthCallback from './pages/AuthCallback'
import RoleSelection from './pages/RoleSelection'  // ← Add this
import AdminDashboard from './pages/AdminDashboard'
import OwnerDashboard from './pages/OwnerDashboard'
import AddHotel from './pages/AddHotel'
import HotelDetails from './pages/HotelDetails'
import MyBookings from './pages/MyBookings'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/role-selection" element={<RoleSelection />} />  {/* ← Add this */}
          <Route path="/hotel/:id" element={<HotelDetails />} />
          
          {/* Protected Routes */}
          <Route path="/my-bookings" element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          } />
          
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          
          {/* Owner & Admin Routes */}
          <Route path="/owner/dashboard" element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <OwnerDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/owner/add-hotel" element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <AddHotel />
            </ProtectedRoute>
          } />
          
          <Route path="/owner/edit-hotel/:id" element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <AddHotel />
            </ProtectedRoute>
          } />
          
          {/* Admin Only Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App