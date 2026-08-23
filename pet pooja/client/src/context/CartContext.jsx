import React, {
  createContext,
  useState,
  useContext,
  useEffect,
} from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const [cart, setCart] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  // =====================================================
  // Update cart count safely
  // =====================================================
  const updateCartState = (cartData) => {
    setCart(cartData || null);

    const count =
      cartData?.items?.reduce(
        (sum, item) =>
          sum + (Number(item.quantity) || 0),
        0
      ) || 0;

    setCartCount(count);
  };

  // =====================================================
  // Fetch Cart
  // =====================================================
  const fetchCart = async () => {
    if (!user) {
      setCart(null);
      setCartCount(0);
      return;
    }

    try {
      const res = await api.get('/cart');

      updateCartState(
        res.data?.data || null
      );

    } catch (error) {
      console.error(
        'Failed to fetch cart:',
        error
      );

      // If cart is not found / unavailable,
      // don't keep stale cart data.
      if (
        error.response?.status === 404
      ) {
        setCart(null);
        setCartCount(0);
      }
    }
  };

  // =====================================================
  // Automatically fetch cart when user logs in
  // or user changes
  // =====================================================
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart(null);
      setCartCount(0);
    }
  }, [user]);

  // =====================================================
  // Add To Cart
  // =====================================================
  const addToCart = async (
    foodId,
    restaurantId,
    quantity = 1
  ) => {
    if (!user) {
      return {
        error:
          'Please login to add items to cart',
      };
    }

    if (!foodId) {
      return {
        error: 'Food item is required',
      };
    }

    if (!restaurantId) {
      return {
        error: 'Restaurant is required',
      };
    }

    const validQuantity =
      Math.max(
        1,
        Number(quantity) || 1
      );

    try {
      const res = await api.post(
        '/cart',
        {
          foodId,
          restaurantId,
          quantity: validQuantity,
        }
      );

      updateCartState(
        res.data?.data || null
      );

      return {
        success: true,
        data: res.data?.data,
      };

    } catch (error) {
      console.error(
        'Failed to add to cart:',
        error
      );

      return {
        error:
          error.response?.data?.message ||
          'Failed to add to cart',
      };
    }
  };

  // =====================================================
  // Remove From Cart
  // =====================================================
  const removeFromCart = async (
    itemId
  ) => {
    if (!user) {
      return {
        error:
          'Please login first',
      };
    }

    if (!itemId) {
      return {
        error:
          'Cart item is required',
      };
    }

    try {
      const res = await api.delete(
        `/cart/${itemId}`
      );

      updateCartState(
        res.data?.data || null
      );

      return {
        success: true,
        data: res.data?.data,
      };

    } catch (error) {
      console.error(
        'Failed to remove from cart:',
        error
      );

      return {
        error:
          error.response?.data?.message ||
          'Failed to remove from cart',
      };
    }
  };

  // =====================================================
  // Clear Cart
  // =====================================================
  const clearCart = async () => {
    if (!user) {
      setCart(null);
      setCartCount(0);

      return {
        error:
          'Please login first',
      };
    }

    try {
      await api.delete(
        '/cart/clear'
      );

      setCart(null);
      setCartCount(0);

      return {
        success: true,
      };

    } catch (error) {
      console.error(
        'Failed to clear cart:',
        error
      );

      return {
        error:
          error.response?.data?.message ||
          'Failed to clear cart',
      };
    }
  };

  // =====================================================
  // Context
  // =====================================================
  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        fetchCart,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// =======================================================
// Hook
// =======================================================
export const useCart = () =>
  useContext(CartContext);