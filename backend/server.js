const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const connectDB = require('./config/db')

// Load env vars
dotenv.config()

// Connect to database
connectDB()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Import booking controller for hotel booking
const { createBooking } = require('./controllers/bookingController')
const { protect } = require('./middleware/auth')

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/hotels', require('./routes/hotels'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/reviews', require('./routes/reviews'))

// Special route for booking hotels (POST /api/hotels/:id/book)
app.post('/api/hotels/:id/book', protect, createBooking)

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    success: false,
    message: err.message || 'Server Error',
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})