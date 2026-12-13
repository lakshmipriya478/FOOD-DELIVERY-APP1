import { ArrowLeft, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MenuItem, Restaurant } from '../types';
import { DishCard } from '../components/DishCard';
import { FoodVisual } from '../components/FoodVisual';

interface RestaurantDetailPageProps {
  restaurant: Restaurant;
  items: MenuItem[];
  onBack: () => void;
  getCartQuantity: (itemId: string) => number;
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
}

export function RestaurantDetailPage({
  restaurant,
  items,
  onBack,
  getCartQuantity,
  onAddToCart,
  onUpdateCartQty,
}: RestaurantDetailPageProps) {
  const [dishQuery, setDishQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ['All', ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = dishQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, dishQuery, vegOnly, selectedCategory]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6B6661] hover:text-[#171614] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Restaurants
      </button>

      {/* Restaurant Overview Card */}
      <div className="mt-5 grid grid-cols-1 overflow-hidden rounded-xl border border-stone-200 bg-white md:grid-cols-12 md:items-stretch">
        <div className="md:col-span-5 aspect-[4/3] md:aspect-auto">
          <FoodVisual
            imageUrl={restaurant.imageUrl}
            artworkKey="grill"
            alt={restaurant.name}
            className="h-full w-full"
          />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7">
          <p className="text-xs font-medium text-[#E84A27]">
            {restaurant.cuisine}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {restaurant.neighborhood}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171614]">
            {restaurant.name}
          </h1>
          <p className="mt-2 text-sm text-[#6B6661] leading-relaxed">
            {restaurant.featuredNote}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-stone-200 pt-5">
            <div>
              <p className="inline-flex items-center gap-1 rounded-md bg-[#15803D] px-2 py-0.5 text-sm font-bold text-white tabular-nums">
                {restaurant.rating.toFixed(1)}
                <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
              </p>
              <p className="mt-1 text-xs text-[#6B6661] tabular-nums">
                {restaurant.reviewCount}+ ratings
              </p>
            </div>
            <div>
              <p className="text-base font-bold text-[#171614] tabular-nums">
                {restaurant.deliveryMinutes}
              </p>
              <p className="text-xs text-[#6B6661]">Delivery time</p>
            </div>
            <div>
              <p className="text-base font-bold text-[#171614] tabular-nums">
                ₹{restaurant.priceForTwo}
              </p>
              <p className="text-xs text-[#6B6661]">Cost for two</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[['🔥', 'Crowd favourite', 'Loved by local regulars'], ['😍', 'Top experience', 'Great taste, warm packing'], ['⭐', 'Trusted kitchen', 'Consistent 4.8+ quality']].map(([emoji, title, note]) => (
          <div key={title} className="depth-card rounded-xl border border-stone-200 bg-white p-4">
            <span className="text-2xl" aria-hidden="true">{emoji}</span>
            <p className="mt-2 text-sm font-bold text-[#171614]">{title}</p>
            <p className="mt-1 text-xs text-[#6B6661]">{note}</p>
          </div>
        ))}
      </div>

      {/* Menu Controls */}
      <div className="mt-8 flex flex-col gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#171614] text-white'
                  : 'bg-[#F3F1ED] text-[#171614] hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-[#171614] cursor-pointer">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="h-4 w-4 accent-[#15803D] cursor-pointer"
            />
            Veg Only
          </label>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6661]"
              aria-hidden="true"
            />
            <label htmlFor="restaurant-menu-search" className="sr-only">
              Search dishes in this restaurant
            </label>
            <input
              id="restaurant-menu-search"
              type="text"
              value={dishQuery}
              onChange={(e) => setDishQuery(e.target.value)}
              placeholder="Search in menu..."
              className="w-56 rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-[#171614] placeholder:text-[#6B6661] focus:border-[#E84A27] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Dish Grid */}
      {filteredItems.length === 0 ? (
        <div className="mt-10 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#171614]">
            No matching dishes found
          </p>
          <button
            type="button"
            onClick={() => {
              setDishQuery('');
              setVegOnly(false);
              setSelectedCategory('All');
            }}
            className="mt-4 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              restaurantName={restaurant.name}
              quantity={getCartQuantity(item.id)}
              onAdd={onAddToCart}
              onUpdateQty={onUpdateCartQty}
            />
          ))}
        </div>
      )}
    </div>
  );
}
