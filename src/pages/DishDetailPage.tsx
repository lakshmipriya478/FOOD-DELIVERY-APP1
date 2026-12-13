import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import type { MenuItem, Restaurant } from '../types';
import { DietaryIndicator, FoodVisual } from '../components/FoodVisual';

interface DishDetailPageProps {
  item: MenuItem;
  restaurant: Restaurant | null;
  quantity: number;
  onBack: () => void;
  onOpenRestaurant: (restaurantId: string) => void;
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
}

export function DishDetailPage({
  item,
  restaurant,
  quantity,
  onBack,
  onOpenRestaurant,
  onAddToCart,
  onUpdateCartQty,
}: DishDetailPageProps) {
  const restaurantName = restaurant?.name ?? 'Neighborhood Kitchen';
  const ratingSeed = item.id
    .split('')
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const rating = (4.5 + (ratingSeed % 5) / 10).toFixed(1);

  return (
    <div className="dish-detail-page mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-center gap-2 text-xs font-medium text-[#6B6661]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 hover:text-[#E84A27] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to menu
        </button>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{item.category}</span>
      </div>

      <div className="dish-detail-stage mt-6 grid overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-[0_24px_70px_-42px_rgba(23,22,20,.5)] lg:grid-cols-[1.08fr_.92fr]">
        <div className="dish-detail-visual relative min-h-[360px] overflow-hidden lg:min-h-[560px]">
          <FoodVisual
            imageUrl={item.imageUrl}
            artworkKey={item.artworkKey}
            alt={item.name}
            visualSeed={item.id}
            className="h-full w-full"
          />
          <div className="dish-detail-orb dish-detail-orb-one" />
          <div className="dish-detail-orb dish-detail-orb-two" />
          <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#171614] shadow-sm backdrop-blur-sm">
            World famous
          </span>
        </div>

        <div className="relative flex flex-col justify-center p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <DietaryIndicator isVeg={item.isVeg} />
            <span className="rounded-full bg-[#F3F1ED] px-3 py-1.5 text-[#6B6661]">
              {item.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#D97706]">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {rating} customer rating
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-[#171614] sm:text-5xl">
            {item.name}
          </h1>
          <button
            type="button"
            onClick={() => onOpenRestaurant(item.restaurantId)}
            className="mt-3 text-left text-sm font-semibold text-[#E84A27] hover:text-[#CF3D1D] cursor-pointer"
          >
            From {restaurantName}
          </button>

          <p className="mt-5 text-base leading-relaxed text-[#6B6661]">
            {item.description}
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#FAF9F7] p-4">
              <Clock className="h-5 w-5 text-[#E84A27]" aria-hidden="true" />
              <p className="mt-2 text-xs font-medium text-[#6B6661]">
                Preparation
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#171614]">
                {item.prepMinutes} minutes
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF9F7] p-4">
              <ShoppingBag
                className="h-5 w-5 text-[#15803D]"
                aria-hidden="true"
              />
              <p className="mt-2 text-xs font-medium text-[#6B6661]">
                Freshly prepared
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#171614]">
                Made to order
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-stone-200 pt-6">
            <div>
              <p className="text-xs font-medium text-[#6B6661]">Price</p>
              <p className="mt-1 text-3xl font-bold text-[#171614] tabular-nums">
                ₹{item.price.toFixed(0)}
              </p>
            </div>

            {!item.isAvailable ? (
              <span className="rounded-xl bg-stone-100 px-5 py-3 text-sm font-semibold text-[#6B6661]">
                Currently unavailable
              </span>
            ) : quantity === 0 ? (
              <button
                type="button"
                onClick={() => onAddToCart(item, restaurantName)}
                className="dish-detail-add inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-6 py-3 text-sm font-bold text-white hover:bg-[#116932] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Add to cart
              </button>
            ) : (
              <div
                className="inline-flex items-center rounded-xl bg-[#15803D] text-white"
                role="group"
                aria-label={`Quantity for ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => onUpdateCartQty(item.id, -1)}
                  className="flex h-11 w-11 items-center justify-center rounded-l-xl hover:bg-[#116932] cursor-pointer"
                  aria-label={`Decrease quantity of ${item.name}`}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-9 text-center text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateCartQty(item.id, 1)}
                  className="flex h-11 w-11 items-center justify-center rounded-r-xl hover:bg-[#116932] cursor-pointer"
                  aria-label={`Increase quantity of ${item.name}`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
