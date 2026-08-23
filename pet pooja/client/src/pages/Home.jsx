import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import HeroSlider from '../components/HeroSlider';
import OfferPopup from '../components/OfferPopup';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  ChevronRight,
  Search,
  Flame,
  Star,
  TrendingUp
} from 'lucide-react';

// ======================================================
// Category fallback emojis
// ======================================================
const CATEGORY_EMOJI = {
  Pizza: '🍕',
  Burger: '🍔',
  Biryani: '🍛',
  Sushi: '🍣',
  Desserts: '🍰',
  Beverages: '🥤',
  Rolls: '🌯',
  Noodles: '🍜',
  Sandwich: '🥪',
  Salad: '🥗',
  Chinese: '🥡',
  South: '🥘',
  'South Indian': '🍲',
  'Main Course': '🍛',
  'Rice & Biryani': '🍚',
  Starters: '🍢',
  Breads: '🥖',
  'Fast Food': '🍔',
  Pasta: '🍝',
  Thali: '🍱',
  Snacks: '🍿',
  Soup: '🍲',
  'North Indian': '🍛',
  Mughlai: '🥘',
  Kebabs: '🍢',
  Healthy: '🥗',
  Breakfast: '🍳',
};

// ======================================================
// Helper: Get category image from different possible fields
// ======================================================
const getCategoryImage = (category) => {
  if (!category) return '';

  return (
    category.imageUrl ||
    category.image ||
    category.icon ||
    ''
  );
};

// ======================================================
// Helper: check whether category image is actually valid
// ======================================================
const hasValidCategoryImage = (imageUrl) => {
  if (!imageUrl) return false;

  const image = String(imageUrl).trim();

  if (!image) return false;

  const invalidImages = [
    'no-photo.jpg',
    '/no-photo.jpg',
    'no-photo',
    '/no-photo',
    'undefined',
    'null',
    'default.jpg',
    '/default.jpg',
  ];

  return !invalidImages.includes(image.toLowerCase());
};

