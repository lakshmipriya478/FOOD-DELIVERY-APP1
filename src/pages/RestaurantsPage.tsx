import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MenuItem, Restaurant } from '../types';
import { DishCard } from '../components/DishCard';
import { RestaurantCard } from '../components/RestaurantCard';

interface RestaurantsPageProps {
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  selectedLocation: string;
  onSelectLocation: (location: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  getCartQuantity: (itemId: string) => number;
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
}

const LOCATIONS = [
  'All Locations',
  'Downtown Central',
  'Midtown Square',
  'Parkview Avenue',
  'West End',
  'Riverside District',
];

const CUISINE_GROUPS = [
  'All Cuisines',
  'South Indian',
  'Biryani & North Indian',
  'Pizza & Burgers',
  'Ramen & Global',
  'Desserts & Cafe',
];

function matchesCuisineGroup(cuisine: string, group: string): boolean {
  if (group === 'All Cuisines') return true;
  const c = cuisine.toLowerCase();
  if (group === 'South Indian') return c.includes('south indian') || c.includes('coastal');
  if (group === 'Biryani & North Indian') return c.includes('biryani') || c.includes('north indian');
  if (group === 'Pizza & Burgers') return c.includes('pizza') || c.includes('burger') || c.includes('continental');
  if (group === 'Ramen & Global') return c.includes('ramen') || c.includes('mediterranean') || c.includes('mexican');
  if (group === 'Desserts & Cafe') return c.includes('dessert') || c.includes('cafe') || c.includes('coffee');
  return true;
}

export function RestaurantsPage({
  restaurants,
  menuItems,
  selectedLocation,
  onSelectLocation,
  onSelectRestaurant,
  getCartQuantity,
  onAddToCart,
  onUpdateCartQty,
}: RestaurantsPageProps) {
  const [query, setQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All Cuisines');
  const [sortBy, setSortBy] = useState<'rating' | 'time' | 'price'>('rating');

  const restNameMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r.name])),
    [restaurants]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants
      .filter((r) => {
        if (
          selectedLocation !== 'All Locations' &&
          r.neighborhood !== selectedLocation
        ) {
          return false;
        }
        if (!matchesCuisineGroup(r.cuisine, selectedCuisine)) {
          return false;
        }
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.neighborhood.toLowerCase().includes(q) ||
          r.featuredNote.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price') return a.priceForTwo - b.priceForTwo;
        return parseInt(a.deliveryMinutes, 10) - parseInt(b.deliveryMinutes, 10);
      });
  }, [restaurants, query, selectedLocation, selectedCuisine, sortBy]);

  const matchingDishes = useMemo(() => {
    if (
      selectedLocation === 'All Locations' &&
      selectedCuisine === 'All Cuisines' &&
      !query.trim()
    ) {
      return [];
    }
    const allowedRestIds = new Set(filtered.map((r) => r.id));
    const q = query.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (allowedRestIds.has(item.restaurantId)) return true;
      if (
        q &&
        (item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q))
      ) {
        return true;
      }
      return false;
    });
  }, [menuItems, filtered, selectedLocation, selectedCuisine, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#171614]">
            {selectedLocation === 'All Locations'
              ? 'All Restaurants'
              : `Restaurants in ${selectedLocation}`}
          </h1>
          <p className="mt-1 text-sm text-[#6B6661]">
            Showing {filtered.length} partner kitchens across our 5 delivery zones.
          </p>
        </div>

        {/* Single Clean Search / Cuisine / Sort Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6661]"
              aria-hidden="true"
            />
            <label htmlFor="rest-search" className="sr-only">
              Search restaurants
            </label>
            <input
              id="rest-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurant or food..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-[#171614] placeholder:text-[#6B6661] focus:border-[#E84A27] focus:outline-none sm:w-56"
            />
          </div>

          <div>
            <label htmlFor="rest-cuisine-select" className="sr-only">
              Filter by cuisine
            </label>
            <select
              id="rest-cuisine-select"
              value={selectedCuisine}
              onChange={(e) => setSelectedCuisine(e.target.value)}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
            >
              {CUISINE_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rest-sort" className="sr-only">
              Sort restaurants
            </label>
            <select
              id="rest-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'rating' | 'time' | 'price')
              }
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
            >
              <option value="rating">Sort: Highest Rated</option>
              <option value="time">Sort: Fastest Delivery</option>
              <option value="price">Sort: Cost Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Single Clean Row of 5 Locations */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {LOCATIONS.map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => onSelectLocation(loc)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedLocation === loc
                ? 'border-[#E84A27] bg-[#E84A27] text-white'
                : 'border-stone-200 bg-white text-[#171614] hover:border-[#E84A27]'
            }`}
          >
            {loc}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#171614]">
            No restaurants match your filter
          </p>
          <p className="mt-1 text-sm text-[#6B6661]">
            Try clearing your search or selecting another location or cuisine.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onSelectLocation('All Locations');
              setSelectedCuisine('All Cuisines');
            }}
            className="mt-4 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onSelect={onSelectRestaurant}
            />
          ))}
        </div>
      )}

      {matchingDishes.length > 0 && (
        <section className="mt-12 border-t border-stone-200 pt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#171614]">
              {selectedCuisine !== 'All Cuisines'
                ? `${selectedCuisine} Menu Items`
                : query.trim()
                  ? `Dishes matching "${query.trim()}"`
                  : `Dishes in ${selectedLocation}`}
            </h2>
            <span className="text-xs font-medium text-[#6B6661] tabular-nums">
              {matchingDishes.length}{' '}
              {matchingDishes.length === 1 ? 'dish' : 'dishes'}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matchingDishes.map((item) => (
              <DishCard
                key={item.id}
                item={item}
                restaurantName={restNameMap.get(item.restaurantId) ?? 'Kitchen'}
                quantity={getCartQuantity(item.id)}
                onAdd={onAddToCart}
                onUpdateQty={onUpdateCartQty}
                onOpenRestaurant={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
