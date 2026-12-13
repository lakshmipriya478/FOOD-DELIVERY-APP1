import {
  ArrowRight,
  Clock,
  Coffee,
  Flame,
  IceCreamCone,
  Pizza,
  Soup,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import type { Restaurant } from '../types';
import { FoodVisual } from './FoodVisual';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (restaurantId: string) => void;
}

function CuisineIcon({ cuisine }: { cuisine: string }) {
  const c = cuisine.toLowerCase();
  const cls = 'h-3.5 w-3.5 text-[#E84A27] shrink-0';
  if (c.includes('pizza')) return <Pizza className={cls} aria-hidden="true" />;
  if (c.includes('coffee') || c.includes('cafe'))
    return <Coffee className={cls} aria-hidden="true" />;
  if (c.includes('dessert') || c.includes('ice'))
    return <IceCreamCone className={cls} aria-hidden="true" />;
  if (c.includes('ramen') || c.includes('noodle'))
    return <Soup className={cls} aria-hidden="true" />;
  if (c.includes('biryani') || c.includes('kebab') || c.includes('grill'))
    return <Flame className={cls} aria-hidden="true" />;
  return <UtensilsCrossed className={cls} aria-hidden="true" />;
}

export function RestaurantCard({ restaurant, onSelect }: RestaurantCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(restaurant.id)}
      className="depth-card group flex h-full items-center gap-3.5 rounded-xl border border-stone-200 bg-white p-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84A27]"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-100">
        <FoodVisual
          imageUrl={restaurant.imageUrl}
          artworkKey="grill"
          alt={restaurant.name}
          className="h-full w-full"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-[#171614] truncate group-hover:text-[#E84A27] transition-colors">
            {restaurant.name}
          </h3>
          <span className="inline-flex items-center gap-0.5 rounded-md bg-[#15803D] px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums shrink-0">
            {restaurant.rating.toFixed(1)}
            <Star className="h-2.5 w-2.5 fill-white text-white" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B6661] truncate">
          <CuisineIcon cuisine={restaurant.cuisine} />
          <span className="truncate">{restaurant.cuisine}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {restaurant.deliveryMinutes}
          </span>
        </p>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#6B6661] truncate">
            {restaurant.neighborhood}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="tabular-nums">₹{restaurant.priceForTwo} for two</span>
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-[#E84A27] shrink-0 group-hover:translate-x-0.5 transition-transform">
            Menu
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );
}
