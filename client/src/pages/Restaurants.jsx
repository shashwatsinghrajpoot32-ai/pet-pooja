import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X, Star, Clock, Bike } from 'lucide-react';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ rating: '', cuisine: '', sort: '' });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/restaurants');
        setRestaurants(res.data.data || []);
        setFiltered(res.data.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    let result = [...restaurants];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine?.some(c => c.toLowerCase().includes(q))
      );
    }
    if (filters.rating) {
      result = result.filter(r => r.rating >= Number(filters.rating));
    }
    if (filters.sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    if (filters.sort === 'delivery') result.sort((a, b) => a.deliveryTime - b.deliveryTime);
    if (filters.sort === 'price') result.sort((a, b) => a.priceForTwo - b.priceForTwo);
    setFiltered(result);
  }, [search, filters, restaurants]);

  const clearFilters = () => {
    setSearch('');
    setFilters({ rating: '', cuisine: '', sort: '' });
  };

  const hasFilters = search || filters.rating || filters.sort;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title mb-1">All Restaurants</h1>
        <p className="text-secondary-light">{filtered.length} restaurants available near you</p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-light" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="input-field pl-11"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-light hover:text-secondary">
              <X size={16} />
            </button>
          )}
        </div>
        <select
          value={filters.rating}
          onChange={e => setFilters({ ...filters, rating: e.target.value })}
          className="input-field sm:w-40 !py-3"
        >
          <option value="">Min. Rating</option>
          <option value="4.5">4.5+</option>
          <option value="4">4.0+</option>
          <option value="3.5">3.5+</option>
        </select>
        <select
          value={filters.sort}
          onChange={e => setFilters({ ...filters, sort: e.target.value })}
          className="input-field sm:w-44 !py-3"
        >
          <option value="">Sort By</option>
          <option value="rating">Top Rated</option>
          <option value="delivery">Fastest Delivery</option>
          <option value="price">Price: Low to High</option>
        </select>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-secondary !py-3 whitespace-nowrap">
            <X size={15} /> Clear
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <LoadingSkeleton type="restaurant" count={8} />
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 stagger-children">
          {filtered.map(r => <RestaurantCard key={r._id} restaurant={r} />)}
        </div>
      ) : (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-secondary mb-2">No restaurants found</h2>
          <p className="text-secondary-light mb-6">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
        </div>
      )}
    </div>
  );
};

export default Restaurants;
