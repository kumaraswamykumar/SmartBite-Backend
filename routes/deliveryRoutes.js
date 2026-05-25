const express = require('express')
const authenticateToken = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')
const {
  assignDelivery,
  getMyDeliveries,
} = require('../controllers/deliveryController')

const router = express.Router()

// Assign delivery (admin only)
router.post('/assign', authenticateToken, authorizeRoles('admin'), assignDelivery)
// Get my deliveries (delivery partner only)
router.get('/my', authenticateToken, authorizeRoles('delivery'), getMyDeliveries)

module.exports = router
