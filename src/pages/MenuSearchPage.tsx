import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MenuItem, Restaurant } from '../types';
import { DishCard } from '../components/DishCard';

interface MenuSearchPageProps {
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  getCartQuantity: (itemId: string) => number;
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
  onSelectRestaurant: (restaurantId: string) => void;
}

const CATEGORY_ORDER = [
  'Mains',
  'Sides & Snacks',
  'Desserts & Drinks',
  'Biryani & Bowls',
  'Burgers & Pizza',
  'World Cuisine',
  'Ice Cream & Cookies',
  'World Desserts',
] as const;

export function MenuSearchPage({
  restaurants,
  menuItems,
  searchQuery,
  onChangeSearch,
  getCartQuantity,
  onAddToCart,
  onUpdateCartQty,
  onSelectRestaurant,
}: MenuSearchPageProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRestaurant, setSelectedRestaurant] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);

  const restMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r])),
    [restaurants]
  );

  const categories = useMemo(() => {
    const available = new Set(menuItems.map((item) => item.category));
    return [
      'All',
      ...CATEGORY_ORDER.filter((category) => available.has(category)),
    ];
  }, [menuItems]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedRestaurant !== 'All' &&
        item.restaurantId !== selectedRestaurant
      ) {
        return false;
      }
      if (vegOnly && !item.isVeg) return false;
      if (!q) return true;
      const rest = restMap.get(item.restaurantId);
      const haystack = `${item.name} ${item.description} ${item.category} ${rest?.name ?? ''} ${rest?.cuisine ?? ''}`.toLowerCase();
      if (q === 'kebab' || q === 'kebabs') {
        return /kebab|tikka|tandoor|shawarma|grill/.test(haystack);
      }
      return haystack.includes(q);
    });
  }, [
    menuItems,
    searchQuery,
    selectedCategory,
    selectedRestaurant,
    vegOnly,
    restMap,
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="border-b border-stone-200 pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#171614]">
          Search Food Menu
        </h1>
        <p className="mt-1 text-sm text-[#6B6661]">
          Explore {menuItems.length} unique dishes across all kitchens.
        </p>

        {/* Search Input & Filters */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6661]"
              aria-hidden="true"
            />
            <label htmlFor="global-menu-search" className="sr-only">
              Search food items
            </label>
            <input
              id="global-menu-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Search for biryani, pizza, smash burger, ramen, dosa..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-10 text-sm text-[#171614] placeholder:text-[#6B6661] focus:border-[#E84A27] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6661] hover:text-[#171614] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="menu-rest-filter" className="sr-only">
                Filter by restaurant
              </label>
              <select
                id="menu-rest-filter"
                value={selectedRestaurant}
                onChange={(e) => setSelectedRestaurant(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm font-medium text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
              >
                <option value="All">All Kitchens</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#171614] cursor-pointer">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="h-4 w-4 accent-[#15803D] cursor-pointer"
              />
              Veg Only
            </label>
          </div>
        </div>

        {/* Single-Row Category Tabs */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#171614] text-white'
                  : 'bg-[#F3F1ED] text-[#171614] hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm text-[#6B6661] tabular-nums">
        Showing {filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#171614]">
            No dishes found for &ldquo;{searchQuery || selectedCategory}&rdquo;
          </p>
          <p className="mt-1 text-sm text-[#6B6661]">
            Try searching another dish name or clearing active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeSearch('');
              setSelectedCategory('All');
              setSelectedRestaurant('All');
              setVegOnly(false);
            }}
            className="mt-4 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
          >
            Reset Search &amp; Filters
          </button>
        </div>
      ) : selectedCategory === 'All' && !searchQuery.trim() ? (
        <div className="mt-6 space-y-10">
          {categories
            .filter((cat) => cat !== 'All')
            .map((cat) => {
              const catItems = filtered.filter((item) => item.category === cat);
              if (catItems.length === 0) return null;
              return (
                <section key={cat}>
                  <div className="flex items-baseline justify-between border-b border-stone-200 pb-2.5">
                    <h2 className="font-display text-xl font-bold text-[#171614]">
                      {cat}
                    </h2>
                    <span className="text-xs font-medium text-[#6B6661] tabular-nums">
                      {catItems.length} {catItems.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {catItems.map((item) => (
                      <DishCard
                        key={item.id}
                        item={item}
                        restaurantName={
                          restMap.get(item.restaurantId)?.name ?? 'Kitchen'
                        }
                        quantity={getCartQuantity(item.id)}
                        onAdd={onAddToCart}
                        onUpdateQty={onUpdateCartQty}
                        onOpenRestaurant={onSelectRestaurant}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              restaurantName={restMap.get(item.restaurantId)?.name ?? 'Kitchen'}
              quantity={getCartQuantity(item.id)}
              onAdd={onAddToCart}
              onUpdateQty={onUpdateCartQty}
              onOpenRestaurant={onSelectRestaurant}
            />
          ))}
        </div>
      )}
    </div>
  );
}
