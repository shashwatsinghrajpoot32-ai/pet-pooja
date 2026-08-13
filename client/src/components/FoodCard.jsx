import React from 'react';
import { Plus, Star, Leaf } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const FoodCard = ({ food }) => {
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  const hasDiscount = food.discountPrice && food.discountPrice < food.price;
  const discountPercent = hasDiscount
    ? Math.round(((food.price - food.discountPrice) / food.price) * 100)
    : null;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to add items to cart', 'warning');
      navigate('/login');
      return;
    }
    const result = await addToCart(food._id, food.restaurantId);
    if (result?.success) {
      addToast(`${food.name} added to cart ✓`, 'success');
    } else {
      addToast(result?.error || 'Failed to add to cart', 'error');
    }
  };

  return (
    <div className="card p-4 flex gap-4 group hover:border hover:border-primary/20">
      {/* Details */}
      <div className="flex-1 min-w-0">
        {/* Veg/Non-Veg */}
        <div className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center mb-2 flex-shrink-0 ${
          food.isVeg ? 'border-green-600' : 'border-red-600'
        }`}>
          <div className={`w-2 h-2 rounded-full ${food.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
        </div>

        <h4 className="font-semibold text-secondary text-sm mb-1 truncate">{food.name}</h4>

        <p className="text-secondary-light text-xs leading-relaxed line-clamp-2 mb-3">
          {food.description}
        </p>

        {/* Rating */}
        {food.rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-secondary-light">{food.rating.toFixed(1)}</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="font-bold text-secondary text-base">
            ₹{hasDiscount ? food.discountPrice : food.price}
          </span>
          {hasDiscount && (
            <>
              <span className="text-secondary-light line-through text-sm">₹{food.price}</span>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                {discountPercent}% OFF
              </span>
            </>
          )}
        </div>
      </div>

      {/* Image + Add Button */}
      <div className="flex-shrink-0 w-24 flex flex-col items-center gap-2">
        <div className="relative w-24 h-24 rounded-xl overflow-hidden">
          <img
            src={food.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&q=80'}
            alt={food.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {food.isVeg && (
            <div className="absolute top-1 right-1 bg-green-500 rounded-full p-0.5">
              <Leaf size={8} className="text-white" />
            </div>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          className="w-full flex items-center justify-center gap-1 bg-white border-2 border-primary text-primary text-xs font-bold py-1.5 rounded-xl hover:bg-primary hover:text-white active:scale-95 transition-all"
        >
          <Plus size={13} /> ADD
        </button>
      </div>
    </div>
  );
};

export default FoodCard;
