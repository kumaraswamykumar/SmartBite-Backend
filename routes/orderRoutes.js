const express = require('express')

const router = express.Router()

const authenticateToken = require('../middleware/authMiddleware')

const authorizeRoles = require('../middleware/roleMiddleware')

const {
  createOrder,
  getOrders,
  updateOrderStatus,
} = require('../controllers/orderController')

// CUSTOMER CREATE ORDER
router.post(
  '/',
  authenticateToken,
  authorizeRoles('customer'),
  createOrder,
)

// GET ORDERS
router.get(
  '/',
  authenticateToken,
  getOrders,
)

// UPDATE STATUS
router.put(
  '/:id/status',
  authenticateToken,
  authorizeRoles(
    'owner',
    'delivery',
    'admin',
  ),
  updateOrderStatus,
)

module.exports = router