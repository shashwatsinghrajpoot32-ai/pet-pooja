import React, { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../services/api';

const Cart = () => {
  const { cart, fetchCart, removeFromCart } = useCart();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart().finally(() => setLoading(false));
  }, []);

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) {
      await removeFromCart(itemId);
    } else {
      try {
        await api.put('/cart', { itemId, quantity });
        fetchCart();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-12">
        <div className="skeleton h-8 w-48 rounded-xl mb-8" />
        {[1,2,3].map(i => <div key={i} className="skeleton h-24 w-full rounded-2xl mb-4" />)}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-12 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-2xl font-black text-secondary mb-3">Your cart is empty</h2>
        <p className="text-secondary-light mb-8">Looks like you haven't added anything yet</p>
        <button onClick={() => navigate('/restaurants')} className="btn-primary">Browse Restaurants</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24">
      <h1 className="section-title mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item._id} className="card p-4 flex items-center gap-4">
              <img
                src={item.foodId?.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=100&q=80'}
                alt={item.foodId?.name}
                className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-secondary text-sm truncate">{item.foodId?.name}</h4>
                <p className="text-primary font-semibold text-sm mt-1">₹{item.price}</p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="flex items-center gap-2 bg-gray-100 rounded-xl">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center text-secondary hover:text-primary transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-bold text-secondary w-6 text-center text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center text-secondary hover:text-primary transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item._id)} className="w-8 h-8 flex items-center justify-center text-error hover:bg-red-50 rounded-xl transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="font-bold text-secondary w-16 text-right text-sm">₹{item.price * item.quantity}</p>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h3 className="font-bold text-secondary text-base mb-4 pb-4 border-b border-gray-100">Bill Summary</h3>
            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between text-secondary-light">
                <span>Subtotal</span>
                <span className="font-medium text-secondary">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-secondary-light">
                <span>Delivery Fee</span>
                <span className={deliveryFee === 0 ? 'text-green-600 font-medium' : 'font-medium text-secondary'}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-secondary-light">
                <span>Taxes & Charges</span>
                <span className="font-medium text-secondary">₹{tax}</span>
              </div>
              {subtotal <= 500 && (
                <p className="text-xs text-green-600 bg-green-50 rounded-lg px-3 py-2">
                  Add ₹{500 - subtotal} more for free delivery!
                </p>
              )}
            </div>
            <div className="flex justify-between font-black text-secondary border-t border-gray-100 pt-4 mb-5">
              <span>Total</span>
              <span className="text-primary">₹{total}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn-primary w-full justify-center shadow-primary">
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
