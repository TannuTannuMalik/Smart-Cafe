import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './MyOrders.css';

const STEPS = ['received', 'preparing', 'ready', 'completed'];

const MyOrders = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    api.get('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch(() => toast.error('Failed to load orders.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="loading-state">Loading your orders…</div>;

  if (orders.length === 0) {
    return (
      <div className="container mt-3">
        <h1 className="page-title">My Orders</h1>
        <p style={{ color:'var(--muted)' }}>You haven't placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div className="container mt-3">
      <h1 className="page-title">My Orders</h1>
      <p className="refresh-note">Auto-refreshes every 15 seconds</p>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order._id} className="order-card card">
            <div className="order-header">
              <div>
                <span className="order-id">Order #{order._id.slice(-6).toUpperCase()}</span>
                <span className="order-date">{new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <span className={`badge badge-${order.status}`}>{order.status.toUpperCase()}</span>
            </div>
            <div className="progress-track">
              {STEPS.map((step, i) => {
                const current = STEPS.indexOf(order.status);
                const done    = i <= current;
                return (
                  <div key={step} className="progress-step">
                    <div className={`step-dot ${done ? 'done' : ''}`}>{done ? '✓' : i + 1}</div>
                    <span className={`step-label ${done ? 'done' : ''}`}>{step}</span>
                    {i < STEPS.length - 1 && <div className={`step-line ${i < current ? 'done' : ''}`} />}
                  </div>
                );
              })}
            </div>
            <div className="order-items">
              {order.items?.map((item, i) => (
                <div key={i} className="order-item-row">
                  <span>{item.name} × {item.quantity}</span>
                  <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="order-total">Total: <strong>${parseFloat(order.total).toFixed(2)}</strong></div>
            {order.status === 'ready' && (
              <div className="ready-banner">🎉 Your order is ready for collection!</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
