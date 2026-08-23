import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, CreditCard, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const Checkout = () => {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India'
  });
  const [phone, setPhone] = useState(user?.phone || '');

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.street || !address.city) {
      addToast('Please fill in your delivery address', 'warning');
      return;
    }
    if (!phone) {
      addToast('Please enter a contact number', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/orders', {
        restaurantId: cart.restaurantId,
        items: items.map(i => ({
          foodId: i.foodId?._id || i.foodId,
          name: i.foodId?.name,
          quantity: i.quantity,
          price: i.price
        })),
        subtotal,
        discount: 0,
        deliveryFee,
        tax,
        totalAmount: total,
        deliveryAddress: address,
        phone,
      });
      addToast('Order placed successfully! 🎉', 'success');
      await fetchCart();
      navigate(`/orders/${res.data.data._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to place order', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-24 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <p className="font-bold text-secondary text-xl">Your cart is empty</p>
        <button onClick={() => navigate('/restaurants')} className="btn-primary mt-6">Browse Restaurants</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24">
      <h1 className="section-title mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Address & Contact */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="card p-6">
              <h3 className="font-bold text-secondary flex items-center gap-2 mb-5">
                <MapPin size={18} className="text-primary" /> Delivery Address
              </h3>
              <div className="space-y-4">
                <input required placeholder="Street / House No." value={address.street} onChange={e => setAddress({...address, street: e.target.value})} className="input-field" />
                <div className="grid grid-cols-2 gap-4">
                  <input required placeholder="City" value={address.city} onChange={e => setAddress({...address, city: e.target.value})} className="input-field" />
                  <input placeholder="State" value={address.state} onChange={e => setAddress({...address, state: e.target.value})} className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input placeholder="ZIP Code" value={address.zipCode} onChange={e => setAddress({...address, zipCode: e.target.value})} className="input-field" />
                  <input placeholder="Country" value={address.country} onChange={e => setAddress({...address, country: e.target.value})} className="input-field" />
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="card p-6">
              <h3 className="font-bold text-secondary flex items-center gap-2 mb-5">
                <Phone size={18} className="text-primary" /> Contact
              </h3>
              <input
                required
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Payment */}
            <div className="card p-6">
              <h3 className="font-bold text-secondary flex items-center gap-2 mb-4">
                <CreditCard size={18} className="text-primary" /> Payment Method
              </h3>
              <div className="flex items-center gap-3 p-4 border-2 border-primary rounded-xl bg-primary/5">
                <CheckCircle size={18} className="text-primary" />
                <span className="font-medium text-secondary text-sm">Cash on Delivery</span>
              </div>
            </div>
          </div>

          {/* Right — Summary */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-24">
              <h3 className="font-bold text-secondary text-base mb-4 pb-4 border-b border-gray-100">Order Summary</h3>
              <div className="space-y-3 mb-4 text-sm">
                {items.map(item => (
                  <div key={item._id} className="flex justify-between text-secondary-light">
                    <span className="truncate">{item.foodId?.name} ×{item.quantity}</span>
                    <span className="font-medium text-secondary ml-3 flex-shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm border-t border-gray-100 pt-4 mb-4">
                <div className="flex justify-between text-secondary-light">
                  <span>Subtotal</span><span className="text-secondary font-medium">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-secondary-light">
                  <span>Delivery</span>
                  <span className={deliveryFee === 0 ? 'text-green-600 font-medium' : 'text-secondary font-medium'}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-secondary-light">
                  <span>Tax (5%)</span><span className="text-secondary font-medium">₹{tax}</span>
                </div>
              </div>
              <div className="flex justify-between font-black text-secondary border-t pt-4 mb-5">
                <span>Total</span><span className="text-primary">₹{total}</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center shadow-primary disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Placing order...
                  </span>
                ) : `Place Order — ₹${total}`}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
