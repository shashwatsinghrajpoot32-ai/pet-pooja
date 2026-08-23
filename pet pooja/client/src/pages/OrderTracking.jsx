import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, Circle, Clock, Bike, Package, Home as HomeIcon } from 'lucide-react';
import { io } from 'socket.io-client';
import api from '../services/api';

const ORDER_STATUSES = [
  { key: 'PLACED', label: 'Order Placed', icon: Package, desc: 'We received your order' },
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle, desc: 'Restaurant confirmed your order' },
  { key: 'PREPARING', label: 'Preparing', icon: Clock, desc: 'Chef is preparing your food' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Bike, desc: 'Rider is on the way' },
  { key: 'DELIVERED', label: 'Delivered', icon: HomeIcon, desc: 'Enjoy your meal! 🎉' },
];

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();

    // Socket.IO for real-time updates
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://pet-pooja-api-934i.onrender.com/api');
    socket.on('orderStatusUpdated', (data) => {
      if (data.orderId === id) {
        setOrder(prev => prev ? { ...prev, orderStatus: data.status } : prev);
      }
    });
    return () => socket.disconnect();
  }, [id]);

  const currentStatusIndex = ORDER_STATUSES.findIndex(s => s.key === order?.orderStatus);
  const isCancelled = order?.orderStatus === 'CANCELLED';

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-24 space-y-4">
        <div className="skeleton h-8 w-48 rounded-xl" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-24 text-center">
        <p className="font-bold text-secondary text-xl">Order not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24">
      <h1 className="section-title mb-2">Track Order</h1>
      <p className="text-secondary-light text-sm mb-8">Order #{order._id?.slice(-6).toUpperCase()}</p>

      {/* Status Tracker */}
      <div className="card p-6 mb-6">
        {isCancelled ? (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">❌</div>
            <p className="font-bold text-error text-xl">Order Cancelled</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-5 top-8 bottom-8 w-0.5 bg-gray-200" />
            <div
              className="absolute left-5 top-8 w-0.5 bg-primary transition-all duration-700"
              style={{ height: `${(currentStatusIndex / (ORDER_STATUSES.length - 1)) * 100}%` }}
            />

            {ORDER_STATUSES.map((status, i) => {
              const isDone = i <= currentStatusIndex;
              const isCurrent = i === currentStatusIndex;
              const Icon = status.icon;
              return (
                <div key={status.key} className="relative flex gap-5 items-start mb-7 last:mb-0">
                  <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                    isDone ? 'bg-primary text-white shadow-primary/40 shadow-md' : 'bg-gray-100 text-secondary-light'
                  } ${isCurrent ? 'scale-110' : ''}`}>
                    <Icon size={18} />
                  </div>
                  <div className="pt-1.5">
                    <p className={`font-bold text-sm ${isDone ? 'text-secondary' : 'text-secondary-light'}`}>
                      {status.label}
                    </p>
                    <p className={`text-xs mt-0.5 ${isDone ? 'text-secondary-light' : 'text-gray-300'}`}>
                      {status.desc}
                    </p>
                    {isCurrent && !isCancelled && (
                      <span className="inline-flex items-center gap-1.5 mt-2 text-primary text-xs font-semibold">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                        Current Status
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Items */}
      <div className="card p-5">
        <h3 className="font-bold text-secondary mb-4 pb-4 border-b border-gray-100">Order Details</h3>
        <div className="space-y-3 text-sm mb-4">
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-secondary-light">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-medium text-secondary">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-secondary-light">
            <span>Delivery Fee</span><span className="text-secondary">₹{order.deliveryFee}</span>
          </div>
          <div className="flex justify-between font-bold text-secondary pt-2 border-t">
            <span>Total</span><span className="text-primary">₹{order.totalAmount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