// ======================================================
// Home Component
// ======================================================
const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);

  const [loadingRestaurants, setLoadingRestaurants] =
    useState(true);

  const [loadingFoods, setLoadingFoods] =
    useState(true);

  const [searchQuery, setSearchQuery] =
    useState('');

  const navigate = useNavigate();

  // ======================================================
  // Fetch Home Page Data
  // ======================================================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          restRes,
          foodRes,
          catRes,
          offerRes,
        ] = await Promise.all([
          api.get('/restaurants'),
          api.get('/foods'),
          api.get('/categories'),
          api.get('/offers'),
        ]);

        setRestaurants(
          restRes.data?.data || []
        );

        setFoods(
          foodRes.data?.data || []
        );

        setCategories(
          catRes.data?.data || []
        );

        setOffers(
          offerRes.data?.data || []
        );

      } catch (error) {
        console.error(
          'Failed to fetch home data:',
          error
        );

      } finally {
        setLoadingRestaurants(false);
        setLoadingFoods(false);
      }
    };

    fetchData();
  }, []);

  // ======================================================
  // Search
  // ======================================================
  const handleSearch = (e) => {
    e.preventDefault();

    const query =
      searchQuery.trim();

    if (query) {
      navigate(
        `/search?q=${encodeURIComponent(query)}`
      );
    }
  };

  // ======================================================
  // Popular Restaurants
  // ======================================================
  const popularRestaurants =
    restaurants
      .filter(
        restaurant =>
          restaurant.isActive !== false
      )
      .slice(0, 8);

  // ======================================================
  // Recommended Foods
  // ======================================================
  const recommendedFoods =
    foods
      .filter(
        food =>
          food.isAvailable !== false
      )
      .slice(0, 6);

  // ======================================================
  // Fallback Categories
  // ======================================================
  const displayCategories =
    categories.length > 0
      ? categories
      : [
          {
            _id: 'fallback-pizza',
            name: 'Pizza',
            imageUrl: '',
          },
          {
            _id: 'fallback-burger',
            name: 'Burger',
            imageUrl: '',
          },
          {
            _id: 'fallback-biryani',
            name: 'Biryani',
            imageUrl: '',
          },
          {
            _id: 'fallback-sushi',
            name: 'Sushi',
            imageUrl: '',
          },
          {
            _id: 'fallback-desserts',
            name: 'Desserts',
            imageUrl: '',
          },
          {
            _id: 'fallback-beverages',
            name: 'Beverages',
            imageUrl: '',
          },
          {
            _id: 'fallback-rolls',
            name: 'Rolls',
            imageUrl: '',
          },
          {
            _id: 'fallback-noodles',
            name: 'Noodles',
            imageUrl: '',
          },
        ];

  // ======================================================
  // Category Image Error Handler
  // ======================================================
  const handleCategoryImageError = (e) => {
    if (!e?.currentTarget) return;

    e.currentTarget.style.display =
      'none';

    const fallback =
      e.currentTarget.parentElement?.querySelector(
        '.category-fallback-icon'
      );

    if (fallback) {
      fallback.style.display = 'flex';
    }
  };

  return (
    <div className="min-h-screen">

      {/* ==================================================
          Offer Popup
      ================================================== */}
      <OfferPopup />

      {/* ==================================================
          Hero Slider
      ================================================== */}
      <HeroSlider />

      {/* ==================================================
          Search Bar
      ================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl shadow-card-hover p-3 flex gap-3"
        >

          <div className="flex-1 flex items-center gap-3 px-4 bg-background rounded-xl">

            <Search
              size={18}
              className="text-secondary-light flex-shrink-0"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
              placeholder="Search for food, restaurants, cuisines..."
              className="w-full bg-transparent py-3 text-secondary placeholder-secondary-light/60 focus:outline-none text-sm"
            />

          </div>

          <button
            type="submit"
            className="btn-primary"
          >
            Search
          </button>

        </form>

      </div>

      {/* ==================================================
          Main Content
      ================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">

        {/* ==================================================
            Food Categories
        ================================================== */}
        <section>

          <div className="flex items-center justify-between mb-6">

            <h2 className="section-title">
              What are you craving?
            </h2>

            <button
              onClick={() =>
                navigate('/restaurants')
              }
              className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              See All
              <ChevronRight size={16} />
            </button>

          </div>

          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">

            {displayCategories.map(
              (cat) => {

                const categoryImage =
                  getCategoryImage(cat);

                const validImage =
                  hasValidCategoryImage(
                    categoryImage
                  );

                const emoji =
                  CATEGORY_EMOJI[
                    cat.name
                  ] || '🍽️';

                return (
                  <button
                    key={cat._id}
                    onClick={() =>
                      navigate(
                        `/search?category=${encodeURIComponent(
                          cat.name
                        )}`
                      )
                    }
                    className="flex-shrink-0 flex flex-col items-center gap-2.5 group"
                  >

                    {/* Category Icon Container */}
                    <div className="w-20 h-20 bg-primary/10 hover:bg-primary/20 rounded-2xl flex items-center justify-center text-4xl group-hover:scale-105 transition-all shadow-sm overflow-hidden relative">

                      {/* Real Category Image */}
                      {validImage && (
                        <img
                          src={
                            categoryImage
                          }
                          alt={
                            cat.name ||
                            'Category'
                          }
                          className="w-12 h-12 object-contain"
                          onError={
                            handleCategoryImageError
                          }
                        />
                      )}

                      {/* Emoji Fallback */}
                      <span
                        className="category-fallback-icon w-full h-full flex items-center justify-center text-4xl"
                        style={{
                          display:
                            validImage
                              ? 'none'
                              : 'flex',
                        }}
                      >
                        {emoji}
                      </span>

                    </div>

                    {/* Category Name */}
                    <span className="text-xs font-semibold text-secondary-light group-hover:text-secondary transition-colors whitespace-nowrap">
                      {cat.name}
                    </span>

                  </button>
                );
              }
            )}

          </div>

        </section>

        {/* ==================================================
            Popular Restaurants
        ================================================== */}
        <section>

          <div className="flex items-center justify-between mb-6">

            <div>

              <h2 className="section-title flex items-center gap-2">

                <TrendingUp
                  size={24}
                  className="text-primary"
                />

                Popular Restaurants

              </h2>

              <p className="text-secondary-light text-sm mt-1">
                Loved by our Pet Pooja family
              </p>

            </div>

            <button
              onClick={() =>
                navigate('/restaurants')
              }
              className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              View All
              <ChevronRight size={16} />
            </button>

          </div>

          {loadingRestaurants ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              <LoadingSkeleton
                type="restaurant"
                count={4}
              />

            </div>

          ) : popularRestaurants.length > 0 ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">

              {popularRestaurants.map(
                (restaurant) => (

                  <RestaurantCard
                    key={
                      restaurant._id
                    }
                    restaurant={
                      restaurant
                    }
                  />

                )
              )}

            </div>

          ) : (

            <div className="text-center py-16 text-secondary-light">

              <div className="text-5xl mb-4">
                🍽️
              </div>

              <p className="font-semibold text-secondary">
                No restaurants yet
              </p>

              <p className="text-sm">
                Our chefs are preparing something amazing!
              </p>

            </div>

          )}

        </section>

        {/* ==================================================
            Offers Banner
        ================================================== */}
        {offers.length > 0 && (

          <section>

            <div className="flex items-center justify-between mb-6">

              <h2 className="section-title flex items-center gap-2">

                <Flame
                  size={24}
                  className="text-primary"
                />

                Today's Best Offers

              </h2>

              <button
                onClick={() =>
                  navigate('/offers')
                }
                className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
              >
                View All
                <ChevronRight size={16} />
              </button>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              {offers
                .filter(
                  offer =>
                    offer.active !== false
                )
                .slice(0, 3)
                .map(
                  (offer) => (

                    <div
                      key={
                        offer._id
                      }
                      className="card overflow-hidden group cursor-pointer"
                      onClick={() =>
                        navigate(
                          '/offers'
                        )
                      }
                    >

                      <div className="relative h-36 overflow-hidden">

                        {offer.image &&
                        hasValidCategoryImage(
                          offer.image
                        ) ? (

                          <img
                            src={
                              offer.image
                            }
                            alt={
                              offer.title ||
                              'Offer'
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(
                              e
                            ) => {
                              e.currentTarget.style.display =
                                'none';

                              const fallback =
                                e.currentTarget.parentElement?.querySelector(
                                  '.offer-image-fallback'
                                );

                              if (
                                fallback
                              ) {
                                fallback.style.display =
                                  'flex';
                              }
                            }}
                          />

                        ) : null}

                        {/* Offer Image Fallback */}
                        <div
                          className="offer-image-fallback w-full h-full bg-primary/10 items-center justify-center text-5xl"
                          style={{
                            display:
                              offer.image &&
                              hasValidCategoryImage(
                                offer.image
                              )
                                ? 'none'
                                : 'flex',
                          }}
                        >
                          🏷️
                        </div>

                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                        <div className="absolute top-3 left-3 bg-primary text-white text-sm font-black px-2.5 py-1 rounded-xl">

                          {offer.discountType ===
                          'PERCENTAGE'
                            ? `${offer.discountValue}% OFF`
                            : `₹${offer.discountValue} OFF`}

                        </div>

                        <div className="absolute bottom-3 left-3 right-3">

                          <p className="text-white font-bold text-base leading-tight">
                            {offer.title}
                          </p>

                        </div>

                      </div>

                      <div className="px-4 py-3">

                        <p className="text-secondary-light text-sm">
                          {
                            offer.description
                          }
                        </p>

                      </div>

                    </div>

                  )
                )}

            </div>

          </section>

        )}

        {/* ==================================================
            Recommended Foods
        ================================================== */}
        <section>

          <div className="flex items-center justify-between mb-6">

            <div>

              <h2 className="section-title flex items-center gap-2">

                <Star
                  size={24}
                  className="text-primary"
                />

                Recommended for You

              </h2>

              <p className="text-secondary-light text-sm mt-1">
                Hand-picked favourites
              </p>

            </div>

          </div>

          {loadingFoods ? (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <LoadingSkeleton
                type="food"
                count={4}
              />

            </div>

          ) : recommendedFoods.length > 0 ? (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">

              {recommendedFoods.map(
                (food) => (

                  <FoodCard
                    key={
                      food._id
                    }
                    food={
                      food
                    }
                  />

                )
              )}

            </div>

          ) : (

            <div className="text-center py-16 text-secondary-light">

              <div className="text-5xl mb-4">
                👨‍🍳
              </div>

              <p className="font-semibold text-secondary">
                Menu coming soon
              </p>

              <p className="text-sm">
                Our chefs are crafting the perfect menu for you!
              </p>

            </div>

          )}

        </section>

        {/* ==================================================
            Promo Banner
        ================================================== */}
        <section>

          <div className="bg-gradient-to-r from-secondary to-secondary-light rounded-3xl overflow-hidden p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">

            <div>

              <p className="text-primary font-bold text-sm uppercase tracking-wider mb-2">
                Pet Pooja Special
              </p>

              <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
                Order Now,
                <br />
                Taste the Happiness!
              </h2>

              <p className="text-gray-400 text-base mb-6">

                Use code{' '}

                <span className="text-primary font-bold">
                  PETPOOJA50
                </span>

                {' '}for 50% off your first order.

              </p>

              <button
                onClick={() =>
                  navigate(
                    '/restaurants'
                  )
                }
                className="btn-primary shadow-primary"
              >
                Start Ordering
              </button>

            </div>

            <div className="text-8xl md:text-9xl opacity-80 select-none">
              🍽️
            </div>

          </div>

        </section>

      </div>

    </div>
  );
};

export default Home;