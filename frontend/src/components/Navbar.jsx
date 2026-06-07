import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount }    = useCart();
  const navigate         = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <div className="container flex navbar-inner">
        <Link to="/" className="navbar-brand">☕ Smart Café</Link>
        <div className="navbar-links flex gap-2">
          {user ? (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/menu">Menu</Link>
                  <Link to="/cart" className="cart-link">
                    Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                  <Link to="/my-orders">My Orders</Link>
                </>
              )}
              {user.role === 'staff' && (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/manage-menu">Manage Menu</Link>
                </>
              )}
              <span className="navbar-user">Hi, {user.name}</span>
              <button className="btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
