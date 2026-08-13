import React, { createContext, useState, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await api.get('/cart');
      setCart(res.data.data);
      const count = res.data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(count);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  const addToCart = async (foodId, restaurantId, quantity = 1) => {
    if (!user) return { error: 'Please login to add items to cart' };
    try {
      const res = await api.post('/cart', { foodId, restaurantId, quantity });
      setCart(res.data.data);
      const count = res.data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(count);
      return { success: true };
    } catch (error) {
      return { error: error.response?.data?.message || 'Failed to add to cart' };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await api.delete(`/cart/${itemId}`);
      setCart(res.data.data);
      const count = res.data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(count);
    } catch (error) {
      console.error('Failed to remove from cart:', error);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCart(null);
      setCartCount(0);
    } catch (error) {
      console.error('Failed to clear cart:', error);
    }
  };

  return (
    <CartContext.Provider value={{ cart, cartCount, fetchCart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
