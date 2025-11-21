const GoogleStrategy = require('passport-google-oauth20').Strategy
const User = require('../models/User')

module.exports = function (passport) {
  // Google Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: 'http://localhost:5000/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log('Google OAuth Profile:', profile.displayName, profile.emails[0].value)

          let user = await User.findOne({ googleId: profile.id })

          if (user) {
            console.log('Existing Google user found:', user.email)
            return done(null, user)
          }

          // Check if user exists with same email
          user = await User.findOne({ email: profile.emails[0].value })

          if (user) {
            console.log('Linking Google account to existing user:', user.email)
            user.googleId = profile.id
            user.provider = 'google'
            await user.save()
            return done(null, user)
          }

          // Create new user
          console.log('Creating new Google user:', profile.emails[0].value)
          user = await User.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            provider: 'google',
            password: 'oauth-user-' + Math.random().toString(36).slice(-8),
          })

          console.log('New Google user created:', user.email)
          done(null, user)
        } catch (error) {
          console.error('Google OAuth Error:', error)
          done(error, null)
        }
      }
    )
  )

  passport.serializeUser((user, done) => {
    done(null, user.id)
  })

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id)
      done(null, user)
    } catch (error) {
      done(error, null)
    }
  })
}