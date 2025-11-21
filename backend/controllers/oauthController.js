const User = require('../models/User')

// Update OAuth user role
exports.updateOAuthRole = async (req, res) => {
  try {
    const { role, mobileNumber } = req.body
    const userId = req.user.id

    // Validate role
    if (!['user', 'owner'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "user" or "owner"',
      })
    }

    // Validate mobile number for owners
    if (role === 'owner' && !mobileNumber) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is required for hotel owners',
      })
    }

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Update user
    user.role = role
    if (mobileNumber) {
      user.mobileNumber = mobileNumber
    }

    await user.save()

    res.status(200).json({
      success: true,
      message: 'Role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobileNumber: user.mobileNumber,
        provider: user.provider,
      },
    })
  } catch (error) {
    console.error('Update OAuth Role Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}