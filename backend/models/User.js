const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function() {
        // Password not required for OAuth users
        return !this.googleId
      },
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'owner', 'admin'],
      default: 'user',
    },
    mobileNumber: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          if (this.role === 'owner' || this.role === 'admin') {
            return v && v.length > 0
          }
          return true
        },
        message: 'Mobile number is required for hotel owners and admins'
      }
    },
    // OAuth Fields
    googleId: {
      type: String,
      sparse: true,
    },
    provider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    // Password Reset Fields
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
)

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 12)
  }
  
  next()
})

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model('User', userSchema)