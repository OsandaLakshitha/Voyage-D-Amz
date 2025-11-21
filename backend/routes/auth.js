const express = require('express')
const passport = require('passport')
const jwt = require('jsonwebtoken')
const { register, login, getMe } = require('../controllers/authController')
const { forgotPassword, resetPassword } = require('../controllers/passwordController')
const { updateOAuthRole } = require('../controllers/oauthController')
const { protect } = require('../middleware/auth')

const router = express.Router()

// Regular auth routes
router.post('/register', register)
router.post('/login', login)
router.get('/me', protect, getMe)

// Password reset routes
router.post('/forgot-password', forgotPassword)
router.put('/reset-password/:token', resetPassword)

// OAuth role update
router.put('/update-oauth-role', protect, updateOAuthRole)

// Google OAuth routes
router.get(
  '/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    session: false
  })
)

router.get(
  '/google/callback',
  passport.authenticate('google', { 
    session: false, 
    failureRedirect: `${process.env.FRONTEND_URL}/login` 
  }),
  (req, res) => {
    try {
      // Generate JWT token
      const token = jwt.sign(
        { id: req.user._id }, 
        process.env.JWT_SECRET, 
        { expiresIn: '30d' }
      )

      // Check if this is a new OAuth user (role is still default 'user')
      // AND they just signed up (createdAt is very recent)
      const isNewUser = req.user.role === 'user' && 
                        req.user.provider === 'google' &&
                        !req.user.mobileNumber &&
                        (new Date() - new Date(req.user.createdAt)) < 60000 // Less than 1 minute old

      if (isNewUser) {
        // Redirect to role selection page
        return res.redirect(`${process.env.FRONTEND_URL}/role-selection?token=${token}`)
      }

      // Existing user - redirect to auth callback
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`)
    } catch (error) {
      console.error('OAuth Callback Error:', error)
      res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`)
    }
  }
)

module.exports = router