const express = require('express');
const { runQuery, getOne, getAll } = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply admin middleware to all routes
router.use(authenticate, requireAdmin);

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    // Get total users
    const userCountResult = await getOne('SELECT COUNT(*) as count FROM users');
    const userCount = userCountResult ? userCountResult.count : 0;
    
    // Get total orders
    const orderCountResult = await getOne('SELECT COUNT(*) as count FROM orders');
    const orderCount = orderCountResult ? orderCountResult.count : 0;
    
    // Get total revenue
    const revenueResult = await getOne(
      "SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE payment_status = 'paid'"
    );
    const revenue = revenueResult ? revenueResult.total : 0;
    
    // Get pending orders
    const pendingOrdersResult = await getOne(
      "SELECT COUNT(*) as count FROM orders WHERE status = 'pending'"
    );
    const pendingOrders = pendingOrdersResult ? pendingOrdersResult.count : 0;
    
    // Get recent orders
    const recentOrders = await getAll(
      `SELECT o.*, u.name as customer_name 
       FROM orders o 
       JOIN users u ON o.user_id = u.id 
       ORDER BY o.created_at DESC 
       LIMIT 10`
    );
    
    // Get low stock products
    const lowStockProducts = await getAll(
      'SELECT * FROM products WHERE stock < 10 AND is_available = 1 ORDER BY stock ASC LIMIT 10'
    );
    
    // Get orders by status
    const ordersByStatus = await getAll(
      'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
    );
    
    // Get daily orders for last 7 days
    const dailyOrders = await getAll(
      `SELECT DATE(created_at) as date, COUNT(*) as count, SUM(total_amount) as revenue 
       FROM orders 
       WHERE created_at >= DATE('now', '-7 days') 
       GROUP BY DATE(created_at) 
       ORDER BY date`
    );
    
    res.json({
      stats: {
        totalUsers: userCount,
        totalOrders: orderCount,
        totalRevenue: revenue,
        pendingOrders: pendingOrders
      },
      recentOrders,
      lowStockProducts,
      ordersByStatus,
      dailyOrders
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { role } = req.query;
    
    let query = 'SELECT id, name, email, phone, address, role, created_at FROM users';
    const params = [];
    
    if (role) {
      query += ' WHERE role = ?';
      params.push(role);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const users = await getAll(query, params);
    
    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Update user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    const validRoles = ['customer', 'admin', 'delivery'];
    
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const result = await runQuery(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id]
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Error updating user role' });
  }
});

// Get all orders (admin view)
router.get('/orders', async (req, res) => {
  try {
    const { status, from_date, to_date } = req.query;
    
    let query = `
      SELECT o.*, u.name as customer_name, u.email as customer_email,
             dp.name as delivery_personnel_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN users dp ON o.delivery_personnel_id = dp.id
      WHERE 1=1
    `;
    const params = [];
    
    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
    }
    
    if (from_date) {
      query += ' AND DATE(o.created_at) >= ?';
      params.push(from_date);
    }
    
    if (to_date) {
      query += ' AND DATE(o.created_at) <= ?';
      params.push(to_date);
    }
    
    query += ' ORDER BY o.created_at DESC';
    
    const orders = await getAll(query, params);
    
    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// Get sales report
router.get('/reports/sales', async (req, res) => {
  try {
    const { period } = req.query;
    
    let dateFilter;
    switch (period) {
      case 'today':
        dateFilter = "DATE(created_at) = DATE('now')";
        break;
      case 'week':
        dateFilter = "created_at >= DATE('now', '-7 days')";
        break;
      case 'month':
        dateFilter = "created_at >= DATE('now', '-30 days')";
        break;
      case 'year':
        dateFilter = "created_at >= DATE('now', '-365 days')";
        break;
      default:
        dateFilter = "created_at >= DATE('now', '-30 days')";
    }
    
    const salesByDay = await getAll(
      `SELECT DATE(created_at) as date, COUNT(*) as order_count, SUM(total_amount) as revenue 
       FROM orders 
       WHERE ${dateFilter} AND payment_status = 'paid'
       GROUP BY DATE(created_at) 
       ORDER BY date`
    );
    
    const topProducts = await getAll(
      `SELECT p.name, SUM(oi.quantity) as total_quantity, SUM(oi.subtotal) as revenue
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       JOIN orders o ON oi.order_id = o.id
       WHERE ${dateFilter.replace('created_at', 'o.created_at')} AND o.payment_status = 'paid'
       GROUP BY p.id
       ORDER BY revenue DESC
       LIMIT 10`
    );
    
    const categorySales = await getAll(
      `SELECT c.name, SUM(oi.quantity) as total_quantity, SUM(oi.subtotal) as revenue
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       JOIN categories c ON p.category_id = c.id
       JOIN orders o ON oi.order_id = o.id
       WHERE ${dateFilter.replace('created_at', 'o.created_at')} AND o.payment_status = 'paid'
       GROUP BY c.id
       ORDER BY revenue DESC`
    );
    
    res.json({ salesByDay, topProducts, categorySales });
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({ message: 'Error generating sales report' });
  }
});

module.exports = router;
