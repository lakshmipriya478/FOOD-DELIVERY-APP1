import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';
import { DietaryIndicator, FoodVisual } from './FoodVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.menuItem.price * entry.quantity,
    0
  );
  const freeDeliveryRemaining = Math.max(0, 499 - subtotal);
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 499 ? 0 : 39;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#E84A27]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#171614]">
              Your Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#6B6661] hover:bg-[#F3F1ED] hover:text-[#171614] transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F1ED] text-[#6B6661]">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#171614]">
              Your cart is empty
            </h3>
            <p className="mt-1 text-sm text-[#6B6661]">
              Add dishes from any restaurant menu to start your order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
            >
              Browse Food
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-stone-200 bg-[#FAF9F7] px-5 py-2.5 text-xs text-[#6B6661]">
              {freeDeliveryRemaining > 0 ? (
                <span className="tabular-nums">
                  Add ₹{freeDeliveryRemaining.toFixed(0)} more for free
                  delivery.
                </span>
              ) : (
                <span className="font-medium text-[#15803D]">
                  Free delivery unlocked on this order.
                </span>
              )}
            </div>

            <div className="flex-1 divide-y divide-stone-200 overflow-y-auto px-5">
              {items.map((entry) => (
                <div key={entry.menuItem.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-stone-200">
                      <FoodVisual
                        imageUrl={entry.menuItem.imageUrl}
                        artworkKey={entry.menuItem.artworkKey}
                        alt={entry.menuItem.name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <DietaryIndicator isVeg={entry.menuItem.isVeg} />
                      <p className="mt-1 font-display text-sm font-semibold text-[#171614]">
                        {entry.menuItem.name}
                      </p>
                      <p className="text-xs text-[#6B6661]">
                        {entry.restaurantName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.menuItem.id)}
                      className="rounded p-1.5 text-[#6B6661] hover:bg-[#F3F1ED] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      aria-label={`Remove ${entry.menuItem.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div
                      className="inline-flex items-center rounded-lg border border-stone-200 bg-white"
                      role="group"
                      aria-label={`Quantity for ${entry.menuItem.name}`}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.menuItem.id, -1)}
                        className="flex h-8 w-8 items-center justify-center text-[#171614] hover:bg-[#F3F1ED] rounded-l-lg cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-[#171614] tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.menuItem.id, 1)}
                        className="flex h-8 w-8 items-center justify-center text-[#171614] hover:bg-[#F3F1ED] rounded-r-lg cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#171614] tabular-nums">
                      ₹{(entry.menuItem.price * entry.quantity).toFixed(0)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 bg-white p-5 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#6B6661]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#171614] tabular-nums">
                    ₹{subtotal.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B6661]">
                  <span>Delivery partner fee</span>
                  <span className="font-medium text-[#171614] tabular-nums">
                    {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm font-medium text-[#6B6661] hover:bg-[#F3F1ED] hover:text-[#171614] transition-colors cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="flex-1 rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
