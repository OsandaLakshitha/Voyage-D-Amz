const User = require('../models/User')
const jwt = require('jsonwebtoken')

// Generate JWT Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  })
}

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, mobileNumber } = req.body

    // Check if user exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      })
    }

    // Validate mobile number for owners and admins
    if ((role === 'owner' || role === 'admin') && !mobileNumber) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is required for hotel owners',
      })
    }

    // Create user
    const userData = {
      name,
      email,
      password,
      role: role || 'user',
    }

    // Add mobile number if provided
    if (mobileNumber) {
      userData.mobileNumber = mobileNumber
    }

    const user = await User.create(userData)

    // Generate token
    const token = signToken(user._id)

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobileNumber: user.mobileNumber,
      },
    })
  } catch (error) {
    console.error('Register Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      })
    }

    // Find user and include password
    const user = await User.findOne({ email }).select('+password')

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Generate token
    const token = signToken(user._id)

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobileNumber: user.mobileNumber,
      },
    })
  } catch (error) {
    console.error('Login Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get current user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobileNumber: user.mobileNumber,
      },
    })
  } catch (error) {
    console.error('GetMe Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}