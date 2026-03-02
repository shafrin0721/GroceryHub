import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../api';
import { useCart } from '../context/CartContext';
import './Products.css';

const Products = () => {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('category');
  const searchQuery = searchParams.get('search');
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(categoryId || '');
  const [search, setSearch] = useState(searchQuery || '');
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(null);
  
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await productAPI.getCategories();
        setCategories(res.data.categories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCategory) params.category = selectedCategory;
        if (search) params.search = search;
        params.available = true;
        
        const res = await productAPI.getAll(params);
        setProducts(res.data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, search]);

  const handleAddToCart = async (productId) => {
    setAddingToCart(productId);
    const result = await addToCart(productId, 1);
    setAddingToCart(null);
    
    if (result.success) {
      alert('Product added to cart!');
    } else {
      alert(result.message);
    }
  };

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>Our Products</h1>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="products-layout">
          <aside className="filters-sidebar">
            <h3>Categories</h3>
            <ul className="category-list">
              <li 
                className={!selectedCategory ? 'active' : ''}
                onClick={() => setSelectedCategory('')}
              >
                All Categories
              </li>
              {categories.map(cat => (
                <li 
                  key={cat.id}
                  className={selectedCategory === String(cat.id) ? 'active' : ''}
                  onClick={() => setSelectedCategory(String(cat.id))}
                >
                  {cat.name}
                </li>
              ))}
            </ul>
          </aside>

          <main className="products-main">
            {loading ? (
              <div className="loading">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="no-products">No products found</div>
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
                      <span className="product-category">{product.category_name}</span>
                      <h3>{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                      <div className="product-footer">
                        <div className="price-section">
                          <span className="product-price">Rs. {product.price}</span>
                          <span className="product-unit">/{product.unit}</span>
                        </div>
                        <button 
                          className="add-to-cart-btn"
                          onClick={() => handleAddToCart(product.id)}
                          disabled={addingToCart === product.id || !product.is_available}
                        >
                          {addingToCart === product.id ? 'Adding...' : product.is_available ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Products;
