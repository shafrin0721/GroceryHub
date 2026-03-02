const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { runQuery, getOne, getAll } = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all products (with optional category filter)
router.get('/', async (req, res) => {
  try {
    const { category, search, available } = req.query;
    
    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (category) {
      query += ' AND p.category_id = ?';
      params.push(category);
    }
    
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (available === 'true') {
      query += ' AND p.is_available = 1 AND p.stock > 0';
    }
    
    query += ' ORDER BY p.created_at DESC';
    
    const products = await getAll(query, params);
    
    res.json({ products });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await getOne(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Error fetching product' });
  }
});

// Create product (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, stock, category_id, image_url, unit, is_available } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({ message: 'Name and price are required' });
    }
    
    const productId = uuidv4();
    
    await runQuery(
      `INSERT INTO products (id, name, description, price, stock, category_id, image_url, unit, is_available) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [productId, name, description || '', price, stock || 0, category_id, image_url || '', unit || 'kg', is_available !== false ? 1 : 0]
    );
    
    const product = await getOne('SELECT * FROM products WHERE id = ?', [productId]);
    
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Error creating product' });
  }
});

// Update product (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category_id, image_url, unit, is_available } = req.body;
    
    const existing = await getOne('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    await runQuery(
      `UPDATE products SET 
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        price = COALESCE(?, price),
        stock = COALESCE(?, stock),
        category_id = COALESCE(?, category_id),
        image_url = COALESCE(?, image_url),
        unit = COALESCE(?, unit),
        is_available = COALESCE(?, is_available)
       WHERE id = ?`,
      [name, description, price, stock, category_id, image_url, unit, is_available, id]
    );
    
    const product = await getOne('SELECT * FROM products WHERE id = ?', [id]);
    
    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Error updating product' });
  }
});

// Delete product (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const existing = await getOne('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    await runQuery('DELETE FROM products WHERE id = ?', [id]);
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Error deleting product' });
  }
});

// Get all categories
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await getAll('SELECT * FROM categories ORDER BY name');
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

// Create category (admin only)
router.post('/categories', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, image_url } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    
    const result = await runQuery(
      'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
      [name, description || '', image_url || '']
    );
    
    const category = await getOne('SELECT * FROM categories WHERE id = ?', [result.lastID]);
    
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Error creating category' });
  }
});

module.exports = router;
