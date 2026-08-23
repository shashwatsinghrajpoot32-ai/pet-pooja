import React, { useEffect, useState } from 'react';
import { X, Star, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const FALLBACK_OFFER = {
  title: '🔥 PET POOJA SPECIAL',
  description: 'Craving something delicious?',
  originalPrice: 499,
  discountedPrice: 249,
  discountValue: 50,
  discountType: 'PERCENTAGE',
  image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80',
  food: { name: 'Cheese Burst Pizza' },
  restaurant: { name: 'The Pizza House' },
};

const OfferPopup = () => {
  const [visible, setVisible] = useState(false);
  const [offer, setOffer] = useState(null);
  const [isExiting, setIsExiting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Don't show again in this session
    if (sessionStorage.getItem('pet_pooja_popup_shown')) return;

    const fetchOffer = async () => {
      try {
        const res = await api.get('/offers');
        if (res.data.data?.length > 0) {
          setOffer(res.data.data[0]);
        } else {
          setOffer(FALLBACK_OFFER);
        }
      } catch (e) {
        setOffer(FALLBACK_OFFER);
      }
    };

    fetchOffer();

    const timer = setTimeout(() => {
      setVisible(true);
      sessionStorage.setItem('pet_pooja_popup_shown', '1');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => setVisible(false), 300);
  };

  if (!visible || !offer) return null;

  const discount = offer.discountType === 'PERCENTAGE'
    ? `${offer.discountValue}% OFF`
    : `₹${offer.discountValue} OFF`;

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className={`relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-sm z-10 ${
        isExiting ? 'animate-[scaleOut_0.3s_ease-in_forwards]' : 'animate-scale-in'
      }`}>
        {/* Close */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors"
        >
          <X size={16} className="text-secondary" />
        </button>

        {/* Image */}
        <div className="relative h-52">
          <img
            src={offer.image}
            alt={offer.food?.name || 'Special Offer'}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {/* Discount Tag */}
          <div className="absolute top-4 left-4 bg-primary text-white font-black text-lg px-3 py-1.5 rounded-2xl shadow-primary">
            {discount}
          </div>
          {/* Title overlay */}
          <div className="absolute bottom-4 left-4 right-12">
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider mb-0.5">{offer.title}</p>
            <h3 className="text-white font-bold text-xl leading-tight">
              {offer.food?.name || 'Special Item'}
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-secondary-light text-sm mb-0.5">{offer.restaurant?.name || ''}</p>
              <p className="text-secondary-light text-sm">{offer.description}</p>
            </div>
            <div className="text-right">
              {offer.originalPrice && (
                <p className="text-secondary-light line-through text-sm">₹{offer.originalPrice}</p>
              )}
              {offer.discountedPrice && (
                <p className="text-secondary font-black text-2xl">₹{offer.discountedPrice}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => { handleClose(); navigate('/restaurants'); }}
            className="btn-primary w-full justify-center shadow-primary"
          >
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfferPopup;
