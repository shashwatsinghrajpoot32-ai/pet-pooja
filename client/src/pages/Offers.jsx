import React, { useEffect, useState } from 'react';
import { Clock, Flame, Gift, Tag, Calendar } from 'lucide-react';
import api from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/offers')
      .then(res => setOffers(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary font-semibold px-4 py-2 rounded-full text-sm mb-4">
          <Flame size={16} /> Exclusive Deals
        </div>
        <h1 className="text-4xl font-black text-secondary mb-3">Today's Best Offers</h1>
        <p className="text-secondary-light text-lg">Grab these limited-time deals before they're gone!</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <LoadingSkeleton type="offer" count={6} />
        </div>
      ) : offers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {offers.map(offer => (
            <div key={offer._id} className="card overflow-hidden group">
              <div className="relative h-44 overflow-hidden">
                <img
                  src={offer.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80'}
                  alt={offer.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute top-4 left-4 bg-primary text-white font-black text-lg px-3 py-1.5 rounded-xl shadow-primary">
                  {offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                </div>
                <p className="absolute bottom-4 left-4 right-4 text-white font-bold text-lg leading-tight">{offer.title}</p>
              </div>
              <div className="p-5">
                <p className="text-secondary-light text-sm mb-4">{offer.description}</p>
                <div className="flex items-center gap-3 flex-wrap text-xs text-secondary-light">
                  {offer.expiryDate && (
                    <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1.5 rounded-lg font-medium">
                      <Calendar size={12} className="text-primary" />
                      Expires {new Date(offer.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                  {offer.originalPrice && (
                    <span className="line-through text-secondary-light">₹{offer.originalPrice}</span>
                  )}
                  {offer.discountedPrice && (
                    <span className="font-bold text-secondary text-base">₹{offer.discountedPrice}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <div className="text-7xl mb-6">🎁</div>
          <h2 className="text-2xl font-black text-secondary mb-3">No offers right now</h2>
          <p className="text-secondary-light">Check back soon for exciting deals from Pet Pooja!</p>
        </div>
      )}
    </div>
  );
};

export default Offers;
