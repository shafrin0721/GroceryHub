import React, { useState, useEffect } from 'react';
import { adminAPI, orderAPI, productAPI } from '../api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [deliveryPersonnel, setDeliveryPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Product form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category_id: '',
    image_url: '',
    unit: 'kg',
    is_available: true
  });

  useEffect(() => {
    fetchDashboard();
    fetchOrders();
    fetchDeliveryPersonnel();
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await adminAPI.getOrders();
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await productAPI.getCategories();
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchDeliveryPersonnel = async () => {
    try {
      const response = await orderAPI.getDeliveryPersonnel();
      setDeliveryPersonnel(response.data.personnel);
    } catch (error) {
      console.error('Error fetching delivery personnel:', error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, { status: newStatus });
      fetchOrders();
      fetchDashboard();
    } catch (error) {
      alert('Error updating order status');
    }
  };

  const handleAssignDelivery = async (orderId, deliveryId) => {
    try {
      await orderAPI.assignDelivery(orderId, { delivery_personnel_id: deliveryId });
      fetchOrders();
      fetchDashboard();
      alert('Delivery personnel assigned successfully');
    } catch (error) {
      alert('Error assigning delivery personnel');
    }
  };

  // Product management functions
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productAPI.update(editingProduct.id, productForm);
        alert('Product updated successfully');
      } else {
        await productAPI.create(productForm);
        alert('Product created successfully');
      }
      setShowProductForm(false);
      setEditingProduct(null);
      resetProductForm();
      fetchProducts();
    } catch (error) {
      alert('Error saving product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      category_id: product.category_id || '',
      image_url: product.image_url || '',
      unit: product.unit || 'kg',
      is_available: product.is_available
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(productId);
        fetchProducts();
        alert('Product deleted successfully');
      } catch (error) {
        alert('Error deleting product');
      }
    }
  };

  const resetProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      price: '',
      stock: '',
      category_id: '',
      image_url: '',
      unit: 'kg',
      is_available: true
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f39c12',
      confirmed: '#3498db',
      preparing: '#9b59b6',
      out_for_delivery: '#e67e22',
      delivered: '#2ecc71',
      cancelled: '#e74c3c'
    };
    return colors[status] || '#666';
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <aside className="admin-sidebar">
          <h2>Admin Panel</h2>
          <nav>
            <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
              📊 Dashboard
            </button>
            <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
              📦 Orders
            </button>
            <button className={activeTab === 'products' ? 'active' : ''} onClick={() => setActiveTab('products')}>
              🏪 Products
            </button>
          </nav>
        </aside>

        <main className="admin-main">
          {activeTab === 'dashboard' && stats && (
            <div className="dashboard-tab">
              <h1>Dashboard Overview</h1>
              
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">👥</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.stats.totalUsers}</span>
                    <span className="stat-label">Total Users</span>
                  </div>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">📦</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.stats.totalOrders}</span>
                    <span className="stat-label">Total Orders</span>
                  </div>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">💰</span>
                  <div className="stat-info">
                    <span className="stat-value">Rs. {stats.stats.totalRevenue}</span>
                    <span className="stat-label">Total Revenue</span>
                  </div>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">⏳</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.stats.pendingOrders}</span>
                    <span className="stat-label">Pending Orders</span>
                  </div>
                </div>
              </div>

              <div className="dashboard-sections">
                <div className="section">
                  <h3>Recent Orders</h3>
                  <div className="recent-orders">
                    {stats.recentOrders && stats.recentOrders.slice(0, 5).map(order => (
                      <div key={order.id} className="recent-order">
                        <span className="order-id">#{order.id.slice(0, 8)}</span>
                        <span className="customer-name">{order.customer_name}</span>
                        <span className="order-amount">Rs. {order.total_amount}</span>
                        <span className="order-status" style={{ backgroundColor: getStatusColor(order.status) }}>
                          {order.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="section">
                  <h3>Low Stock Products</h3>
                  <div className="low-stock">
                    {stats.lowStockProducts && stats.lowStockProducts.map(product => (
                      <div key={product.id} className="low-stock-item">
                        <span className="product-name">{product.name}</span>
                        <span className="stock-count">{product.stock} left</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-tab">
              <h1>Manage Orders</h1>
              <div className="orders-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Delivery</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td>#{order.id.slice(0, 8)}</td>
                        <td>
                          <div>{order.customer_name}</div>
                          <small>{order.delivery_address}</small>
                        </td>
                        <td>Rs. {order.total_amount}</td>
                        <td>
                          <span className="status-badge" style={{ backgroundColor: getStatusColor(order.status) }}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          {order.delivery_personnel_id ? (
                            <span>{order.delivery_personnel_name || 'Assigned'}</span>
                          ) : (
                            <select onChange={(e) => handleAssignDelivery(order.id, e.target.value)} defaultValue="">
                              <option value="" disabled>Assign</option>
                              {deliveryPersonnel.map(dp => (
                                <option key={dp.id} value={dp.id}>{dp.name}</option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td>
                          <select 
                            value={order.status} 
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="preparing">Preparing</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="products-tab">
              <div className="products-header">
                <h1>Products Management</h1>
                <button 
                  className="add-product-btn"
                  onClick={() => {
                    setShowProductForm(true);
                    setEditingProduct(null);
                    resetProductForm();
                  }}
                >
                  + Add New Product
                </button>
              </div>

              {showProductForm && (
                <div className="product-form-overlay">
                  <div className="product-form-modal">
                    <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                    <form onSubmit={handleProductSubmit}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Product Name</label>
                          <input
                            type="text"
                            value={productForm.name}
                            onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Category</label>
                          <select
                            value={productForm.category_id}
                            onChange={(e) => setProductForm({...productForm, category_id: e.target.value})}
                          >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Description</label>
                        <textarea
                          value={productForm.description}
                          onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                          rows="3"
                        />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Price (Rs.)</label>
                          <input
                            type="number"
                            value={productForm.price}
                            onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Stock</label>
                          <input
                            type="number"
                            value={productForm.stock}
                            onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Unit</label>
                          <select
                            value={productForm.unit}
                            onChange={(e) => setProductForm({...productForm, unit: e.target.value})}
                          >
                            <option value="kg">kg</option>
                            <option value="liter">liter</option>
                            <option value="piece">piece</option>
                            <option value="dozen">dozen</option>
                            <option value="pack">pack</option>
                          </select>
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Image URL</label>
                        <input
                          type="url"
                          value={productForm.image_url}
                          onChange={(e) => setProductForm({...productForm, image_url: e.target.value})}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="form-group checkbox">
                        <label>
                          <input
                            type="checkbox"
                            checked={productForm.is_available}
                            onChange={(e) => setProductForm({...productForm, is_available: e.target.checked})}
                          />
                          Available for sale
                        </label>
                      </div>
                      <div className="form-actions">
                        <button type="submit" className="save-btn">
                          {editingProduct ? 'Update Product' : 'Add Product'}
                        </button>
                        <button 
                          type="button" 
                          className="cancel-btn"
                          onClick={() => {
                            setShowProductForm(false);
                            setEditingProduct(null);
                            resetProductForm();
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td>
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="product-thumb" />
                          ) : (
                            <div className="no-image">No Image</div>
                          )}
                        </td>
                        <td>{product.name}</td>
                        <td>{product.category_name || 'Uncategorized'}</td>
                        <td>Rs. {product.price}</td>
                        <td>{product.stock} {product.unit}</td>
                        <td>
                          <span className={`status ${product.is_available ? 'available' : 'unavailable'}`}>
                            {product.is_available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="edit-btn"
                            onClick={() => handleEditProduct(product)}
                          >
                            Edit
                          </button>
                          <button 
                            className="delete-btn"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
