import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderAPI } from '../api';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderAPI.getAll();
        setOrders(response.data.orders);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [id]);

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="loading">Loading orders...</div>
        </div>
      </div>
    );
  }

  if (id) {
    return <OrderDetail orderId={id} />;
  }

  return (
    <div className="orders-page">
      <div className="container">
        <h1>My Orders</h1>

        {orders.length === 0 ? (
          <div className="no-orders">
            <span className="no-orders-icon">📦</span>
            <h2>No orders yet</h2>
            <p>You haven't placed any orders yet.</p>
            <Link to="/products" className="shop-btn">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <Link to={`/orders/${order.id}`} key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-id">
                    <span className="label">Order ID</span>
                    <span className="value">#{order.id.slice(0, 8)}</span>
                  </div>
                  <div className="order-date">
                    {formatDate(order.created_at)}
                  </div>
                </div>
                
                <div className="order-body">
                  <div className="order-status" style={{ backgroundColor: getStatusColor(order.status) }}>
                    {order.status.replace(/_/g, ' ').toUpperCase()}
                  </div>
                  <div className="order-info">
                    <span className="info-item">
                      <strong>Items:</strong> {order.status === 'cancelled' ? '-' : 'View Details'}
                    </span>
                    <span className="info-item">
                      <strong>Total:</strong> Rs. {order.total_amount}
                    </span>
                    <span className="info-item">
                      <strong>Payment:</strong> {order.payment_method} ({order.payment_status})
                    </span>
                  </div>
                </div>
                
                <div className="order-footer">
                  <span className="view-details">View Details →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const OrderDetail = ({ orderId }) => {
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [statusHistory, setStatusHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await orderAPI.getById(orderId);
        setOrder(response.data.order);
        setItems(response.data.items);
        setStatusHistory(response.data.statusHistory);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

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
      <div className="orders-page">
        <div className="container">
          <div className="loading">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="no-orders">
            <h2>Order not found</h2>
            <Link to="/orders" className="shop-btn">Back to Orders</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <Link to="/orders" className="back-link">← Back to Orders</Link>
        
        <div className="order-detail">
          <div className="detail-header">
            <h1>Order #{order.id.slice(0, 8)}</h1>
            <div className="order-status-badge" style={{ backgroundColor: getStatusColor(order.status) }}>
              {order.status.replace(/_/g, ' ').toUpperCase()}
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-section">
              <h3>Delivery Information</h3>
              <div className="info-card">
                <p><strong>Address:</strong> {order.delivery_address}</p>
                <p><strong>Phone:</strong> {order.delivery_phone}</p>
                {order.delivery_notes && <p><strong>Notes:</strong> {order.delivery_notes}</p>}
              </div>
            </div>

            <div className="detail-section">
              <h3>Payment Details</h3>
              <div className="info-card">
                <p><strong>Method:</strong> {order.payment_method}</p>
                <p><strong>Status:</strong> {order.payment_status}</p>
                <p><strong>Total:</strong> Rs. {order.total_amount}</p>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Order Items</h3>
            <div className="items-table">
              <div className="table-header">
                <span>Product</span>
                <span>Price</span>
                <span>Quantity</span>
                <span>Subtotal</span>
              </div>
              {items.map(item => (
                <div key={item.id} className="table-row">
                  <span>{item.name}</span>
                  <span>Rs. {item.unit_price}</span>
                  <span>{item.quantity}</span>
                  <span>Rs. {item.subtotal}</span>
                </div>
              ))}
              <div className="table-footer">
                <span>Total</span>
                <span>Rs. {order.total_amount}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Order Timeline</h3>
            <div className="timeline">
              {statusHistory.map((status, index) => (
                <div key={status.id} className="timeline-item">
                  <div className="timeline-dot" style={{ backgroundColor: getStatusColor(status.status) }}></div>
                  <div className="timeline-content">
                    <span className="timeline-status">{status.status.replace(/_/g, ' ').toUpperCase()}</span>
                    <span className="timeline-date">{new Date(status.created_at).toLocaleString()}</span>
                    {status.notes && <p className="timeline-notes">{status.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
