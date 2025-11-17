// testAdminLogin.js
const mongoose = require('mongoose')
require('dotenv').config()
const User = require('../models/User')

const testAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    const admin = await User.findOne({ email: 'admin@voyagedamz.com' }).select('+password')
    
    if (!admin) {
      console.log('❌ Admin user not found!')
    } else {
      console.log('✅ Admin user found:')
      console.log('Name:', admin.name)
      console.log('Email:', admin.email)
      console.log('Role:', admin.role)
      console.log('Password Hash exists:', !!admin.password)
      
      // Test password
      const isMatch = await admin.comparePassword('Admin@123')
      console.log('Password matches:', isMatch)
    }
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

testAdmin()