const express = require('express')
const authenticateToken = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')

const {
  registerUser,
  loginUser,
  getUsers
} = require('../controllers/authController')

const router = express.Router()

// AUTH ROUTES
router.post('/register', registerUser)
router.post('/login', loginUser)

// ADMIN ONLY - GET ALL USERS
router.get(
  '/users',
  authenticateToken,
  authorizeRoles('admin'),
  getUsers
)

module.exports = router