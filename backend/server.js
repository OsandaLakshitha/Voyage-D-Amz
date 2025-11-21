const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const passport = require('passport')
const session = require('express-session')
const connectDB = require('./config/db')

// ============================================
// LOAD ENVIRONMENT VARIABLES FIRST
// ============================================
dotenv.config()

// ============================================
// CONNECT TO DATABASE
// ============================================
connectDB()

const app = express()

// ============================================
// PASSPORT CONFIGURATION (MUST BE AFTER dotenv.config())
// ============================================
require('./config/passport')(passport)

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Session middleware (required for passport)
app.use(
  session({
    secret: process.env.JWT_SECRET || 'fallback-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
)

// Passport middleware (MUST BE AFTER SESSION)
app.use(passport.initialize())
app.use(passport.session())

// ============================================
// IMPORT CONTROLLERS
// ============================================
const { createBooking } = require('./controllers/bookingController')
const { protect } = require('./middleware/auth')

// ============================================
// ROUTES
// ============================================
app.use('/api/auth', require('./routes/auth'))
app.use('/api/profile', require('./routes/profile'))
app.use('/api/hotels', require('./routes/hotels'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/reviews', require('./routes/reviews'))

// Special route for booking hotels
app.post('/api/hotels/:id/book', protect, createBooking)

// ============================================
// HEALTH CHECK
// ============================================
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'Server is running',
    oauth: process.env.GOOGLE_CLIENT_ID ? 'Configured ✅' : 'Not configured ❌'
  })
})

// ============================================
// ERROR HANDLER
// ============================================
app.use((err, req, res, next) => {
  console.error('Error:', err.stack)
  res.status(500).json({
    success: false,
    message: err.message || 'Server Error',
  })
})

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📧 Email service: ${process.env.EMAIL_USER ? 'Configured ✅' : 'Not configured ❌'}`)
  console.log(`🔐 Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? 'Configured ✅' : 'Not configured ❌'}`)
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'Not set ❌'}`)
})