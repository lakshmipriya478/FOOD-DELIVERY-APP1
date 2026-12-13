import { MapPin, Search, ArrowRight } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { MenuItem, Restaurant } from '../types';
import { DishCard } from '../components/DishCard';
import { RestaurantCard } from '../components/RestaurantCard';
import type { AppView } from '../components/Navbar';

interface HomePageProps {
  restaurants: Restaurant[];
  popularItems: MenuItem[];
  neighborhood: string;
  onChangeNeighborhood: (value: string) => void;
  onOpenLocation: (value: string) => void;
  onSearchFood: (query: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  onNavigate: (view: AppView) => void;
  getCartQuantity: (itemId: string) => number;
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
}

const NEIGHBORHOODS = [
  'Downtown Central',
  'Midtown Square',
  'Parkview Avenue',
  'West End',
  'Riverside District',
];

const NATIONAL_CUISINES = [
  { name: 'Indian', flag: '🇮🇳', dish: 'Biryani, dosa, thali', query: 'Biryani', color: 'from-orange-50 to-amber-100', image: 'src/assets/images/food_hyderabadi_biryani_1796560413913.jpg' },
  { name: 'Italian', flag: '🇮🇹', dish: 'Pizza, pasta, tiramisu', query: 'Pizza', color: 'from-red-50 to-emerald-100', image: 'src/assets/images/food_margherita_pizza_1796560413841.jpg' },
  { name: 'Japanese', flag: '🇯🇵', dish: 'Ramen, gyoza, miso', query: 'Ramen', color: 'from-pink-50 to-sky-100', image: 'src/assets/images/food_ramen_bowl_1796560415885.jpg' },
  { name: 'Mexican', flag: '🇲🇽', dish: 'Tacos, burrito, churros', query: 'Taco', color: 'from-green-50 to-yellow-100', image: 'src/assets/images/food_tacos_mexican_1796561496195.jpg' },
  { name: 'Mediterranean', flag: 'MED', dish: 'Mezze, shawarma, falafel', query: 'Mezze', color: 'from-blue-50 to-orange-100', image: 'src/assets/images/food_mezze_salad_1796561498224.jpg' },
];

const CRAVING_SHORTCUTS = [
  {
    label: 'Biryani',
    query: 'Biryani',
    image: 'src/assets/images/food_hyderabadi_biryani_1796560413913.jpg',
  },
  {
    label: 'South Indian',
    query: 'South Indian',
    image: 'src/assets/images/food_masala_dosa_1796560416134.jpg',
  },
  {
    label: 'Pizza',
    query: 'Pizza',
    image: 'src/assets/images/food_margherita_pizza_1796560413841.jpg',
  },
  {
    label: 'Burgers',
    query: 'Burger',
    image: 'src/assets/images/food_smash_burger_1796560415993.jpg',
  },
  {
    label: 'Ramen',
    query: 'Ramen',
    image: 'src/assets/images/food_ramen_bowl_1796560415885.jpg',
  },
  {
    label: 'Kebabs',
    query: 'Kebab',
    image: 'src/assets/images/food_tandoori_kebab_1796561497494.jpg',
  },
  {
    label: 'Desserts',
    query: 'Chocolate',
    image: 'src/assets/images/food_chocolate_sundae_1796561495593.jpg',
  },
  {
    label: 'Cold Coffee',
    query: 'Coffee',
    image: 'src/assets/images/food_cold_brew_shake_1796562326590.jpg',
  },
];

export function HomePage({
  restaurants,
  popularItems,
  neighborhood,
  onChangeNeighborhood,
  onOpenLocation,
  onSearchFood,
  onSelectRestaurant,
  onNavigate,
  getCartQuantity,
  onAddToCart,
  onUpdateCartQty,
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [restFilter, setRestFilter] = useState<'all' | 'fast' | 'top' | 'budget'>(
    'all'
  );
  const [vegOnlyDishes, setVegOnlyDishes] = useState(false);

  const showAllLocations = neighborhood === 'All Locations';
  const restNameMap = new Map(restaurants.map((r) => [r.id, r.name]));

  const locationRestaurants = useMemo(() => {
    if (showAllLocations) return restaurants;
    return restaurants.filter((r) => r.neighborhood === neighborhood);
  }, [restaurants, neighborhood, showAllLocations]);

  const filteredRestaurants = useMemo(() => {
    return locationRestaurants.filter((r) => {
      if (restFilter === 'fast') return parseInt(r.deliveryMinutes, 10) <= 25;
      if (restFilter === 'top') return r.rating >= 4.8;
      if (restFilter === 'budget') return r.priceForTwo <= 500;
      return true;
    });
  }, [locationRestaurants, restFilter]);

  const displayedDishes = useMemo(() => {
    const allowedRestIds = new Set(locationRestaurants.map((r) => r.id));
    const locationMatched = popularItems.filter((item) =>
      allowedRestIds.has(item.restaurantId)
    );
    const pool = locationMatched.length > 0 ? locationMatched : popularItems;
    const base = vegOnlyDishes ? pool.filter((item) => item.isVeg) : pool;
    return base.slice(0, 9);
  }, [locationRestaurants, popularItems, vegOnlyDishes]);

  const handleSelectLocation = (area: string, scrollToResults = false) => {
    onChangeNeighborhood(area);
    setRestFilter('all');
    if (scrollToResults) {
      const el = document.getElementById('location-restaurants');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchFood(heroSearch.trim());
  };

  return (
    <div>
      {/* Section 1: Split-Screen Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 lg:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-center lg:col-span-6">
            <button
              type="button"
              onClick={() => onOpenLocation(neighborhood)}
              className="inline-flex w-fit items-center gap-1.5 text-left text-sm font-medium text-[#E84A27] hover:underline cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Express Delivery · {neighborhood}
            </button>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#171614] sm:text-5xl text-balance leading-[1.1]">
              Order great food from top restaurants, delivered hot in minutes.
            </h1>
            <p className="mt-4 max-w-xl text-base text-[#6B6661] leading-relaxed">
              Pick one of our 5 delivery zones below to explore restaurants and
              dishes available right in your neighborhood.
            </p>

            {/* Quick Location + Search Control */}
            <form
              onSubmit={handleSubmit}
              className="mt-7 flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-2 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2 border-b border-stone-200 px-3 py-2 sm:border-b-0 sm:border-r sm:py-1.5">
                <MapPin
                  className="h-4 w-4 text-[#E84A27] shrink-0"
                  aria-hidden="true"
                />
                <label htmlFor="hero-neighborhood" className="sr-only">
                  Delivery Area
                </label>
                <select
                  id="hero-neighborhood"
                  value={neighborhood}
                  onChange={(e) => handleSelectLocation(e.target.value, true)}
                  className="bg-transparent text-sm font-medium text-[#171614] focus:outline-none cursor-pointer max-w-[170px]"
                >
                  {NEIGHBORHOODS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                  <option value="All Locations">All Locations</option>
                </select>
              </div>

              <div className="flex flex-1 items-center gap-2 px-3 py-1.5">
                <Search
                  className="h-4 w-4 text-[#6B6661] shrink-0"
                  aria-hidden="true"
                />
                <label htmlFor="hero-food-search" className="sr-only">
                  Search restaurants or dishes
                </label>
                <input
                  id="hero-food-search"
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search biryani, dosa, pizza, sundae..."
                  className="w-full bg-transparent text-sm text-[#171614] placeholder:text-[#6B6661] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search Food
              </button>
            </form>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-stone-200 bg-[#F3F1ED]">
              {!heroImgFailed ? (
                <img
                  src="src/assets/images/hero_culinary_spread_1796560413950.jpg"
                  alt="Artisan pizza, saffron biryani, and dumplings arranged on a stone dining table"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[300px] items-center justify-center bg-gradient-to-br from-[#F7EFE6] to-[#EADFD1] p-8 text-center">
                  <div>
                    <p className="font-display text-2xl font-bold text-[#171614]">
                      Fresh Culinary Delivery
                    </p>
                    <p className="mt-2 text-sm text-[#6B6661]">
                      Freshly cooked dishes dispatched straight to your door.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Swiggy-style "What's on your mind?" Visual Craving Strip */}
        <div className="mt-10 border-t border-stone-200 pt-7">
          <h2 className="font-display text-lg font-bold tracking-tight text-[#171614]">
            What&apos;s on your mind?
          </h2>
          <div className="mt-4 grid grid-cols-4 gap-4 sm:grid-cols-8">
            {CRAVING_SHORTCUTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onSearchFood(item.query)}
                className="group flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84A27]"
              >
                <div className="h-16 w-16 overflow-hidden rounded-full border border-stone-200 bg-[#F3F1ED] transition-transform duration-200 group-hover:scale-105 group-hover:border-[#E84A27]">
                  <img
                    src={item.image}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-[#171614] group-hover:text-[#E84A27] transition-colors whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-stone-200 pt-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E84A27]">Taste the world</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#171614]">National flavours, delivered</h2>
            </div>
            <span className="rounded-full border border-[#E84A27]/20 bg-[#FFF2EC] px-3 py-1 text-xs font-bold text-[#B93418]">World flavours</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {NATIONAL_CUISINES.map((cuisine) => (
              <button
                key={cuisine.name}
                type="button"
                onClick={() => onSearchFood(cuisine.query)}
                className={`flag-chip group relative min-h-36 overflow-hidden rounded-xl bg-gradient-to-br ${cuisine.color} p-4 text-left cursor-pointer`}
              >
                <img src={cuisine.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-500 group-hover:scale-110" />
                <div className="relative flex h-full flex-col justify-between">
                  <span className="text-3xl drop-shadow-sm" aria-hidden="true">{cuisine.flag}</span>
                  <div>
                    <p className="font-display text-lg font-bold text-[#171614]">{cuisine.name}</p>
                    <p className="mt-1 text-xs font-medium text-[#57504B]">{cuisine.dish}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: 5 Clickable Locations + Filtered Restaurants */}
      <section
        id="location-restaurants"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-6 border-t border-stone-200 scroll-mt-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#171614]">
              {showAllLocations
                ? 'All Restaurants'
                : `Restaurants in ${neighborhood}`}
            </h2>
            <p className="mt-1 text-sm text-[#6B6661]">
              Select a location to view restaurants delivering from that area
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenLocation(neighborhood)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#E84A27] hover:text-[#CF3D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showAllLocations
              ? `Open all ${restaurants.length} restaurants`
              : `Open ${neighborhood} page`}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Single Unified Toolbar: 5 Locations + Quick Filter Select */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {NEIGHBORHOODS.map((area) => {
              const active = !showAllLocations && neighborhood === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => handleSelectLocation(area, false)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E84A27] bg-[#E84A27] text-white'
                      : 'border-stone-200 bg-white text-[#171614] hover:border-[#E84A27] hover:text-[#E84A27]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {area}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() =>
                handleSelectLocation(
                  showAllLocations ? 'Downtown Central' : 'All Locations',
                  false
                )
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showAllLocations
                  ? 'border-[#171614] bg-[#171614] text-white'
                  : 'border-stone-200 bg-[#F3F1ED] text-[#171614] hover:bg-stone-200'
              }`}
            >
              All ({restaurants.length})
            </button>
          </div>

          <div className="shrink-0">
            <label htmlFor="home-rest-filter" className="sr-only">
              Filter restaurants
            </label>
            <select
              id="home-rest-filter"
              value={restFilter}
              onChange={(e) =>
                setRestFilter(
                  e.target.value as 'all' | 'fast' | 'top' | 'budget'
                )
              }
              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
            >
              <option value="all">Filter: All Kitchens</option>
              <option value="fast">Fast Delivery (≤ 25 min)</option>
              <option value="top">Top Rated (4.8+)</option>
              <option value="budget">Budget Under ₹500</option>
            </select>
          </div>
        </div>

        {filteredRestaurants.length === 0 ? (
          <div className="mt-5 rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#171614]">
              No restaurants match that quick filter in {neighborhood}.
            </p>
            <button
              type="button"
              onClick={() => setRestFilter('all')}
              className="mt-3 rounded-lg bg-[#E84A27] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#CF3D1D] cursor-pointer"
            >
              Show all in {neighborhood}
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRestaurants.map((rest) => (
              <RestaurantCard
                key={rest.id}
                restaurant={rest}
                onSelect={onSelectRestaurant}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Location Dishes */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 border-t border-stone-200">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#171614]">
              {showAllLocations
                ? 'Popular Dishes'
                : `Popular Dishes in ${neighborhood}`}
            </h2>
            <p className="mt-1 text-sm text-[#6B6661]">
              Fresh dishes ready from nearby kitchens
            </p>
          </div>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#171614] cursor-pointer">
              <input
                type="checkbox"
                checked={vegOnlyDishes}
                onChange={(e) => setVegOnlyDishes(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#15803D] cursor-pointer"
              />
              Veg Only
            </label>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#E84A27] hover:text-[#CF3D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Full Menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {displayedDishes.map((item) => (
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
    </div>
  );
}

