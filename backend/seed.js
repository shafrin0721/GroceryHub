require('dotenv').config();
const { initDatabase, runQuery, getOne, getAll } = require('./config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const seedData = async () => {
  try {
    await initDatabase();
    console.log('Database initialized');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminExists = await getOne('SELECT id FROM users WHERE email = ?', ['admin@grocery.com']);
    
    if (!adminExists) {
      await runQuery(
        'INSERT INTO users (id, name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [uuidv4(), 'Admin User', 'admin@grocery.com', adminPassword, '0771234567', 'Colombo', 'admin']
      );
      console.log('Admin user created');
    }

    // Create delivery user
    const deliveryPassword = await bcrypt.hash('delivery123', 10);
    const deliveryExists = await getOne('SELECT id FROM users WHERE email = ?', ['delivery@grocery.com']);
    
    if (!deliveryExists) {
      await runQuery(
        'INSERT INTO users (id, name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [uuidv4(), 'Delivery Person', 'delivery@grocery.com', deliveryPassword, '0777654321', 'Colombo', 'delivery']
      );
      console.log('Delivery user created');
    }

    // Create customer demo user
    const customerPassword = await bcrypt.hash('customer123', 10);
    const customerExists = await getOne('SELECT id FROM users WHERE email = ?', ['customer@grocery.com']);
    
    if (!customerExists) {
      await runQuery(
        'INSERT INTO users (id, name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [uuidv4(), 'Demo Customer', 'customer@grocery.com', customerPassword, '0712345678', 'No. 123, Main Street, Colombo 07', 'customer']
      );
      console.log('Customer demo user created');
    }

    // Create categories
    const categories = [
      { name: 'Fruits', description: 'Fresh fruits from local farms', image_url: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400' },
      { name: 'Vegetables', description: 'Fresh vegetables and greens', image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400' },
      { name: 'Dairy Products', description: 'Milk, cheese, yogurt and more', image_url: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400' },
      { name: 'Meat & Poultry', description: 'Fresh meat and chicken', image_url: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400' },
      { name: 'Fish & Seafood', description: 'Fresh fish and seafood', image_url: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=400' },
      { name: 'Bakery', description: 'Bread, cakes and pastries', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400' },
      { name: 'Beverages', description: 'Drinks and beverages', image_url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400' },
      { name: 'Snacks', description: 'Chips, biscuits and snacks', image_url: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400' },
      { name: 'Household', description: 'Household essentials', image_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400' },
      { name: 'Personal Care', description: 'Personal care products', image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400' }
    ];

    for (const cat of categories) {
      const existing = await getOne('SELECT id FROM categories WHERE name = ?', [cat.name]);
      if (!existing) {
        await runQuery(
          'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
          [cat.name, cat.description, cat.image_url]
        );
      }
    }
    console.log('Categories seeded');

    // Get category IDs
    const cats = await getAll('SELECT * FROM categories');
    const categoryMap = {};
    cats.forEach(cat => {
      categoryMap[cat.name] = cat.id;
    });

    // Create products
    const products = [
      // Fruits
      { name: 'Apple (King)', description: 'Fresh red apples', price: 250, stock: 100, category: 'Fruits', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400' },
      { name: 'Banana', description: 'Ripe bananas', price: 120, stock: 150, category: 'Fruits', unit: 'dozen', image_url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400' },
      { name: 'Orange', description: 'Juicy oranges', price: 200, stock: 80, category: 'Fruits', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400' },
      { name: 'Mango', description: 'Sweet ripe mangoes', price: 350, stock: 60, category: 'Fruits', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400' },
      { name: 'Papaya', description: 'Fresh papayas', price: 150, stock: 50, category: 'Fruits', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400' },
      
      // Vegetables
      { name: 'Potato', description: 'Fresh potatoes', price: 130, stock: 200, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1518977676601-b53f82ber5w?w=400' },
      { name: 'Onion', description: 'Red onions', price: 180, stock: 150, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400' },
      { name: 'Tomato', description: 'Fresh tomatoes', price: 220, stock: 100, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1546470427-227c7b2e8ce2?w=400' },
      { name: 'Carrot', description: 'Fresh carrots', price: 200, stock: 80, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400' },
      { name: 'Cabbage', description: 'Green cabbage', price: 100, stock: 70, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400' },
      { name: 'Lettuce', description: 'Fresh lettuce', price: 150, stock: 40, category: 'Vegetables', unit: 'piece', image_url: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400' },
      { name: 'Cucumber', description: 'Fresh cucumbers', price: 120, stock: 60, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400' },
      { name: 'Bell Pepper', description: 'Green bell peppers', price: 280, stock: 50, category: 'Vegetables', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400' },

      // Dairy
      { name: 'Fresh Milk', description: 'Full cream fresh milk', price: 180, stock: 100, category: 'Dairy Products', unit: 'liter', image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400' },
      { name: 'Yogurt', description: 'Plain yogurt', price: 150, stock: 80, category: 'Dairy Products', unit: '500g', image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
      { name: 'Cheese', description: 'Cheddar cheese', price: 450, stock: 40, category: 'Dairy Products', unit: '250g', image_url: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400' },
      { name: 'Butter', description: 'Dairy butter', price: 350, stock: 50, category: 'Dairy Products', unit: '250g', image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400' },
      { name: 'Eggs', description: 'Farm fresh eggs', price: 280, stock: 200, category: 'Dairy Products', unit: 'dozen', image_url: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400' },

      // Meat
      { name: 'Chicken Breast', description: 'Boneless chicken breast', price: 750, stock: 50, category: 'Meat & Poultry', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400' },
      { name: 'Chicken Leg', description: 'Chicken legs with skin', price: 550, stock: 60, category: 'Meat & Poultry', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400' },
      { name: 'Beef', description: 'Fresh beef', price: 1200, stock: 30, category: 'Meat & Poultry', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=400' },
      { name: 'Mutton', description: 'Fresh mutton', price: 1500, stock: 25, category: 'Meat & Poultry', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1514516345957-556ca7d90a29?w=400' },

      // Fish
      { name: 'Tuna Fish', description: 'Fresh tuna', price: 900, stock: 40, category: 'Fish & Seafood', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=400' },
      { name: 'Sardines', description: 'Fresh sardines', price: 450, stock: 50, category: 'Fish & Seafood', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=400' },
      { name: 'Prawns', description: 'Fresh prawns', price: 1500, stock: 25, category: 'Fish & Seafood', unit: 'kg', image_url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400' },

      // Bakery
      { name: 'White Bread', description: 'Fresh white bread', price: 120, stock: 60, category: 'Bakery', unit: 'loaf', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400' },
      { name: 'Brown Bread', description: 'Healthy brown bread', price: 150, stock: 50, category: 'Bakery', unit: 'loaf', image_url: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400' },
      { name: 'Croissant', description: 'Buttery croissants', price: 200, stock: 30, category: 'Bakery', unit: 'piece', image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400' },

      // Beverages
      { name: 'Orange Juice', description: '100% orange juice', price: 350, stock: 40, category: 'Beverages', unit: 'liter', image_url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400' },
      { name: 'Coca Cola', description: 'Soft drink', price: 180, stock: 100, category: 'Beverages', unit: '1.5L', image_url: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400' },
      { name: 'Drinking Water', description: 'Pure drinking water', price: 60, stock: 150, category: 'Beverages', unit: '1.5L', image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400' },
      { name: 'Tea', description: 'Ceylon tea bags', price: 250, stock: 80, category: 'Beverages', unit: '50 bags', image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400' },
      { name: 'Coffee', description: 'Instant coffee', price: 450, stock: 60, category: 'Beverages', unit: '100g', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400' },

      // Snacks
      { name: 'Potato Chips', description: 'Classic salted chips', price: 150, stock: 80, category: 'Snacks', unit: '150g', image_url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400' },
      { name: 'Biscuits', description: 'Cream biscuits', price: 120, stock: 100, category: 'Snacks', unit: '200g', image_url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400' },
      { name: 'Chocolate', description: 'Milk chocolate bar', price: 250, stock: 70, category: 'Snacks', unit: '100g', image_url: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400' },
      { name: 'Nuts Mix', description: 'Roasted nuts mix', price: 500, stock: 40, category: 'Snacks', unit: '200g', image_url: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400' },

      // Household
      { name: 'Detergent', description: 'Liquid detergent', price: 380, stock: 60, category: 'Household', unit: '1L', image_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400' },
      { name: 'Floor Cleaner', description: 'Multi-surface cleaner', price: 280, stock: 50, category: 'Household', unit: '500ml', image_url: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400' },
      { name: 'Paper Towels', description: 'Kitchen paper towels', price: 350, stock: 40, category: 'Household', unit: '2 rolls', image_url: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400' },
      { name: 'Trash Bags', description: 'Large trash bags', price: 450, stock: 60, category: 'Household', unit: '50 pcs', image_url: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0e67?w=400' },

      // Personal Care
      { name: 'Shampoo', description: 'Anti-dandruff shampoo', price: 450, stock: 50, category: 'Personal Care', unit: '400ml', image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400' },
      { name: 'Soap', description: 'Antibacterial soap', price: 120, stock: 100, category: 'Personal Care', unit: '4 bars', image_url: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=400' },
      { name: 'Toothpaste', description: 'Fluoride toothpaste', price: 250, stock: 80, category: 'Personal Care', unit: '150g', image_url: 'https://images.unsplash.com/photo-1585456822144-3c30d3868b27?w=400' },
      { name: 'Deodorant', description: 'Spray deodorant', price: 380, stock: 40, category: 'Personal Care', unit: '150ml', image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400' }
    ];

    for (const prod of products) {
      const existing = await getOne('SELECT id FROM products WHERE name = ?', [prod.name]);
      if (!existing && categoryMap[prod.category]) {
        await runQuery(
          'INSERT INTO products (id, name, description, price, stock, category_id, image_url, unit, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [uuidv4(), prod.name, prod.description, prod.price, prod.stock, categoryMap[prod.category], prod.image_url, prod.unit, 1]
        );
      }
    }
    console.log('Products seeded');

    console.log('Seed data completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
