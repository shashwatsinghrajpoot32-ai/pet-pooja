import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 4 }) => {
  const RestaurantCardSkeleton = () => (
    <div className="card p-0 overflow-hidden">
      <div className="skeleton h-48 w-full rounded-none rounded-t-2xl" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-1/2 rounded-lg" />
        <div className="flex gap-3">
          <div className="skeleton h-4 w-16 rounded-lg" />
          <div className="skeleton h-4 w-16 rounded-lg" />
          <div className="skeleton h-4 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  );

  const FoodCardSkeleton = () => (
    <div className="card p-4 flex gap-4">
      <div className="flex-1 space-y-2">
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-full rounded-lg" />
        <div className="skeleton h-4 w-2/3 rounded-lg" />
        <div className="skeleton h-6 w-24 rounded-lg mt-2" />
      </div>
      <div className="skeleton w-24 h-24 rounded-xl flex-shrink-0" />
    </div>
  );

  const CategorySkeleton = () => (
    <div className="flex flex-col items-center gap-2">
      <div className="skeleton w-16 h-16 rounded-2xl" />
      <div className="skeleton h-3 w-14 rounded-lg" />
    </div>
  );

  const OfferCardSkeleton = () => (
    <div className="card overflow-hidden">
      <div className="skeleton h-36 w-full rounded-none rounded-t-2xl" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-1/2 rounded-lg" />
        <div className="skeleton h-4 w-16 rounded-lg" />
      </div>
    </div>
  );

  const SkeletonComponent = {
    restaurant: RestaurantCardSkeleton,
    food: FoodCardSkeleton,
    category: CategorySkeleton,
    offer: OfferCardSkeleton,
  }[type] || RestaurantCardSkeleton;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonComponent key={i} />
      ))}
    </>
  );
};

export default LoadingSkeleton;
