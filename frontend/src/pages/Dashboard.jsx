import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Dashboard.css';

const STATUSES    = ['received', 'preparing', 'ready', 'completed'];
const NEXT_STATUS = { received:'preparing', preparing:'ready', ready:'completed' };

const Dashboard = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');

  const fetchOrders = () => {
    api.get('/orders')
      .then((res) => setOrders(res.data.orders))
      .catch(() => toast.error('Failed to load orders.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}`, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
    } catch { toast.error('Failed to update.'); }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await api.delete(`/orders/${orderId}`);
      toast.success('Order deleted.');
      fetchOrders();
    } catch { toast.error('Delete failed.'); }
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);
  const counts   = STATUSES.reduce((acc, s) => { acc[s] = orders.filter((o) => o.status === s).length; return acc; }, {});

  if (loading) return <div className="loading-state">Loading orders…</div>;

  return (
    <div className="container mt-3">
      <h1 className="page-title">Staff Dashboard</h1>
      <div className="summary-cards">
        {STATUSES.map((s) => (
          <div key={s} className={`summary-card card badge-${s}`} onClick={() => setFilter(s === filter ? 'all' : s)}>
            <span className="sum-count">{counts[s]}</span>
            <span className="sum-label">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-1" style={{ marginBottom:'1rem', flexWrap:'wrap' }}>
        {['all', ...STATUSES].map((s) => (
          <button key={s} className={`tab-btn ${filter === s ? 'tab-active' : ''}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
        <button className="tab-btn" style={{ marginLeft:'auto' }} onClick={fetchOrders}>🔄 Refresh</button>
      </div>
      {filtered.length === 0 ? (
        <p style={{ color:'var(--muted)' }}>No orders in this category.</p>
      ) : (
        <div className="dash-grid">
          {filtered.map((order) => (
            <div key={order._id} className={`dash-card card status-${order.status}`}>
              <div className="dash-header">
                <div>
                  <span className="order-id">Order #{order._id.slice(-6).toUpperCase()}</span>
                  <span className="order-date">{new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <span className={`badge badge-${order.status}`}>{order.status.toUpperCase()}</span>
              </div>
              <div className="dash-customer">
                👤 <strong>{order.customer?.name}</strong> — {order.customer?.email}
              </div>
              <div className="order-items">
                {order.items?.map((item, i) => (
                  <div key={i} className="order-item-row">
                    <span>{item.name} × {item.quantity}</span>
                    <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="dash-footer">
                <span className="order-total">Total: <strong>${parseFloat(order.total).toFixed(2)}</strong></span>
                <div className="flex gap-1">
                  {NEXT_STATUS[order.status] && (
                    <button className="btn-primary btn-sm"
                      onClick={() => updateStatus(order._id, NEXT_STATUS[order.status])}>
                      → {NEXT_STATUS[order.status].charAt(0).toUpperCase() + NEXT_STATUS[order.status].slice(1)}
                    </button>
                  )}
                  <button className="btn-danger btn-sm" onClick={() => deleteOrder(order._id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
