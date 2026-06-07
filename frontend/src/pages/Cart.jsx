import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Cart.css';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setLoading(true);
    try {
      const items = cartItems.map((c) => ({
        menuItem: c.item._id || c.item.id,
        quantity: c.quantity,
      }));

      // Debug — check what IDs are being sent
      console.log('Sending order:', JSON.stringify(items));

      const res = await api.post('/orders', { items });
      clearCart();
      toast.success(`Order placed successfully!`);
      navigate('/my-orders');
    } catch (err) {
      console.log('Order error:', err.response?.data);
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mt-3">
        <h1 className="page-title">Your Cart</h1>
        <div className="empty-cart">
          <p style={{ fontSize:'3rem' }}>🛒</p>
          <p>Your cart is empty.</p>
          <button className="btn-primary" onClick={() => navigate('/menu')}>Browse Menu</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-3">
      <h1 className="page-title">Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map(({ item, quantity }) => (
            <div key={item._id || item.id} className="cart-row card">
              <div className="cart-info">
                <span className="cart-name">{item.name}</span>
                <span className="cart-unit">${parseFloat(item.price).toFixed(2)} each</span>
              </div>
              <div className="cart-controls">
                <button className="qty-btn" onClick={() => updateQuantity(item._id || item.id, quantity - 1)}>−</button>
                <span className="qty-val">{quantity}</span>
                <button className="qty-btn" onClick={() => updateQuantity(item._id || item.id, quantity + 1)}>+</button>
                <span className="cart-subtotal">${(item.price * quantity).toFixed(2)}</span>
                <button className="btn-danger btn-sm" onClick={() => removeFromCart(item._id || item.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <div className="cart-summary card">
          <h3>Order Summary</h3>
          {cartItems.map(({ item, quantity }) => (
            <div key={item._id || item.id} className="summary-row">
              <span>{item.name} × {quantity}</span>
              <span>${(item.price * quantity).toFixed(2)}</span>
            </div>
          ))}
          <hr />
          <div className="summary-row total-row">
            <span>Total</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <button className="btn-primary" style={{ width:'100%', marginTop:'1rem' }}
            onClick={handlePlaceOrder} disabled={loading}>
            {loading ? 'Placing Order…' : 'Place Order'}
          </button>
          <button className="btn-outline" style={{ width:'100%', marginTop:'0.6rem' }}
            onClick={() => navigate('/menu')}>Continue Shopping</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;