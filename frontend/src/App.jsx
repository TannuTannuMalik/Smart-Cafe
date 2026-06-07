import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { usePushNotifications } from './hooks/usePushNotifications';
import Navbar     from './components/Navbar';
import Home       from './pages/Home';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Menu       from './pages/Menu';
import Cart       from './pages/Cart';
import MyOrders   from './pages/MyOrders';
import Dashboard  from './pages/Dashboard';
import ManageMenu from './pages/ManageMenu';

const Protected = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user)   return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

const AppInner = () => {
  const { user } = useAuth();
  usePushNotifications(user);
  return (
    <>
      <Navbar />
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/login"       element={<Login />} />
        <Route path="/register"    element={<Register />} />
        <Route path="/menu"        element={<Protected><Menu /></Protected>} />
        <Route path="/cart"        element={<Protected role="customer"><Cart /></Protected>} />
        <Route path="/my-orders"   element={<Protected role="customer"><MyOrders /></Protected>} />
        <Route path="/dashboard"   element={<Protected role="staff"><Dashboard /></Protected>} />
        <Route path="/manage-menu" element={<Protected role="staff"><ManageMenu /></Protected>} />
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        <AppInner />
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
