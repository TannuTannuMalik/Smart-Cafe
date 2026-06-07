import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // helper — gets the id regardless of whether it's _id or id
  const getId = (item) => item._id || item.id;

  const addToCart = (item) => {
    setCartItems((prev) => {
      const exists = prev.find((c) => getId(c.item) === getId(item));
      if (exists) return prev.map((c) =>
        getId(c.item) === getId(item) ? { ...c, quantity: c.quantity + 1 } : c
      );
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart  = (itemId) =>
    setCartItems((prev) => prev.filter((c) => getId(c.item) !== itemId));

  const updateQuantity  = (itemId, qty) => {
    if (qty < 1) return removeFromCart(itemId);
    setCartItems((prev) => prev.map((c) =>
      getId(c.item) === itemId ? { ...c, quantity: qty } : c
    ));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((s, c) => s + c.quantity, 0);
  const cartTotal = cartItems.reduce((s, c) => s + c.item.price * c.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);