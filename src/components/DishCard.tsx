import { ArrowRight, Clock, Minus, Plus, Star, X } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import type { MenuItem } from '../types';
import { DietaryIndicator, FoodVisual } from './FoodVisual';

interface DishCardProps {
  item: MenuItem;
  restaurantName: string;
  quantity: number;
  onAdd: (item: MenuItem, restaurantName: string) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenRestaurant?: (restaurantId: string) => void;
  onOpenDish?: (itemId: string) => void;
}

export function DishCard({
  item,
  restaurantName,
  quantity,
  onAdd,
  onUpdateQty,
  onOpenRestaurant,
  onOpenDish,
}: DishCardProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  const ratingSeed = item.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const dishRating = (4.5 + (ratingSeed % 5) / 10).toFixed(1);
  const reviewCount = 80 + (ratingSeed % 920);
  const palettes = [
    ['#E84A27', '#FFF1EC'],
    ['#15803D', '#ECF7EF'],
    ['#7C3AED', '#F3EEFF'],
    ['#0F766E', '#E8F7F5'],
    ['#B45309', '#FFF7E6'],
    ['#BE185D', '#FFF0F7'],
    ['#2563EB', '#EEF5FF'],
    ['#9333EA', '#FAF0FF'],
  ];
  const palette = palettes[ratingSeed % palettes.length];
  const shapeSeed = ratingSeed % 97;
  const visualRadius = `${18 + (shapeSeed % 11)}px ${24 + (shapeSeed % 9)}px ${40 + (shapeSeed % 16)}% ${22 + (shapeSeed % 13)}% / ${18 + (shapeSeed % 7)}px ${22 + (shapeSeed % 8)}px ${14 + (shapeSeed % 10)}% ${18 + (shapeSeed % 9)}%`;
  const visualClip = `polygon(0 0,100% 0,100% ${84 + (shapeSeed % 10)}%,${88 - (shapeSeed % 8)}% 92%,${68 - (shapeSeed % 12)}% ${96 - (shapeSeed % 5)}%,${48 - (shapeSeed % 10)}% 92%,${28 - (shapeSeed % 8)}% ${97 - (shapeSeed % 6)}%,0 ${84 + (shapeSeed % 9)}%)`;
  const cardStyle = {
    '--dish-accent': palette[0],
    '--dish-soft': palette[1],
    '--dish-tilt': `${(ratingSeed % 3 - 1) * 1.2}deg`,
    '--dish-rotate': `${(ratingSeed % 5 - 2) * 0.8}deg`,
    '--dish-delay': `${(ratingSeed % 7) * 55}ms`,
    '--dish-radius': visualRadius,
    '--dish-clip': visualClip,
  } as CSSProperties;

  const openDetails = () => {
    if (onOpenDish) {
      onOpenDish(item.id);
      return;
    }
    setDetailOpen(true);
  };

  return (
    <>
      <article
        role="button"
        tabIndex={0}
        onClick={openDetails}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetails();
          }
        }}
        aria-label={`Open ${item.name} details`}
        style={cardStyle}
        className="dish-card-unique depth-card group flex h-full flex-col overflow-hidden rounded-[28px] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84A27]"
      >
        <div className="dish-card-visual h-[210px] w-full overflow-hidden">
          <FoodVisual
            imageUrl={item.imageUrl}
            artworkKey={item.artworkKey}
            alt={item.name}
            visualSeed={item.id}
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B6661]">
              <div className="flex items-center gap-2">
                <DietaryIndicator isVeg={item.isVeg} />
                {item.isPopular && (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#D97706]">
                    <Star
                      className="h-3 w-3 fill-[#D97706] text-[#D97706]"
                      aria-hidden="true"
                    />
                    Bestseller
                  </span>
                )}
              </div>
              <span className="truncate">{item.category}</span>
            </div>

            <h3 className="mt-2 truncate font-display text-base font-semibold text-[#171614] leading-snug group-hover:text-[#E84A27] transition-colors">
              {item.name}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
              <span aria-hidden="true">⭐</span>
              <span>{dishRating}</span>
              <span className="font-normal text-[#6B6661]">({reviewCount} reviews)</span>
              <span className="ml-auto" title="Loved by customers">😍</span>
            </div>

            {onOpenRestaurant ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenRestaurant(item.restaurantId);
                }}
                className="mt-0.5 text-left text-xs font-medium text-[#6B6661] hover:text-[#E84A27] transition-colors cursor-pointer"
              >
                {restaurantName}
              </button>
            ) : (
              <p className="mt-0.5 text-xs font-medium text-[#6B6661]">
                {restaurantName}
              </p>
            )}

            <p className="mt-2 line-clamp-2 text-sm text-[#6B6661] leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
            <div>
              <span className="text-base font-semibold text-[#171614] tabular-nums">
                ₹{item.price.toFixed(0)}
              </span>
              <span className="ml-2 text-xs text-[#6B6661] tabular-nums">
                {item.prepMinutes} min
              </span>
            </div>

            {!item.isAvailable ? (
              <span className="text-xs font-medium text-[#6B6661]">
                Unavailable
              </span>
            ) : quantity === 0 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAdd(item, restaurantName);
                }}
                className="rounded-lg border border-stone-200 bg-white px-5 py-1.5 text-sm font-bold uppercase tracking-wide text-[#15803D] shadow-xs hover:border-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
              >
                Add
              </button>
            ) : (
              <div
                className="inline-flex items-center rounded-lg bg-[#15803D] text-white shadow-xs"
                role="group"
                aria-label={`Quantity for ${item.name}`}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQty(item.id, -1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-l-lg hover:bg-[#116932] transition-colors cursor-pointer"
                  aria-label={`Decrease quantity of ${item.name}`}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQty(item.id, 1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-r-lg hover:bg-[#116932] transition-colors cursor-pointer"
                  aria-label={`Increase quantity of ${item.name}`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </article>

      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={item.name}
          onClick={() => setDetailOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full">
              <FoodVisual
                imageUrl={item.imageUrl}
                artworkKey={item.artworkKey}
                alt={item.name}
                visualSeed={item.id}
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Close dish details"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#171614] shadow-sm hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B6661]">
                <div className="flex items-center gap-2">
                  <DietaryIndicator isVeg={item.isVeg} />
                  {item.isPopular && (
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#D97706]">
                      <Star
                        className="h-3 w-3 fill-[#D97706] text-[#D97706]"
                        aria-hidden="true"
                      />
                      Bestseller
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.prepMinutes} mins
                </span>
              </div>

              <h3 className="mt-2 font-display text-xl font-bold text-[#171614]">
                {item.name}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#E84A27]">
                {restaurantName} · {item.category}
              </p>
              <p className="mt-3 text-sm text-[#6B6661] leading-relaxed">
                {item.description}
              </p>

              <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/70 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#171614]">Customer love</span>
                  <div className="flex gap-1 text-base" aria-label="Customer reaction emojis"><span>😍</span><span>🤤</span><span>🔥</span></div>
                </div>
                <p className="mt-1 text-xs text-[#6B6661]">
                  “Fresh, flavour-packed and delivered just right.” · Verified bite
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-200 pt-4">
                <span className="font-display text-xl font-bold text-[#171614] tabular-nums">
                  ₹{item.price.toFixed(0)}
                </span>

                {!item.isAvailable ? (
                  <span className="text-xs font-medium text-[#6B6661]">
                    Currently unavailable
                  </span>
                ) : quantity === 0 ? (
                  <button
                    type="button"
                    onClick={() => onAdd(item, restaurantName)}
                    className="rounded-lg bg-[#15803D] px-6 py-2 text-sm font-bold text-white hover:bg-[#116932] transition-colors cursor-pointer"
                  >
                    Add to Cart
                  </button>
                ) : (
                  <div className="inline-flex items-center rounded-lg bg-[#15803D] text-white">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="flex h-9 w-9 items-center justify-center rounded-l-lg hover:bg-[#116932] cursor-pointer"
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-r-lg hover:bg-[#116932] cursor-pointer"
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {onOpenRestaurant && (
                <button
                  type="button"
                  onClick={() => {
                    setDetailOpen(false);
                    onOpenRestaurant(item.restaurantId);
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] px-4 py-2 text-xs font-semibold text-[#171614] hover:border-[#E84A27] hover:text-[#E84A27] transition-colors cursor-pointer"
                >
                  Open {restaurantName} Full Menu
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
