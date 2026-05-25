const initializeDB = require('../database/db')

// Helper function to check if the current user owns the restaurant that the menu item belongs to
const checkRestaurantOwnership = async (db, restaurantId, ownerId) => {
  const query = 'SELECT owner_id FROM restaurants WHERE id = ?'
  const restaurant = db.prepare(query).get(restaurantId)
  return restaurant && Number(restaurant.owner_id) === Number(ownerId)
}

const createMenuItem = async (req, res) => {
  try {
    const db = initializeDB()
    const { restaurant_id, name, description, price, category, image_url, is_available } = req.body
    const ownerId = req.user.id

    if (!restaurant_id || !name || price === undefined || !category) {
      return res.status(400).json({ error: 'Restaurant ID, name, price, and category are required' })
    }

    if (category !== 'veg' && category !== 'non-veg') {
      return res.status(400).json({ error: 'Category must be veg or non-veg' })
    }

    const owns = await checkRestaurantOwnership(db, restaurant_id, ownerId)
    if (!owns) {
      return res.status(403).json({ error: 'Access denied: You do not own this restaurant' })
    }

    const defaultImg = image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop'
    const available = is_available !== undefined ? is_available : 1

    const query = `
      INSERT INTO menu_items (restaurant_id, name, description, price, category, image_url, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    const result = db.prepare(query).run(restaurant_id, name, description, price, category, defaultImg, available)

    res.status(201).json({
      message: 'Menu item created successfully',
      menuItemId: Number(result.lastInsertRowid),
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const updateMenuItem = async (req, res) => {
  try {
    const db = initializeDB()
    const { id } = req.params
    const { name, description, price, category, image_url, is_available } = req.body
    const ownerId = req.user.id

    // Find the menu item
    const itemQuery = 'SELECT * FROM menu_items WHERE id = ?'
    const item = db.prepare(itemQuery).get(id)
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' })
    }

    // Check ownership of the restaurant
    const owns = await checkRestaurantOwnership(db, item.restaurant_id, ownerId)
    if (!owns) {
      return res.status(403).json({ error: 'Access denied: You do not own this restaurant' })
    }

    const updatedName = name || item.name
    const updatedDescription = description !== undefined ? description : item.description
    const updatedPrice = price !== undefined ? price : item.price
    const updatedCategory = category || item.category
    const updatedImg = image_url || item.image_url
    const updatedAvailable = is_available !== undefined ? is_available : item.is_available

    if (category && category !== 'veg' && category !== 'non-veg') {
      return res.status(400).json({ error: 'Category must be veg or non-veg' })
    }

    const updateQuery = `
      UPDATE menu_items
      SET name = ?, description = ?, price = ?, category = ?, image_url = ?, is_available = ?
      WHERE id = ?
    `
    db.prepare(updateQuery).run(
      updatedName,
      updatedDescription,
      updatedPrice,
      updatedCategory,
      updatedImg,
      updatedAvailable,
      id
    )

    res.json({ message: 'Menu item updated successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const deleteMenuItem = async (req, res) => {
  try {
    const db = initializeDB()
    const { id } = req.params
    const ownerId = req.user.id

    // Find the menu item
    const itemQuery = 'SELECT * FROM menu_items WHERE id = ?'
    const item = db.prepare(itemQuery).get(id)
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' })
    }

    // Check ownership of the restaurant
    const owns = await checkRestaurantOwnership(db, item.restaurant_id, ownerId)
    if (!owns) {
      return res.status(403).json({ error: 'Access denied: You do not own this restaurant' })
    }

    const deleteQuery = 'DELETE FROM menu_items WHERE id = ?'
    db.prepare(deleteQuery).run(id)

    res.json({ message: 'Menu item deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = { createMenuItem, updateMenuItem, deleteMenuItem }
