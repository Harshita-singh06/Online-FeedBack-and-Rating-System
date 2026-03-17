const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

router.post('/', auth, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { items } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Cart is empty' });
    const ids = items.map(i => i.id);
    const [menuRows] = await conn.query('SELECT id, name, price FROM menu_items WHERE id IN (?)', [ids]);
    const priceMap = Object.fromEntries(menuRows.map(m => [m.id, m]));
    let total = 0;
    items.forEach(i => { total += priceMap[i.id].price * i.quantity; });
    const orderRef = 'CP' + Date.now().toString(36).toUpperCase();
    await conn.beginTransaction();
    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, order_ref, total) VALUES (?,?,?)',
      [req.user.id, orderRef, total.toFixed(2)]
    );
    const orderId = orderResult.insertId;
    for (const item of items) {
      const m = priceMap[item.id];
      await conn.query(
        'INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?,?,?,?,?)',
        [orderId, item.id, m.name, m.price, item.quantity]
      );
    }
    await conn.commit();
    res.status(201).json({ message: 'Order placed!', order: { id: orderId, order_ref: orderRef, total: total.toFixed(2) } });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    for (const order of orders) {
      const [items] = await db.query(
        'SELECT name, price, quantity FROM order_items WHERE order_id = ?',
        [order.id]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;