const express = require('express')
const authenticateToken = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')
const {
  registerUser,
  loginUser,
  getUsers,
} = require('../controllers/authController')

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)

// View all users (admin only)
router.get('/users', authenticateToken, authorizeRoles('admin'), getUsers)

module.exports = router