const initializeDB = require('../database/db')

const assignDelivery = async (req, res) => {
  try {
    const db = await initializeDB()
    const { order_id, delivery_partner_id } = req.body

    if (!order_id || !delivery_partner_id) {
      return res.status(400).json({ error: 'Order ID and Delivery Partner ID are required' })
    }

    // Verify delivery partner exists and has delivery role
    const partner = await db.get(
      'SELECT id, name, role FROM users WHERE id = ?',
      [delivery_partner_id]
    )

    if (!partner) {
      return res.status(404).json({ error: 'Delivery partner not found' })
    }

    if (partner.role !== 'delivery') {
      return res.status(400).json({ error: 'Selected user is not a delivery partner' })
    }

    // Verify order exists
    const order = await db.get('SELECT id FROM orders WHERE id = ?', [order_id])
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    // Begin transaction
    await db.run('BEGIN TRANSACTION')

    // Update order with delivery partner
    await db.run(
      'UPDATE orders SET delivery_partner_id = ? WHERE id = ?',
      [delivery_partner_id, order_id]
    )

    // Insert or update delivery entry
    await db.run(`
      INSERT INTO deliveries (order_id, delivery_partner_id, status, updated_at)
      VALUES (?, ?, 'Assigned', CURRENT_TIMESTAMP)
      ON CONFLICT(order_id)
      DO UPDATE SET delivery_partner_id = excluded.delivery_partner_id, status = 'Assigned', updated_at = CURRENT_TIMESTAMP
    `, [order_id, delivery_partner_id])

    await db.run('COMMIT')

    res.json({
      message: 'Delivery partner assigned successfully',
      delivery: {
        order_id,
        delivery_partner_id,
        delivery_partner_name: partner.name,
      },
    })
  } catch (error) {
    try {
      const db = await initializeDB()
      await db.run('ROLLBACK')
    } catch (_) {}
    res.status(500).json({ error: error.message })
  }
}

const getMyDeliveries = async (req, res) => {
  try {
    const db = await initializeDB()
    const partnerId = req.user.id

    const query = `
      SELECT d.id as delivery_id, d.status as delivery_status, d.updated_at,
             o.id as order_id, o.status as order_status, o.total_amount, o.created_at as order_created_at,
             r.name as restaurant_name, r.address as restaurant_address,
             u.name as customer_name, u.email as customer_email
      FROM deliveries d
      JOIN orders o ON d.order_id = o.id
      JOIN restaurants r ON o.restaurant_id = r.id
      JOIN users u ON o.customer_id = u.id
      WHERE d.delivery_partner_id = ?
      ORDER BY d.id DESC
    `
    const deliveries = await db.all(query, [partnerId])

    // Fetch order items for each delivery
    const deliveriesWithItems = []
    for (const del of deliveries) {
      const itemsQuery = `
        SELECT oi.*, mi.name as item_name
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
      `
      const items = await db.all(itemsQuery, [del.order_id])
      deliveriesWithItems.push({
        ...del,
        items,
      })
    }

    res.json(deliveriesWithItems)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = { assignDelivery, getMyDeliveries }
