const initializeDB = require('../database/db')

const createRestaurant = async (req, res) => {
  try {
    const db = initializeDB()
    const { name, address, cuisine_type, image_url } = req.body
    const owner_id = req.user.id

    if (!name || !address || !cuisine_type) {
      return res.status(400).json({ error: 'Name, address, and cuisine type are required' })
    }

    const defaultImg = image_url || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop'

    const query = `
      INSERT INTO restaurants (name, address, cuisine_type, owner_id, rating, image_url)
      VALUES (?, ?, ?, ?, 4.0, ?)
    `
    const result = db.prepare(query).run(name, address, cuisine_type, owner_id, defaultImg)

    res.status(201).json({
      message: 'Restaurant created successfully',
      restaurantId: Number(result.lastInsertRowid),
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const getRestaurants = async (req, res) => {
  try {
    const db = initializeDB()
    const { search, cuisine } = req.query

    let query = 'SELECT * FROM restaurants WHERE 1=1'
    const params = []

    if (search) {
      query += ' AND (name LIKE ? OR cuisine_type LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    if (cuisine) {
      query += ' AND cuisine_type = ?'
      params.push(cuisine)
    }

    query += ' ORDER BY rating DESC'

    const restaurants = db.prepare(query).all(...params)
    res.json(restaurants)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const getRestaurantById = async (req, res) => {
  try {
    const db = initializeDB()
    const { id } = req.params

    const restaurantQuery = 'SELECT * FROM restaurants WHERE id = ?'
    const restaurant = db.prepare(restaurantQuery).get(id)

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' })
    }

    const menuQuery = 'SELECT * FROM menu_items WHERE restaurant_id = ?'
    const menuItems = db.prepare(menuQuery).all(id)

    res.json({
      ...restaurant,
      menu: menuItems,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = { createRestaurant, getRestaurants, getRestaurantById }
