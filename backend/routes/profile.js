const express = require('express')
const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/profileController')
const { protect } = require('../middleware/auth')

const router = express.Router()

router.use(protect) // All routes require authentication

router.get('/', getProfile)
router.put('/', updateProfile)
router.put('/change-password', changePassword)

module.exports = router