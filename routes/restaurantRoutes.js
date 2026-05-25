const express = require('express')
const authenticateToken = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')
const {
  createRestaurant,
  getRestaurants,
  getRestaurantById,
} = require('../controllers/restaurantController')

const router = express.Router()

// Create restaurant (owner only)
router.post('/', authenticateToken, authorizeRoles('owner'), createRestaurant)
// Get all restaurants (public)
router.get('/', getRestaurants)
// Get single restaurant by id (public)
router.get('/:id', getRestaurantById)

module.exports = router
