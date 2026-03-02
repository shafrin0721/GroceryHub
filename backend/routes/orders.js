const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db, runQuery, getOne, getAll } = require('../config/db');
const { authenticate, requireAdmin, requireDelivery } = require('../middleware/auth');

const router = express.Router();

// Create new order (checkout)
router.post('/', authenticate, async (req, res) => {
  try {
    const { delivery_address, delivery_phone, payment_method, delivery_notes } = req.body;
    
    if (!delivery_address || !delivery_phone) {
      return res.status(400).json({ message: 'Delivery address and phone are required' });
    }
    
    // Get cart items
    const cartItems = await getAll(
      `SELECT ci.*, p.name, p.price, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    
    // Check stock and calculate total
    let totalAmount = 0;
    const orderItems = [];
    
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }
      
      const subtotal = item.price * item.quantity;
      totalAmount += subtotal;
      
      orderItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price,
        subtotal
      });
    }
    
    // Create order
    const orderId = uuidv4();
    
    await runQuery(
      `INSERT INTO orders (id, user_id, total_amount, delivery_address, delivery_phone, payment_method, payment_status, delivery_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, req.user.id, totalAmount, delivery_address, delivery_phone, payment_method || 'cash', 'pending', delivery_notes || '']
    );
    
    // Create order items and update stock
    for (const item of orderItems) {
      const itemId = uuidv4();
      await runQuery(
        'INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
        [itemId, orderId, item.product_id, item.quantity, item.unit_price, item.subtotal]
      );
      
      await runQuery(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }
    
    // Clear cart
    await runQuery('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    
    // Create initial delivery status
    const statusId = uuidv4();
    await runQuery(
      'INSERT INTO delivery_status (id, order_id, status, notes, updated_by) VALUES (?, ?, ?, ?, ?)',
      [statusId, orderId, 'pending', 'Order placed successfully', req.user.id]
    );
    
    // Get complete order details
    const order = await getOne(
      `SELECT o.*, u.name as customer_name, u.email as customer_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
    );
    
    res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Error creating order' });
  }
});

// Get user's orders
router.get('/', authenticate, async (req, res) => {
  try {
    let query = `
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
    `;
    
    const params = [];
    
    // Different query based on role
    if (req.user.role === 'customer') {
      query += ' WHERE o.user_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'delivery') {
      query += ' WHERE o.delivery_personnel_id = ? OR o.status IN (?, ?)';
      params.push(req.user.id, 'confirmed', 'preparing');
    }
    
    query += ' ORDER BY o.created_at DESC';
    
    const orders = await getAll(query, params);
    
    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// Get single order
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await getOne(
      `SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone, u.address as customer_address
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [id]
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check authorization
    if (req.user.role === 'customer' && order.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (req.user.role === 'delivery' && order.delivery_personnel_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Get order items
    const items = await getAll(
      `SELECT oi.*, p.name, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );
    
    // Get delivery status history
    const statusHistory = await getAll(
      'SELECT * FROM delivery_status WHERE order_id = ? ORDER BY created_at DESC',
      [id]
    );
    
    res.json({ order, items, statusHistory });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Error fetching order' });
  }
});

// Update order status (admin/delivery)
router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    // Check if order exists
    const order = await getOne('SELECT * FROM orders WHERE id = ?', [id]);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check authorization
    if (req.user.role === 'customer') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (req.user.role === 'delivery' && !['out_for_delivery', 'delivered'].includes(status)) {
      return res.status(403).json({ message: 'Cannot update to this status' });
    }
    
    // Update order status
    await runQuery('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    
    // Add status history
    const statusId = uuidv4();
    await runQuery(
      'INSERT INTO delivery_status (id, order_id, status, notes, updated_by) VALUES (?, ?, ?, ?, ?)',
      [statusId, id, status, notes || '', req.user.id]
    );
    
    // If cancelled, restore stock
    if (status === 'cancelled') {
      const items = await getAll('SELECT * FROM order_items WHERE order_id = ?', [id]);
      for (const item of items) {
        await runQuery(
          'UPDATE products SET stock = stock + ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }
    }
    
    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Error updating order status' });
  }
});

// Assign delivery personnel (admin)
router.put('/:id/assign-delivery', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { delivery_personnel_id } = req.body;
    
    // Check if order exists
    const order = await getOne('SELECT * FROM orders WHERE id = ?', [id]);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check if delivery personnel exists
    const deliveryUser = await getOne(
      'SELECT * FROM users WHERE id = ? AND role = ?',
      [delivery_personnel_id, 'delivery']
    );
    
    if (!deliveryUser) {
      return res.status(404).json({ message: 'Delivery personnel not found' });
    }
    
    await runQuery(
      'UPDATE orders SET delivery_personnel_id = ?, status = ? WHERE id = ?',
      [delivery_personnel_id, 'confirmed', id]
    );
    
    // Add status history
    const statusId = uuidv4();
    await runQuery(
      'INSERT INTO delivery_status (id, order_id, status, notes, updated_by) VALUES (?, ?, ?, ?, ?)',
      [statusId, id, 'confirmed', 'Delivery personnel assigned', req.user.id]
    );
    
    res.json({ message: 'Delivery personnel assigned successfully' });
  } catch (error) {
    console.error('Assign delivery error:', error);
    res.status(500).json({ message: 'Error assigning delivery personnel' });
  }
});

// Get all delivery personnel (admin)
router.get('/delivery-personnel/list', authenticate, requireAdmin, async (req, res) => {
  try {
    const personnel = await getAll(
      "SELECT id, name, email, phone, address FROM users WHERE role = 'delivery'"
    );
    
    res.json({ personnel });
  } catch (error) {
    console.error('Get delivery personnel error:', error);
    res.status(500).json({ message: 'Error fetching delivery personnel' });
  }
});

module.exports = router;
