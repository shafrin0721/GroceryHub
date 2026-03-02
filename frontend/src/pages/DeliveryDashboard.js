import React, { useState, useEffect } from 'react';
import { orderAPI } from '../api';
import './DeliveryDashboard.css';

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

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

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, { status: newStatus });
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (error) {
      alert('Error updating order status');
    }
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const myOrders = orders.filter(o => 
    o.delivery_personnel_id || o.status === 'confirmed' || o.status === 'preparing'
  );

  if (loading) {
    return (
      <div className="delivery-page">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="delivery-page">
      <div className="delivery-container">
        <header className="delivery-header">
          <h1>🚚 Delivery Dashboard</h1>
          <p>Manage your delivery tasks</p>
        </header>

        <div className="delivery-content">
          <div className="orders-list">
            <h2>Available & Assigned Orders</h2>
            {myOrders.length === 0 ? (
              <div className="no-orders">
                <p>No orders available for delivery</p>
              </div>
            ) : (
              <div className="orders-grid">
                {myOrders.map(order => (
                  <div 
                    key={order.id} 
                    className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="order-header">
                      <span className="order-id">#{order.id.slice(0, 8)}</span>
                      <span className="order-status" style={{ backgroundColor: getStatusColor(order.status) }}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="order-body">
                      <p className="address">{order.delivery_address}</p>
                      <p className="phone">📞 {order.delivery_phone}</p>
                      <p className="amount">Rs. {order.total_amount}</p>
                    </div>
                    <div className="order-footer">
                      <span className="date">{formatDate(order.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="order-details">
            {selectedOrder ? (
              <div className="detail-card">
                <h2>Order #{selectedOrder.id.slice(0, 8)}</h2>
                
                <div className="detail-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Phone:</strong> {selectedOrder.delivery_phone}</p>
                  <p><strong>Address:</strong> {selectedOrder.delivery_address}</p>
                  {selectedOrder.delivery_notes && (
                    <p><strong>Notes:</strong> {selectedOrder.delivery_notes}</p>
                  )}
                </div>

                <div className="detail-section">
                  <h3>Order Status</h3>
                  <div className="status-buttons">
                    <button 
                      className={selectedOrder.status === 'confirmed' ? 'active' : ''}
                      onClick={() => handleStatusChange(selectedOrder.id, 'confirmed')}
                    >
                      ✓ Confirm
                    </button>
                    <button 
                      className={selectedOrder.status === 'preparing' ? 'active' : ''}
                      onClick={() => handleStatusChange(selectedOrder.id, 'preparing')}
                    >
                      📦 Prepare
                    </button>
                    <button 
                      className={selectedOrder.status === 'out_for_delivery' ? 'active' : ''}
                      onClick={() => handleStatusChange(selectedOrder.id, 'out_for_delivery')}
                    >
                      🚚 Out for Delivery
                    </button>
                    <button 
                      className={selectedOrder.status === 'delivered' ? 'active' : ''}
                      onClick={() => handleStatusChange(selectedOrder.id, 'delivered')}
                    >
                      ✓✓ Delivered
                    </button>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Current Status</h3>
                  <div className="current-status" style={{ backgroundColor: getStatusColor(selectedOrder.status) }}>
                    {selectedOrder.status.replace(/_/g, ' ').toUpperCase()}
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-selection">
                <p>Select an order to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
