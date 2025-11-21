const User = require('../models/User')
const crypto = require('crypto')
const sendEmail = require('../utils/emailService')

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body

    const user = await User.findOne({ email })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email',
      })
    }

    // Check if user is OAuth user
    if (user.provider && user.provider !== 'local') {
      return res.status(400).json({
        success: false,
        message: `This account uses ${user.provider} login. Please use ${user.provider} to sign in.`,
      })
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')

    // Hash token and save to user
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000 // 30 minutes

    await user.save()

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    // Email template
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 15px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>You requested to reset your password. Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            <p><strong>This link will expire in 30 minutes.</strong></p>
            <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
            <p>For security reasons, please don't share this link with anyone.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Voyage D'Amz. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request - Voyage D\'Amz',
        html,
      })

      res.status(200).json({
        success: true,
        message: 'Password reset email sent! Check your inbox.',
      })
    } catch (error) {
      user.resetPasswordToken = undefined
      user.resetPasswordExpire = undefined
      await user.save()

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent. Please try again later.',
      })
    }
  } catch (error) {
    console.error('Forgot Password Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params
    const { password } = req.body

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      })
    }

    // Hash the token from URL
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    })

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
      })
    }

    // Set new password
    user.password = password
    user.resetPasswordToken = undefined
    user.resetPasswordExpire = undefined
    await user.save()

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now login with your new password.',
    })
  } catch (error) {
    console.error('Reset Password Error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}