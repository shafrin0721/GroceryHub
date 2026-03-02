import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'delivery') {
        navigate('/delivery');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials quick fill
  const fillDemoCredentials = (role) => {
    if (role === 'admin') {
      setEmail('admin@grocery.com');
      setPassword('admin123');
    } else if (role === 'delivery') {
      setEmail('delivery@grocery.com');
      setPassword('delivery123');
    } else if (role === 'customer') {
      setEmail('customer@grocery.com');
      setPassword('customer123');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome Back!</h1>
            <p>Login to your grocery account</p>
          </div>

          {/* Demo Credentials Section */}
          <div className="demo-credentials">
            <p className="demo-title">Demo Credentials - Click to Fill:</p>
            <div className="demo-buttons">
              <button 
                type="button" 
                className="demo-btn admin"
                onClick={() => fillDemoCredentials('admin')}
              >
                Admin
              </button>
              <button 
                type="button" 
                className="demo-btn delivery"
                onClick={() => fillDemoCredentials('delivery')}
              >
                Delivery
              </button>
              <button 
                type="button" 
                className="demo-btn customer"
                onClick={() => fillDemoCredentials('customer')}
              >
                Customer
              </button>
            </div>
            <div className="demo-info">
              <small>Admin: admin@grocery.com / admin123</small><br/>
              <small>Delivery: delivery@grocery.com / delivery123</small><br/>
              <small>Customer: customer@grocery.com / customer123</small>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Don't have an account? <Link to="/register">Register here</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
