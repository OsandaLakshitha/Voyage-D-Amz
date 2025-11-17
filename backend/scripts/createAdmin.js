const mongoose = require('mongoose')
require('dotenv').config()

const User = require('../models/User')

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Delete existing admin if exists
    await User.deleteOne({ email: 'admin@voyagedamz.com' })
    console.log('Cleared any existing admin user')

    // Create admin user - let the pre-save hook hash the password
    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@voyagedamz.com',
      password: 'Admin@123', // Plain text - model will hash it automatically
      role: 'admin',
      mobileNumber: '+94712771424'
    })

    console.log('✅ Admin user created successfully!')
    console.log('Email: admin@voyagedamz.com')
    console.log('Password: Admin@123')
    console.log('Role:', admin.role)
    
    process.exit(0)
  } catch (error) {
    console.error('Error creating admin:', error)
    process.exit(1)
  }
}

createAdmin()