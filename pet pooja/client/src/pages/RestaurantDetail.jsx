import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Star,
  Clock,
  Bike,
  MapPin,
  Share2,
  Heart,
  Check,
} from 'lucide-react';

import api from '../services/api';
import FoodCard from '../components/FoodCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const RestaurantDetail = () => {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  const [loading, setLoading] = useState(true);

  // Like state
  const [liked, setLiked] = useState(false);

  // Share state
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const [restRes, foodRes] = await Promise.all([
          api.get(`/restaurants/${id}`),
          api.get(`/foods?restaurantId=${id}`),
        ]);

        setRestaurant(restRes.data.data);

        const foodList = foodRes.data.data || [];
        setFoods(foodList);

        const catNames = [
          'All',
          ...new Set(
            foodList
              .map((f) => f.category?.name || 'Other')
              .filter(Boolean)
          ),
        ];

        setCategories(catNames);
      } catch (e) {
        console.error('Failed to load restaurant:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [id]);

  const filteredFoods =
    activeCategory === 'All'
      ? foods
      : foods.filter(
          (f) => f.category?.name === activeCategory
        );

  // -----------------------------
  // LIKE BUTTON
  // -----------------------------
  const handleLike = () => {
    setLiked((prev) => !prev);
  };

  // -----------------------------
  // SHARE BUTTON
  // -----------------------------
  const handleShare = async () => {
    const shareUrl = window.location.href;

    try {
      // Mobile / supported browsers
      if (navigator.share) {
        await navigator.share({
          title: restaurant?.name || 'Pet Pooja',
          text: `Check out ${restaurant?.name || 'this restaurant'} on Pet Pooja!`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        // Desktop fallback
        await navigator.clipboard.writeText(shareUrl);

        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      } else {
        // Older browser fallback
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;

        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);

        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      }
    } catch (error) {
      // User cancelled share popup
      console.log('Share cancelled:', error);
    }
  };

  // -----------------------------
  // LOADING
  // -----------------------------
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-12">
        <div className="skeleton h-64 w-full rounded-2xl mb-6" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LoadingSkeleton type="food" count={6} />
        </div>
      </div>
    );
  }

  // -----------------------------
  // RESTAURANT NOT FOUND
  // -----------------------------
  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>

          <h2 className="text-xl font-bold text-secondary">
            Restaurant not found
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">

      {/* =====================================
          RESTAURANT BANNER
      ====================================== */}
      <div className="relative h-64 md:h-80 overflow-hidden">

        <img
          src={
            restaurant.image ||
            'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=80'
          }
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Restaurant info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 max-w-5xl mx-auto">

          <div className="flex items-end gap-4">

            {/* =====================================
                RESTAURANT LOGO
            ====================================== */}
            <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0 overflow-hidden">

              {restaurant.logo ? (
                <img
                  src={restaurant.logo}
                  alt={`${restaurant.name} logo`}
                  className="w-full h-full object-cover rounded-2xl"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling.style.display = 'flex';
                  }}
                />
              ) : null}

              {/* Fallback logo */}
              <div
                className={`${
                  restaurant.logo ? 'hidden' : 'flex'
                } w-full h-full items-center justify-center text-4xl`}
              >
                🍽️
              </div>

            </div>

            {/* Restaurant name */}
            <div className="flex-1 min-w-0">

              <h1 className="text-2xl md:text-3xl font-black text-white mb-1">
                {restaurant.name}
              </h1>

              <p className="text-white/70 text-sm">
                {restaurant.cuisine?.join(', ')}
              </p>

            </div>

          </div>

        </div>
      </div>

      {/* =====================================
          DETAILS BAR
      ====================================== */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">

        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center gap-6 text-sm">

          {/* Rating */}
          <div className="flex items-center gap-1.5 text-green-600 font-bold">

            <Star
              size={15}
              fill="currentColor"
            />

            {restaurant.rating?.toFixed(1) || '4.0'}

            <span className="text-secondary-light font-normal ml-1">
              ({restaurant.reviewCount || 100}+ ratings)
            </span>

          </div>

          {/* Delivery time */}
          <div className="flex items-center gap-1.5 text-secondary-light">

            <Clock
              size={15}
              className="text-primary"
            />

            {restaurant.deliveryTime || 30} mins

          </div>

          {/* Free delivery */}
          <div className="flex items-center gap-1.5 text-secondary-light">

            <Bike
              size={15}
              className="text-primary"
            />

            Free Delivery

          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-secondary-light">

            <MapPin
              size={15}
              className="text-primary"
            />

            {restaurant.address?.city || 'Bengaluru'}

          </div>

          {/* =====================================
              LIKE + SHARE
          ====================================== */}
          <div className="ml-auto flex gap-2">

            {/* LIKE */}
            <button
              onClick={handleLike}
              aria-label={
                liked
                  ? 'Remove from favourites'
                  : 'Add to favourites'
              }
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                liked
                  ? 'bg-red-50'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <Heart
                size={17}
                className={
                  liked
                    ? 'text-red-500'
                    : 'text-secondary-light'
                }
                fill={liked ? 'currentColor' : 'none'}
              />
            </button>

            {/* SHARE */}
            <button
              onClick={handleShare}
              aria-label="Share restaurant"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                copied
                  ? 'bg-green-50'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {copied ? (
                <Check
                  size={17}
                  className="text-green-600"
                />
              ) : (
                <Share2
                  size={17}
                  className="text-secondary-light"
                />
              )}
            </button>

          </div>

        </div>

      </div>

      {/* =====================================
          MENU CONTENT
      ====================================== */}
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 mb-8">

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                  activeCategory === cat
                    ? 'bg-primary text-white shadow-primary/30 shadow-md'
                    : 'bg-white text-secondary-light hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}

          </div>
        )}

        {/* =====================================
            FOOD GRID
        ====================================== */}
        {filteredFoods.length > 0 ? (

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">

            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={{
                  ...food,
                  restaurantId:
                    food.restaurantId?._id || id,
                }}
              />
            ))}

          </div>

        ) : (

          <div className="text-center py-20">

            <div className="text-5xl mb-4">
              🍽️
            </div>

            <p className="font-semibold text-secondary">
              No menu items yet
            </p>

            <p className="text-secondary-light text-sm mt-1">
              Check back soon!
            </p>

          </div>

        )}

      </div>

    </div>
  );
};

export default RestaurantDetail;