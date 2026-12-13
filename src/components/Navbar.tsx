import { ChevronDown, MapPin, Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { UserProfile } from '../types';

export type AppView =
  | 'home'
  | 'restaurants'
  | 'restaurant-detail'
  | 'dish-detail'
  | 'menu'
  | 'checkout'
  | 'tracking'
  | 'auth'
  | 'admin';

export const DELIVERY_LOCATIONS = [
  'Downtown Central',
  'Midtown Square',
  'Parkview Avenue',
  'West End',
  'Riverside District',
];

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  selectedLocation: string;
  onSelectLocation: (location: string, openRestaurants?: boolean) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserProfile | null;
  hasActiveOrder?: boolean;
}

export function Navbar({
  activeView,
  onNavigate,
  selectedLocation,
  onSelectLocation,
  cartCount,
  onOpenCart,
  user,
  hasActiveOrder = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const locMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (locMenuRef.current && !locMenuRef.current.contains(e.target as Node)) {
        setLocOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: { label: string; view: AppView }[] = [
    { label: 'Restaurants', view: 'restaurants' },
    { label: 'Menu', view: 'menu' },
    { label: 'Track Order', view: 'tracking' },
    { label: 'Admin', view: 'admin' },
    {
      label: user ? user.name.split(' ')[0] : 'Sign In',
      view: 'auth',
    },
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    setLocOpen(false);
    onNavigate(view);
  };

  const handlePickLocation = (loc: string) => {
    setLocOpen(false);
    setMobileOpen(false);
    onSelectLocation(loc, true);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark + Swiggy-style clickable Location Switcher */}
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-tight text-[#171614] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#E84A27] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84A27]"
          >
            Food Delivery
          </button>

          <div ref={locMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLocOpen((prev) => !prev)}
              aria-expanded={locOpen}
              aria-label="Change delivery location"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-semibold text-[#171614] hover:border-[#E84A27] hover:text-[#E84A27] transition-colors cursor-pointer max-w-[165px] sm:max-w-[210px]"
            >
              <MapPin
                className="h-3.5 w-3.5 text-[#E84A27] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{selectedLocation}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                  locOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {locOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6B6661]">
                  Select Delivery Location
                </p>
                {DELIVERY_LOCATIONS.map((loc) => {
                  const active = selectedLocation === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => handlePickLocation(loc)}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFF3EF] text-[#E84A27]'
                          : 'text-[#171614] hover:bg-[#FAF9F7]'
                      }`}
                    >
                      <MapPin
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? 'text-[#E84A27]' : 'text-[#6B6661]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{loc}</span>
                    </button>
                  );
                })}
                <div className="my-1 border-t border-stone-100" />
                <button
                  type="button"
                  onClick={() => handlePickLocation('All Locations')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    selectedLocation === 'All Locations'
                      ? 'bg-[#171614] text-white'
                      : 'text-[#6B6661] hover:bg-[#FAF9F7] hover:text-[#171614]'
                  }`}
                >
                  <span>All 5 Locations</span>
                  <span>14 Kitchens</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'restaurants' && activeView === 'restaurant-detail');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84A27] ${
                  isActive
                    ? 'border-[#E84A27] text-[#171614]'
                    : 'border-transparent text-[#6B6661] hover:text-[#171614]'
                }`}
              >
                {item.view === 'tracking' && hasActiveOrder && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#15803D]"
                    aria-hidden="true"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171614]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-[#171614] hover:bg-[#F3F1ED] cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F3F1ED] text-[#E84A27]'
                    : 'text-[#171614] hover:bg-[#F3F1ED]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
