const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const User = require('../models/User')

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Check if admin exists
    const existingAdmin = await User.findOne({ email: 'admin@voyagedamz.com' })
    
    if (existingAdmin) {
      console.log('Admin user already exists!')
      process.exit(0)
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin@123', 12)
    
    const admin = await User.create({
      name: 'admin',
      email: 'admin@voyagedamz.com',
      password: hashedPassword,
      role: 'admin',
      mobileNumber: '+94712771424'
    })

    console.log('✅ Admin user created successfully!')
    console.log('Email: admin@voyagedamz.com')
    console.log('Password: Admin@123')
    console.log('Please change the password after first login!')
    
    process.exit(0)
  } catch (error) {
    console.error('Error creating admin:', error)
    process.exit(1)
  }
}

createAdmin()