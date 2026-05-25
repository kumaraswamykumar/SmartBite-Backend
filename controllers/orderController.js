const initializeDB = require('../database/db')

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const db = initializeDB()

    const { restaurant_id, items } = req.body
    const customer_id = req.user.id

    if (!restaurant_id) {
      return res.status(400).json({ error: 'Restaurant ID is required' })
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    let total_amount = 0
    const validItems = []

    for (const item of items) {
      const { menu_item_id, quantity } = item

      if (!menu_item_id || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid item data' })
      }

      const dbItem = db
        .prepare('SELECT * FROM menu_items WHERE id = ?')
        .get(menu_item_id)

      if (!dbItem) {
        return res.status(404).json({ error: 'Menu item not found' })
      }

      if (Number(dbItem.restaurant_id) !== Number(restaurant_id)) {
        return res.status(400).json({ error: 'Wrong restaurant item' })
      }

      if (dbItem.is_available !== 1) {
        return res.status(400).json({ error: `${dbItem.name} unavailable` })
      }

      total_amount += dbItem.price * quantity

      validItems.push({
        menu_item_id,
        quantity,
        price: dbItem.price,
      })
    }

    const orderResult = db
      .prepare(
        `INSERT INTO orders 
        (customer_id, restaurant_id, status, total_amount)
        VALUES (?, ?, 'Placed', ?)`
      )
      .run(customer_id, restaurant_id, total_amount)

    const order_id = Number(orderResult.lastInsertRowid)

    const insertItem = db.prepare(`
      INSERT INTO order_items 
      (order_id, menu_item_id, quantity, price)
      VALUES (?, ?, ?, ?)
    `)

    const tx = db.transaction(() => {
      for (const item of validItems) {
        insertItem.run(
          order_id,
          item.menu_item_id,
          item.quantity,
          item.price
        )
      }
    })

    tx()

    res.status(201).json({
      message: 'Order placed successfully',
      orderId: order_id,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// GET ORDERS
const getOrders = async (req, res) => {
  try {
    const db = initializeDB()

    const { id: userId, role } = req.user

    let query = ''
    let params = []

    if (role === 'customer') {
      query = `
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON o.restaurant_id = r.id
        WHERE o.customer_id = ?
        ORDER BY o.created_at DESC
      `
      params = [userId]
    }

    else if (role === 'owner') {
      query = `
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON o.restaurant_id = r.id
        WHERE r.owner_id = ?
        ORDER BY o.created_at DESC
      `
      params = [userId]
    }

    else if (role === 'delivery') {
      query = `
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON o.restaurant_id = r.id
        WHERE o.delivery_partner_id = ?
        ORDER BY o.created_at DESC
      `
      params = [userId]
    }

    else {
      query = `
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON o.restaurant_id = r.id
        ORDER BY o.created_at DESC
      `
    }

    const orders = db.prepare(query).all(...params)

    for (const order of orders) {
      const items = db.prepare(`
        SELECT 
          oi.*, 
          mi.name AS item_name,
          mi.image_url
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
      `).all(order.id)

      order.items = items
    }

    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
  try {
    const db = initializeDB()

    const { id } = req.params
    const { status } = req.body

    const valid = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered']

    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)

    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    db.prepare(`
      UPDATE orders 
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, id)

    res.json({ message: 'Order updated' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
}