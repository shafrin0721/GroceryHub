const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { runQuery, getOne, getAll } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get user's cart
router.get('/', authenticate, async (req, res) => {
  try {
    const items = await getAll(
      `SELECT ci.*, p.name, p.price, p.image_url, p.stock, p.unit
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    
    // Calculate totals
    let subtotal = 0;
    items.forEach(item => {
      item.subtotal = item.price * item.quantity;
      subtotal += item.subtotal;
    });
    
    res.json({ items, subtotal, itemCount: items.length });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Error fetching cart' });
  }
});

// Add item to cart
router.post('/add', authenticate, async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    
    if (!product_id || !quantity || quantity < 1) {
      return res.status(400).json({ message: 'Valid product and quantity are required' });
    }
    
    // Check if product exists and is available
    const product = await getOne(
      'SELECT * FROM products WHERE id = ? AND is_available = 1',
      [product_id]
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found or unavailable' });
    }
    
    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    
    // Check if item already in cart
    const existingItem = await getOne(
      'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, product_id]
    );
    
    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      
      if (newQuantity > product.stock) {
        return res.status(400).json({ message: 'Insufficient stock for total quantity' });
      }
      
      await runQuery(
        'UPDATE cart_items SET quantity = ? WHERE id = ?',
        [newQuantity, existingItem.id]
      );
    } else {
      // Add new item
      const cartItemId = uuidv4();
      await runQuery(
        'INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)',
        [cartItemId, req.user.id, product_id, quantity]
      );
    }
    
    res.json({ message: 'Item added to cart successfully' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Error adding item to cart' });
  }
});

// Update cart item quantity
router.put('/update/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }
    
    // Check if cart item exists and belongs to user
    const item = await getOne(
      'SELECT ci.*, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.id = ? AND ci.user_id = ?',
      [id, req.user.id]
    );
    
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    
    if (quantity > item.stock) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    
    await runQuery('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
    
    res.json({ message: 'Cart updated successfully' });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Error updating cart' });
  }
});

// Remove item from cart
router.delete('/remove/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await runQuery(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Error removing item from cart' });
  }
});

// Clear cart
router.delete('/clear', authenticate, async (req, res) => {
  try {
    await runQuery('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    
    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Error clearing cart' });
  }
});

module.exports = router;
