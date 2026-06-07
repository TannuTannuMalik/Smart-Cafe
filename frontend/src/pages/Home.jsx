import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="home-hero">
      <div className="hero-content">
        <div className="hero-emoji">☕</div>
        <h1>Welcome to Smart Café</h1>
        <p>Order your favourite food & drinks from your phone.<br />No queues. Real-time updates. Collect when ready.</p>
        <div className="hero-btns">
          {user ? (
            <button className="btn-primary" onClick={() => navigate(user.role === 'staff' ? '/dashboard' : '/menu')}>
              {user.role === 'staff' ? 'Go to Dashboard' : 'Browse Menu'}
            </button>
          ) : (
            <>
              <button className="btn-primary" onClick={() => navigate('/login')}>Sign In</button>
              <button className="btn-outline" onClick={() => navigate('/register')}>Register</button>
            </>
          )}
        </div>
        <div className="features">
          <div className="feature-item">📱 Order from your phone</div>
          <div className="feature-item">⏱ Real-time tracking</div>
          <div className="feature-item">🔔 Push notifications</div>
          <div className="feature-item">📶 Works offline</div>
        </div>
      </div>
    </div>
  );
};

export default Home;
