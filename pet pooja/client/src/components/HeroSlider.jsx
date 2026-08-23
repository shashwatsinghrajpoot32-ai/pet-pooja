import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// Fallback banners when no data in DB yet
const FALLBACK_BANNERS = [
  {
    _id: '1',
    title: 'Pet Pooja',
    subtitle: 'Har Bite Mein Khushi!',
    offerText: 'Up to 50% OFF',
    buttonText: 'Explore Food',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1400&q=85',
  },
  {
    _id: '2',
    title: 'Craving Something Special?',
    subtitle: 'Discover curated restaurants near you',
    offerText: 'Free Delivery Today',
    buttonText: 'View Restaurants',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1400&q=85',
  },
  {
    _id: '3',
    title: 'Weekend Food Festival',
    subtitle: 'Up to 60% OFF on selected items',
    offerText: 'Limited Time',
    buttonText: 'View Offers',
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1400&q=85',
  },
];

const HeroSlider = () => {
  const [banners, setBanners] = useState(FALLBACK_BANNERS);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await api.get('/banners');
        if (res.data.data?.length > 0) setBanners(res.data.data);
      } catch (e) {
        // fallback already set
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (!isPaused) {
      intervalRef.current = setInterval(() => {
        setCurrent(prev => (prev + 1) % banners.length);
      }, 5000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPaused, banners.length]);

  const prev = () => setCurrent(p => (p - 1 + banners.length) % banners.length);
  const next = () => setCurrent(p => (p + 1) % banners.length);

  const banner = banners[current];

  return (
    <div
      className="relative h-[520px] md:h-[580px] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Images */}
      {banners.map((b, i) => (
        <div
          key={b._id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}
        >
          <img
            src={b.image}
            alt={b.title}
            className="w-full h-full object-cover"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
        <div key={current} className="max-w-xl animate-fade-in-up">
          {banner.offerText && (
            <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary-200 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              {banner.offerText}
            </div>
          )}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-3 leading-tight">
            {banner.title}
          </h1>
          <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">
            {banner.subtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/restaurants')}
              className="btn-primary shadow-primary"
            >
              {banner.buttonText || 'Explore Food'}
            </button>
            <button
              onClick={() => navigate('/offers')}
              className="bg-white/10 backdrop-blur-sm border border-white/30 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition-all"
            >
              View Offers
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current ? 'bg-primary w-7 h-2.5' : 'bg-white/40 w-2.5 h-2.5 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
