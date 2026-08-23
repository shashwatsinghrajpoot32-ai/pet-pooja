import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!query) return;
    const fetch = async () => {
      setLoading(true);
      try {
        const [restRes, foodRes] = await Promise.all([
          api.get('/restaurants'),
          api.get('/foods'),
        ]);
        const q = query.toLowerCase();
        const rests = (restRes.data.data || []).filter(r =>
          r.name.toLowerCase().includes(q) || r.cuisine?.some(c => c.toLowerCase().includes(q))
        );
        const foodItems = (foodRes.data.data || []).filter(f =>
          f.name.toLowerCase().includes(q) || f.description?.toLowerCase().includes(q)
        );
        setRestaurants(rests);
        setFoods(foodItems);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [query]);

  const total = restaurants.length + foods.length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <div className="mb-8">
        <h1 className="section-title">Search results for</h1>
        <p className="text-primary font-bold text-2xl mt-1">"{query}"</p>
        <p className="text-secondary-light text-sm mt-2">{loading ? 'Searching...' : `${total} results found`}</p>
      </div>

      {/* Tabs */}
      {!loading && total > 0 && (
        <div className="flex gap-2 mb-6">
          {[['all', 'All'], ['restaurants', 'Restaurants'], ['foods', 'Food Items']].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                activeTab === key ? 'bg-primary text-white' : 'bg-white text-secondary-light hover:bg-gray-100'
              }`}
            >
              {label} {key === 'restaurants' ? `(${restaurants.length})` : key === 'foods' ? `(${foods.length})` : `(${total})`}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <LoadingSkeleton type="restaurant" count={4} />
        </div>
      ) : total === 0 ? (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-secondary mb-2">No results for "{query}"</h2>
          <p className="text-secondary-light">Try different keywords or browse our restaurants</p>
        </div>
      ) : (
        <div className="space-y-10">
          {(activeTab === 'all' || activeTab === 'restaurants') && restaurants.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-secondary mb-4">Restaurants ({restaurants.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {restaurants.map(r => <RestaurantCard key={r._id} restaurant={r} />)}
              </div>
            </section>
          )}
          {(activeTab === 'all' || activeTab === 'foods') && foods.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-secondary mb-4">Food Items ({foods.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {foods.map(f => <FoodCard key={f._id} food={f} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
