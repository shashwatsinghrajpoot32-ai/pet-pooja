import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../services/api';

const STATUS_COLORS = {
  PLACED: 'bg-blue-50 text-blue-600',
  CONFIRMED: 'bg-yellow-50 text-yellow-600',
  PREPARING: 'bg-orange-50 text-primary',
  OUT_FOR_DELIVERY: 'bg-purple-50 text-purple-600',
  DELIVERED: 'bg-green-50 text-green-600',
  CANCELLED: 'bg-red-50 text-error',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then(res => setOrders(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-24 space-y-4">
        {[1,2,3].map(i => <div key={i} className="skeleton h-28 w-full rounded-2xl" />)}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-24 text-center py-24">
        <div className="text-8xl mb-6">📦</div>
        <h2 className="text-2xl font-black text-secondary mb-3">No orders yet</h2>
        <p className="text-secondary-light mb-8">You haven't placed any orders yet.</p>
        <Link to="/restaurants" className="btn-primary">Order Now</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24">
      <h1 className="section-title mb-8">My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-all group">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Package size={22} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-secondary text-sm">Order #{order._id?.slice(-6).toUpperCase()}</p>
              <p className="text-secondary-light text-xs mt-1">
                {order.items?.length} item(s) • ₹{order.totalAmount}
              </p>
              <p className="text-secondary-light text-xs mt-0.5">
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <span className={`px-3 py-1.5 rounded-xl text-xs font-bold flex-shrink-0 ${STATUS_COLORS[order.orderStatus] || 'bg-gray-50 text-secondary-light'}`}>
              {order.orderStatus?.replace(/_/g, ' ')}
            </span>
            <ChevronRight size={16} className="text-secondary-light group-hover:text-primary transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
