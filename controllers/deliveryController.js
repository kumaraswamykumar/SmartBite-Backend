const initializeDB = require('../database/db')

// ASSIGN DELIVERY
const assignDelivery = async (req, res) => {
  try {
    const db = initializeDB()

    const { order_id, delivery_partner_id } = req.body

    if (!order_id || !delivery_partner_id) {
      return res.status(400).json({
        error: 'Order ID and Delivery Partner ID are required',
      })
    }

    const partner = db
      .prepare('SELECT id, name, role FROM users WHERE id = ?')
      .get(delivery_partner_id)

    if (!partner || partner.role !== 'delivery') {
      return res.status(400).json({
        error: 'Invalid delivery partner',
      })
    }

    const order = db
      .prepare('SELECT id FROM orders WHERE id = ?')
      .get(order_id)

    if (!order) {
      return res.status(404).json({
        error: 'Order not found',
      })
    }

    const transaction = db.transaction(() => {
      db.prepare(
        `UPDATE orders 
         SET delivery_partner_id = ?, status = 'Out for Delivery'
         WHERE id = ?`
      ).run(delivery_partner_id, order_id)

      db.prepare(
        `INSERT OR REPLACE INTO deliveries
         (order_id, delivery_partner_id, status, updated_at)
         VALUES (?, ?, 'Assigned', CURRENT_TIMESTAMP)`
      ).run(order_id, delivery_partner_id)
    })

    transaction()

    res.json({
      message: 'Delivery assigned successfully',
      delivery: {
        order_id,
        delivery_partner_id,
        delivery_partner_name: partner.name,
      },
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// GET DELIVERY HISTORY
const getMyDeliveries = async (req, res) => {
  try {
    const db = initializeDB()
    const partnerId = req.user.id

    const deliveries = db.prepare(`
      SELECT 
        d.id as delivery_id,
        d.status as delivery_status,
        d.updated_at,

        o.id as order_id,
        o.status as order_status,
        o.total_amount,
        o.created_at,

        r.name as restaurant_name,
        r.address as restaurant_address,

        u.name as customer_name,
        u.email as customer_email

      FROM deliveries d
      JOIN orders o ON d.order_id = o.id
      JOIN restaurants r ON o.restaurant_id = r.id
      JOIN users u ON o.customer_id = u.id
      WHERE d.delivery_partner_id = ?
      ORDER BY d.id DESC
    `).all(partnerId)

    const result = deliveries.map((del) => {
      const items = db.prepare(`
        SELECT 
          oi.quantity,
          mi.name as item_name
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
      `).all(del.order_id)

      return { ...del, items }
    })

    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = { assignDelivery, getMyDeliveries }