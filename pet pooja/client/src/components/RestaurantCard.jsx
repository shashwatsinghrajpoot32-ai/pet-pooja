import React from 'react';
import { Star, Clock, Bike, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const RestaurantCard = ({ restaurant }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const handleFavorite = (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to save favorites', 'warning');
      return;
    }
    addToast('Added to favorites!', 'success');
  };

  const discountBadge = restaurant.offers?.[0];

  return (
    <Link to={`/restaurants/${restaurant._id}`} className="card block overflow-hidden group cursor-pointer">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img
          src={restaurant.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80'}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Favorite Button */}
        <button
          onClick={handleFavorite}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-sm"
        >
          <Heart size={14} className="text-gray-400 hover:text-primary transition-colors" />
        </button>
        {/* Discount Badge */}
        {discountBadge && (
          <div className="absolute bottom-3 left-3 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg">
            {discountBadge}
          </div>
        )}
        {/* Closed Overlay */}
        {!restaurant.isActive && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-white text-secondary text-sm font-semibold px-4 py-2 rounded-xl">Currently Closed</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-1.5">
          <h3 className="font-bold text-secondary text-base leading-tight">{restaurant.name}</h3>
          <div className="flex items-center gap-1 bg-green-50 text-green-700 text-xs font-bold px-2 py-0.5 rounded-lg ml-2 flex-shrink-0">
            <Star size={10} fill="currentColor" />
            {restaurant.rating?.toFixed(1) || '4.0'}
          </div>
        </div>
        <p className="text-secondary-light text-sm mb-3 truncate">{restaurant.cuisine?.join(', ')}</p>
        <div className="flex items-center gap-4 text-xs text-secondary-light border-t border-gray-100 pt-3">
          <span className="flex items-center gap-1.5">
            <Clock size={13} className="text-primary" />
            {restaurant.deliveryTime || 30} mins
          </span>
          <span className="flex items-center gap-1.5">
            <Bike size={13} className="text-primary" />
            {restaurant.deliveryFee === 0 ? 'Free Delivery' : `₹${restaurant.deliveryFee} delivery`}
          </span>
          <span className="ml-auto font-medium text-secondary">₹{restaurant.priceForTwo} for 2</span>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
