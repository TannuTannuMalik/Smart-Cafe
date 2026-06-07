import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Menu.css';

const CATEGORIES = ['all', 'coffee', 'food', 'drinks', 'desserts'];

const Menu = () => {
  const [items,   setItems]   = useState([]);
  const [filter,  setFilter]  = useState('all');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/menu')
      .then((res) => {
        // Ensure every item has _id set correctly
        const items = res.data.items.map(item => ({
          ...item,
          _id: item._id || item.id
        }));
        setItems(items);
      })
      .catch(() => toast.error('Failed to load menu.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = (item) => {
    const cartItem = {
      _id:         item._id || item.id,
      name:        item.name,
      price:       item.price,
      category:    item.category,
      description: item.description,
      available:   item.available,
    };
    addToCart(cartItem);
    toast.success(`${item.name} added!`);
  };

  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter);

  if (loading) return <div className="loading-state">Loading menu…</div>;

  return (
    <div className="container mt-3">
      <h1 className="page-title">Our Menu</h1>
      <div className="category-tabs flex gap-1">
        {CATEGORIES.map((cat) => (
          <button key={cat}
            className={`tab-btn ${filter === cat ? 'tab-active' : ''}`}
            onClick={() => setFilter(cat)}>
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p style={{ color:'var(--muted)', marginTop:'2rem' }}>No items in this category.</p>
      ) : (
        <div className="menu-grid">
          {filtered.map((item) => (
            <div key={item._id} className="menu-card card">
              <div className="menu-card-emoji">
                {item.category === 'coffee' ? '☕' : item.category === 'food' ? '🍞' : item.category === 'drinks' ? '🥤' : '🍰'}
              </div>
              <div className="menu-card-body">
                <h3>{item.name}</h3>
                <p className="menu-desc">{item.description}</p>
                <div className="menu-footer">
                  <span className="menu-price">${parseFloat(item.price).toFixed(2)}</span>
                  {item.available ? (
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => handleAddToCart(item)}>
                      + Add
                    </button>
                  ) : (
                    <span style={{ color:'var(--muted)', fontSize:'0.8rem' }}>Unavailable</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Menu;