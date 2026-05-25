const initializeDB = require('../database/db')

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const db = await initializeDB()

    const {restaurant_id, items} = req.body

    const customer_id = req.user.id

    if (!restaurant_id) {
      return res.status(400).json({
        error: 'Restaurant ID is required',
      })
    }

    if (
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        error: 'Cart is empty',
      })
    }

    let total_amount = 0

    const validItems = []

    // CHECK ITEMS
    for (const item of items) {
      const {
        menu_item_id,
        quantity,
      } = item

      if (
        !menu_item_id ||
        !quantity ||
        quantity <= 0
      ) {
        return res.status(400).json({
          error:
            'Invalid item data',
        })
      }

      const dbItem =
        await db.get(
          `
          SELECT *
          FROM menu_items
          WHERE id = ?
        `,
          [menu_item_id],
        )

      if (!dbItem) {
        return res.status(404).json({
          error:
            'Menu item not found',
        })
      }

      if (
        Number(
          dbItem.restaurant_id,
        ) !==
        Number(restaurant_id)
      ) {
        return res.status(400).json({
          error:
            'Item belongs to another restaurant',
        })
      }

      if (
        dbItem.is_available !== 1
      ) {
        return res.status(400).json({
          error: `${dbItem.name} unavailable`,
        })
      }

      total_amount +=
        dbItem.price * quantity

      validItems.push({
        menu_item_id,
        quantity,
        price: dbItem.price,
      })
    }

    // CREATE ORDER
    const orderResult =
      await db.run(
        `
        INSERT INTO orders (
          customer_id,
          restaurant_id,
          status,
          total_amount
        )
        VALUES (?, ?, ?, ?)
      `,
        [
          customer_id,
          restaurant_id,
          'Placed',
          total_amount,
        ],
      )

    const order_id =
      orderResult.lastID

    // INSERT ORDER ITEMS
    for (const item of validItems) {
      await db.run(
        `
        INSERT INTO order_items (
          order_id,
          menu_item_id,
          quantity,
          price
        )
        VALUES (?, ?, ?, ?)
      `,
        [
          order_id,
          item.menu_item_id,
          item.quantity,
          item.price,
        ],
      )
    }

    res.status(201).json({
      message:
        'Order placed successfully',
      orderId: order_id,
    })
  } catch (error) {
    res.status(500).json({
      error: error.message,
    })
  }
}

// GET ORDERS
const getOrders = async (
  req,
  res,
) => {
  try {
    const db = await initializeDB()

    const {
      id: userId,
      role,
    } = req.user

    let query = ''
    let params = []

    // CUSTOMER
    if (role === 'customer') {
      query = `
        SELECT
          o.*,
          r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r
        ON o.restaurant_id = r.id
        WHERE o.customer_id = ?
        ORDER BY o.created_at DESC
      `

      params = [userId]
    }

    // OWNER
    else if (role === 'owner') {
      query = `
        SELECT
          o.*,
          r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r
        ON o.restaurant_id = r.id
        WHERE r.owner_id = ?
        ORDER BY o.created_at DESC
      `

      params = [userId]
    }

    // DELIVERY
    else if (
      role === 'delivery'
    ) {
      query = `
        SELECT
          *
        FROM orders
        WHERE delivery_partner_id = ?
        ORDER BY created_at DESC
      `

      params = [userId]
    }

    // ADMIN
    else {
      query = `
        SELECT
          o.*,
          r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r
        ON o.restaurant_id = r.id
        ORDER BY o.created_at DESC
      `
    }

    const orders =
      await db.all(
        query,
        params,
      )

    // GET ITEMS
    for (const order of orders) {
      const items =
        await db.all(
          `
          SELECT
            oi.*,
            mi.name AS item_name,
            mi.image_url
          FROM order_items oi
          JOIN menu_items mi
          ON oi.menu_item_id = mi.id
          WHERE oi.order_id = ?
        `,
          [order.id],
        )

      order.items = items
    }

    res.json(orders)
  } catch (error) {
    res.status(500).json({
      error: error.message,
    })
  }
}

// UPDATE STATUS
const updateOrderStatus =
  async (req, res) => {
    try {
      const db =
        await initializeDB()

      const {id} = req.params

      const {status} =
        req.body

      const validStatuses = [
        'Placed',
        'Preparing',
        'Out for Delivery',
        'Delivered',
      ]

      if (
        !validStatuses.includes(
          status,
        )
      ) {
        return res
          .status(400)
          .json({
            error:
              'Invalid status',
          })
      }

      const order =
        await db.get(
          `
          SELECT *
          FROM orders
          WHERE id = ?
        `,
          [id],
        )

      if (!order) {
        return res
          .status(404)
          .json({
            error:
              'Order not found',
          })
      }

      await db.run(
        `
        UPDATE orders
        SET status = ?
        WHERE id = ?
      `,
        [status, id],
      )

      res.json({
        message:
          'Order updated',
      })
    } catch (error) {
      res.status(500).json({
        error: error.message,
      })
    }
  }

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
}