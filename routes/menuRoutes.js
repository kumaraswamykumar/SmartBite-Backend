const express = require('express')
const authenticateToken = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')
const {
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menuController')

const router = express.Router()

// Create menu item (owner only)
router.post('/', authenticateToken, authorizeRoles('owner'), createMenuItem)

// Edit menu item (owner only)
router.put('/:id', authenticateToken, authorizeRoles('owner'), updateMenuItem)

// Delete menu item (owner only)
router.delete('/:id', authenticateToken, authorizeRoles('owner'), deleteMenuItem)

module.exports = router