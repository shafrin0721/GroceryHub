import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../api';
import './Home.css';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          productAPI.getCategories(),
          productAPI.getAll({ available: true })
        ]);
        setCategories(catRes.data.categories);
        setProducts(prodRes.data.products.slice(0, 8));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Fresh Groceries Delivered to Your Doorstep</h1>
          <p>Shop the freshest fruits, vegetables, and everyday essentials from the comfort of your home.</p>
          <Link to="/products" className="hero-btn">Shop Now</Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="categories-grid">
            {categories.map(category => (
              <Link to={`/products?category=${category.id}`} key={category.id} className="category-card">
                <div className="category-image">
                  {category.image_url ? (
                    <img src={category.image_url} alt={category.name} />
                  ) : (
                    <span className="category-icon">🛒</span>
                  )}
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="products-section">
        <div className="container">
          <h2>Featured Products</h2>
          {loading ? (
            <div className="loading">Loading products...</div>
          ) : (
            <div className="products-grid">
              {products.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      <div className="no-image">📦</div>
                    )}
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    <div className="product-footer">
                      <span className="product-price">Rs. {product.price}</span>
                      <span className="product-unit">/{product.unit}</span>
                    </div>
                    <Link to={`/products?id=${product.id}`} className="view-btn">View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="view-all">
            <Link to="/products" className="view-all-btn">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <span className="feature-icon">🚚</span>
              <h3>Fast Delivery</h3>
              <p>Get your groceries delivered within hours</p>
            </div>
            <div className="feature">
              <span className="feature-icon">🥬</span>
              <h3>Fresh Products</h3>
              <p>Quality fruits and vegetables guaranteed</p>
            </div>
            <div className="feature">
              <span className="feature-icon">💰</span>
              <h3>Best Prices</h3>
              <p>Competitive pricing on all items</p>
            </div>
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <h3>Secure Payments</h3>
              <p>Safe and secure payment options</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
